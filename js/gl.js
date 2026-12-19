/* Motore grafico: un solo canvas WebGL2.
   scena 3D (texel grossi) -> glitch -> feedback datamosh -> composito col serpente ASCII.
   Le coordinate nei buffer hanno la y verso il basso; si ribalta solo nel composito. */
const GLX = (() => {
  const cv = document.getElementById('gl');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: true, powerPreference: 'high-performance' });
  if (!gl) { document.documentElement.classList.add('nogl'); return null; }

  const W = 320, DY = 148, PAD = 16;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- shader ---------- */
  const VS = `#version 300 es
  void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
  const LIB = `#version 300 es
  precision highp float;precision highp int;
  float h1(float n){uint x=uint(int(floor(n)));x=(x^61u)^(x>>16);x*=9u;x^=x>>4;x*=0x27d4eb2du;x^=x>>15;return float(x&0xffffffu)/16777216.;}
  float h2(vec2 p){return h1(floor(p.x)*1.+floor(p.y)*4099.);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  `;

  /* scena: M 0 monumento, 1 faglia, 2 colatura. esce luminanza + tipo (1 = faccia superiore) */
  const SCENE = LIB + `
  uniform sampler2D sdf;uniform int M;uniform vec2 C,cam;uniform float K,build,t;uniform vec4 fault;
  out vec4 o;
  const vec2 S=vec2(${W}.,${DY}.);
  float sd(vec2 p){vec2 c=clamp(p,vec2(.5),S-.5);float d=(texture(sdf,c/S).r-.5)*80.+length(p-c);
    vec2 k=abs(p-S*.5)-S*.5;return max(d,max(k.x,k.y));}   /* la maschera arriva al filo: fuori dal foglio non c'è lettera, altrimenti la m si allarga */
  float ext(float d,float z,float a,float b){vec2 w=vec2(d,abs(z-(a+b)*.5)-(b-a)*.5);return min(max(w.x,w.y),0.)+length(max(w,0.));}
  float box(vec2 p){vec2 d=abs(p-S*.5)-S*.5-vec2(20,18);return length(max(d,0.))+min(max(d.x,d.y),0.);}
  const vec2 N=vec2(.9928,.1200);
  float seam(vec2 p){return dot(p-vec2(172,74),N)+(vn(p*.09)-.5)*9.+(vn(p*.4)-.5)*3.;}
  vec3 loc;
  float one(vec3 p){return min(ext(sd(p.xy),p.z,0.,24.),ext(box(p.xy),p.z,-62.,0.));}
  float map(vec3 p){
    if(M==0){loc=p;return ext(sd(p.xy),p.z,0.,92.);}
    if(M==2){loc=p;return ext(sd(p.xy),p.z,0.,16.);}
    vec3 a=p-fault.xyz,b=p+fault.xyz;
    float da=max(one(a),seam(a.xy)+fault.w),db=max(one(b),-seam(b.xy)+fault.w);
    if(da<db){loc=a;return da;}loc=b;return db;
  }
  float mezzo;
  void scena(){
    vec2 s=(gl_FragCoord.xy-C)*K;s.y=-s.y;
    float ca=cos(cam.x),sa=sin(cam.x),ce=cos(cam.y),se=sin(cam.y);
    float zt=M==0?92.:M==1?24.+abs(fault.z):16.,zb=M==1?-62.-abs(fault.z):0.,zc=(zt+zb)*.5;
    vec3 ro=vec3(S.x*.5+ca*s.x-sa*se*s.y,S.y*.5-sa*s.x-ca*se*s.y,zc+ce*s.y);
    vec3 rd=vec3(-sa*ce,-ca*ce,-se);
    mezzo=ro.x+rd.x*(46.-ro.z)/rd.z;float u=(zt+1.-ro.z)/rd.z,u1=(zb-1.-ro.z)/rd.z;o=vec4(0);
    for(int i=0;i<90;i++){
      vec3 p=ro+rd*u;float d=map(p);
      if(d<.35){
        vec3 q=loc;float top=M==0?92.:M==1?24.:16.;
        if(q.z>top-1.2){o=vec4(1,1,0,1);return;}
        vec2 g=vec2(sd(q.xy+vec2(2,0))-sd(q.xy-vec2(2,0)),sd(q.xy+vec2(0,2))-sd(q.xy-vec2(0,2)));
        if(M==0){
          float side=abs(g.x)>abs(g.y)?1.:0.,col=floor((side>.5?q.y:q.x)/3.2),hh=h2(vec2(col,side*7.+3.));
          float run=pow(hh,2.6)*92.*(.45+.35*sin(t*.6+hh*40.));
          bool hot=92.-q.z<run;o=vec4(hot?.95:mix(.34,.56,side),hot?.35:.5,0,1);return;}
        if(M==2){o=vec4(.3,.5,0,1);return;}
        if(q.z>.6){o=vec4(.30+.5*step(.72,h2(vec2(floor((q.x+q.y)*.6),2.))),.5,0,1);return;}
        float v;
        if(q.z>-1.2){vec2 r=mat2(.82,.57,-.57,.82)*q.xy;float n=vn(r*vec2(.055,.50))*.6+vn(r*vec2(.17,1.2)+9.)*.5,h=vn(q.xy*.085+31.);
          v=n>.74?.70:n>.62?.46:n>.33?.30:.06;if(h>.80)v=.02;v*=.65+.35*smoothstep(0.,12.,sd(q.xy));o=vec4(v,.75,0,1);return;}
        {float e=abs(seam(q.xy))<3.?1.:0.;float n=vn(vec2((q.x-q.y)*.30,q.z*.10))*.6+vn(vec2((q.x-q.y)*1.1,q.z*.3)+4.)*.5,h=vn(vec2((q.x-q.y)*.10,q.z*.12)+17.);
          float edge=smoothstep(-26.,0.,q.z);v=n>.72?.55+.25*edge:n>.46?.24+.14*edge:.10;if(h>.80)v=.02;o=vec4(max(v,e*.4*step(.5,n)),.75,0,1);return;}
      }
      u+=max(d*.92,.3);if(u>u1)break;
    }
  }
  /* in z va scritto di che lettera è il pixel: m, i, ·, r, à, i. dove non c'è niente, quella che gli starebbe più vicino */
  void main(){scena();if(M==0){float x=o.y>0.?loc.x:mezzo;o.z=(1.+step(98.,x)+step(134.,x)+step(171.,x)+step(221.5,x)+step(295.,x))/8.;}}`;

  /* glitch: ogni logo ha il suo modo di rompersi */
  const POST = LIB + `
  uniform sampler2D s;uniform vec2 R,cell;uniform vec4 box;uniform int M;uniform float build,wear,kick,t,drip,surge,unit,over,mv,sd;uniform vec4 b0,b1;
  uniform vec3 la,lb;
  float turno(float z){float i=floor(z*8.+.5);return i<.5?.84:i<1.5?la.x:i<2.5?la.y:i<3.5?la.z:i<4.5?lb.x:i<5.5?lb.y:lb.z;}   /* quando tocca a questa lettera, in frazione di build */
  out vec4 o;
  vec4 S(vec2 q){return q.x<0.||q.y<0.||q.x>=R.x||q.y>=R.y?vec4(0):texelFetch(s,ivec2(q),0);}
  /* strappi: poche fasce sottili che restano ferme un attimo, sfasate di lato */
  float tear(float y){
    float yy=M==0?(floor(y/cell.y)+.5)*cell.y:y,x=0.;
    for(int j=0;j<5;j++){float f=float(j),tk=floor(t*(.8+f*.45)+f*.37),p=kick*(j<2?1.6:1.3);
      if(h2(vec2(f+3.,tk+sd))>p)continue;
      float y0=box.y+box.w*(.04+.92*h2(vec2(f+11.,tk+sd))),hh=max(2.,(3.+9.*h2(vec2(f+19.,tk)))*unit);
      if(yy>=y0&&yy<y0+hh)x=(h2(vec2(f+23.,tk+floor(t*9.)*step(.7,h2(vec2(f,floor(t*9.))))))-.5)*unit*(46.+90.*kick);}
    return M==0?floor(x/cell.x)*cell.x:floor(x);}
  /* gocce: colonne sottili attaccate al bordo delle lettere, crescono e si ritirano. nel monumento le facce restano bianche piene: niente righe grigie sopra */
  vec4 drops(vec2 q,vec4 v){
    float c=floor(q.x),hc=h2(vec2(c,41.)),hg=h2(vec2(floor(c/3.),42.)),zone=smoothstep(.50,.66,vn(vec2(c*.05/unit,t*.20)))*min(drip,1.)*(M==2?1.:.6);
    float cy=fract(t*(.07+.13*hc)+hg*7.),grow=smoothstep(0.,.8,cy)*(1.-smoothstep(.94,1.,cy));
    float len=step(.18,hc)*(.22+pow(hg*.55+hc*.45,1.6))*27.*unit*drip*(.5+.5*grow)*(1.+zone*.8+surge*2.6);
    if(v.y>.9){float b=h2(vec2(c,44.+floor(t*1.6)));if(M!=0&&v.x>.9)v.x*=mix(1.,b<.30?.22:b<.58?.58:1.,zone);return v;}
    if(len>1.){float st=max(1.,len/30.);for(int i=1;i<=30;i++){float e=float(i)*st;if(e>len)break;vec4 k=S(q-vec2(0,e));
      if(k.y>.9){float f=1.-e/len;v=vec4(max(v.x,mix(.40,1.,h2(vec2(c,43.)))*(.28+.72*f)),1,0,1);return v;}}}
    if(M!=0&&zone>.25&&h2(vec2(c,46.))<zone*.62){float e=floor((h2(vec2(c,45.))-.5)*56.*unit);if(S(q+vec2(e,0)).y>.9)v=vec4(max(v.x,.22+.5*h2(vec2(c,47.))),1,0,1);}
    return v;}
  /* trasloco: ogni pixel del logo parte dal suo posto al centro (b0) e va al suo posto nell'angolo (b1). 18 ondate, ognuna col suo ritardo e la sua curva.
     la scena è sempre disegnata alla misura del momento, quindi i pixel non si ingrandiscono mai */
  vec4 travel(vec2 q){
    vec4 v=vec4(0);vec2 dir=normalize(b0.xy+b0.zw*.5-b1.xy-b1.zw*.5),nn=vec2(-dir.y,dir.x);
    for(int i=0;i<18;i++){
      float fi=float(i),e=clamp((mv-fi/17.*.50)/.50,0.,1.);e=e*e*e*(e*(e*6.-15.)+10.);
      vec4 b=mix(b0,b1,e);b.xy+=nn*sin(e*3.1416)*(h1(fi*7.+3.)-.5)*R.y*.34;
      vec2 r=(q-b.xy)/b.zw;if(r.x<-.02||r.y<-.02||r.x>1.02||r.y>1.15)continue;
      vec2 id=floor(r*b1.zw*.75);float w=h2(id+5.)*.62+vn(id*.11)*.18+r.x*.20;
      if(int(clamp(w,0.,.999)*18.)!=i)continue;
      vec2 sq=box.xy+r*box.zw;vec4 k=S(sq);if(drip>.01)k=drops(sq,k);if(k.y>v.y||(k.y==v.y&&k.x>v.x))v=k;
    }
    return v;}
  /* lettera per lettera: ogni lettera pesa. il suo sciame si addensa a mezz'aria, cade accelerando e tocca terra sul beep. lì si accende a chiazze, le righe
     strappate si smorzano, rimbalza appena, e dall'urto parte un'onda che sposta lo sciame delle lettere ancora in volo (molto) e quelle già posate (poco) */
  uniform vec2 C,cam;uniform float K;
  vec2 posto(int k){float x=k==1?45.:k==2?115.:k==3?152.:k==4?200.:k==5?257.:309.;vec3 d=vec3(x-160.,20.,0);float ca=cos(cam.x),sa=sin(cam.x),se=sin(cam.y);return C+vec2(d.x*ca-d.y*sa,(d.x*sa+d.y*ca)*se)/K;}
  vec4 nasce(vec2 q,vec2 c,float a,vec2 rnd,float tn,out float urto){
    vec4 v=vec4(0);vec2 push=vec2(0);urto=0.;float tg=floor(t*24.);
    for(int k=1;k<7;k++){float s=(build-turno(float(k)/8.))*2.8;if(s<0.||s>.7)continue;
      vec2 d=(c+.5)*cell-posto(k);float D=length(d*vec2(1.,1.6)),w=(D-s*box.z*1.5)/(box.z*.055),u=exp(-w*w)*exp(-s*4.5);push+=d/max(D,1.)*u;urto+=u;}
    for(int k=1;k<7;k++){
      float tl=turno(float(k)/8.),s=(build-tl)*2.8;   /* secondi dall'impatto, negativi finché è in aria */
      float bu=min(1.,.66*pow(min(build/tl,1.),1.15)+.40*smoothstep(-.34,.06,s)),p=smoothstep(a,a+.26,bu),e=(1.-p)*(1.-p);vec2 off=rnd*e;
      float f=clamp((s+.34)/.34,0.,1.);off.y+=box.w*.15*(1.-f*f);
      if(s>0.){float m=exp(-s*8.);off.y+=box.w*.035*m*abs(sin(s*17.));
        float r=floor(c.y/(1.+floor(h1(float(k)+sd)*2.9)));if(h2(vec2(r,tg+float(k)*7.))<.75*m)off.x+=(h2(vec2(r,tg+float(k)*13.))-.5)*box.z*.30*m;}
      off-=push*box.z*(s<0.?.075:.016);
      vec4 w=S(q+floor(off/cell+.5)*cell);if(w.y<.1||int(w.z*8.+.5)!=k||h2(c+tn*3.)>.12+1.05*p)continue;
      if(w.y>.9){float at=-.10+.25*(.65*vn(c*.22+sd+float(k)*9.)+.35*h2(c+31.)),on=step(at,s);
        if(s<.42&&h2(floor(c/vec2(4,1))+tg*11.)<.30*exp(-max(s,0.)*7.))on=0.;   /* qualche blocco manca la presa e riprova */
        if(on<.5)w=vec4(min(1.,.45+.45*h2(c+tn)+.3*smoothstep(-.15,0.,s)),.6,0,1);}
      if(w.y>v.y||(w.y==v.y&&w.x>v.x))v=w;
    }
    if(v.y<.9&&v.y>.1)v.x=min(1.,v.x*(1.+.9*urto));
    else if(v.y<.1&&h2(c+tn*9.+2.)<urto*.20)v=vec4(.25+.5*h2(c+tg),.6,0,1);   /* la polvere alzata dall'urto */
    return v;}
  void main(){
    vec2 q=gl_FragCoord.xy;float g=clamp(wear+kick*.8,0.,1.2);vec4 v;
    if(build>=1.)q.x+=tear(q.y);
    if(mv>0.){o=vec4(travel(q).xy,0,1);return;}
    if(M==0){ /* monumento: le lettere affiorano da un campo di caratteri a caso e alla fine saturano */
      vec2 c=floor(q/cell);float tn=floor(t*14.),urto=0.;float ch=h2(vec2(floor(c.x/2.),floor(t*2.2)));if(ch<kick*.5)q.y-=floor(h2(vec2(floor(c.x/2.),3.))*kick*5.)*cell.y;
      v=S(q);
      if(build<1.){
        float a=h2(c+7.+sd)*.40+vn(c*.07+3.+sd)*.32;vec2 bl=floor(c/vec2(5,2)),rnd=(vec2(h2(bl+tn*17.),h2(bl+tn*17.+5.))-.5)*vec2(box.z*.9,box.w*.6)*mix(vec2(1.7,.35),vec2(.35,1.9),h1(sd+5.));   /* a volte arrivano di lato, a volte dall'alto */
        v=nasce(q,c,a,rnd,tn,urto);
        vec2 bx=(gl_FragCoord.xy-box.xy)/box.zw-.5;   /* una nube dai bordi irregolari, diversa a ogni avvio */
        float amb=smoothstep(.66,.14,length(bx*vec2(1.1,.95))+(vn(c*.06+sd)-.5)*.75+(vn(c*.22+tn*.07)-.5)*.22)*smoothstep(0.,.10,build)*(1.-smoothstep(.40,.95,build));
        if(v.x<.1&&h2(c+tn*5.)<amb*.6)v=vec4(.10+.30*pow(h2(c+tn*7.),2.),.6,0,1);   /* minuti e spenti */
      }
    }else if(M==1){ /* faglia: i pixel scorrono lungo lo strato, i blocchi si staccano */
      vec2 d=normalize(vec2(.80,.46)),n=vec2(-d.y,d.x);float tk=floor(t*12.);
      vec2 b=floor(q/vec2(22,9));if(h2(b+vec2(0,tk*31.))<kick*.4)q+=floor((vec2(h2(b+tk),h2(b+tk+5.))-.5)*vec2(60,14)*kick);
      v=S(q);float l=floor(dot(q,n)/1.5),hh=h2(vec2(l,floor(t*4.)));
      if(v.y<.9&&hh<g*.22+kick*.3){float L=h2(vec2(l,9.))*(g*.5+kick)*60.;for(int i=1;i<14;i++){vec4 k=S(q-d*L*float(i)/14.);if(k.x>v.x&&k.x<.97&&k.x>.25)v=vec4(k.x,.75,0,1);}}
    }else{ /* colatura: un codice a barre che si ricompone in lettere */
      float c=floor(q.x),hc=h2(vec2(c,1.)),hg=h2(vec2(floor(c/9.),5.));
      if(build<1.){float k=smoothstep(hc*.3+hg*.25,hc*.3+hg*.25+.45,build);k=k*k;
        float ref=box.y+box.w*(.2+.6*hc);float y=mix(ref,q.y,k);
        v=S(vec2(q.x,y));float front=build*R.y*2.6*(.35+.65*hc);if(gl_FragCoord.y>mix(front,R.y,k)||(k<.96&&hc>.35+.65*k))v=vec4(0);
      }else v=S(q);
    }
    if(drip>.01&&build>=1.)v=drops(q,v);
    if(over>.02){ /* saturazione: le lettere si gonfiano, le righe si stirano, i blocchi si invertono */
      vec2 f=gl_FragCoord.xy;float tn=floor(t*18.),bs=max(3.,floor(3.2*unit+.5));
      if(v.y<.9){vec2 bk=floor(q/bs),bc=(bk+.5)*bs;if(h2(bk+tn*3.+sd)<over*.62)for(int i=0;i<4;i++){vec2 n=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);if(S(bc+n*bs).y>.9){v=vec4(1,1,0,1);break;}}}
      /* le righe si stirano a grappoli, di qua o di là, e si sfilacciano in fondo */
      float rw=floor(f.y/3.),cl=smoothstep(.42,.80,vn(vec2(f.y*.035/unit+sd,tn*.21)));if(h2(vec2(rw,tn+sd))<over*.95*cl&&v.y<.9){
        float L=pow(h2(vec2(rw,tn+3.)),1.7)*over*box.z*.75*(h2(vec2(floor(rw/(3.+floor(h1(sd+8.)*9.))),sd))<.5?-1.:1.);
        for(int i=1;i<=24;i++){float e=float(i)/24.;if(S(q-vec2(floor(L*e),0)).y>.9){if(h2(vec2(floor(f.x/2.),rw+tn))>e*1.05)v=vec4(1.-.7*e,1,0,1);break;}}}
      /* macchie in negativo: nascono dal rumore, mai un riquadro */
      f=floor(f/bs)*bs;vec2 w=(f-box.xy)/box.zw-.5;float bb=vn(f*.028/unit+sd+tn*.35)+.35*vn(f*.11/unit-tn*.2)-dot(w,w)*1.5;
      if(bb>.66&&h2(floor(f/vec2(6.+floor(h1(sd+9.)*20.),2.))+tn*9.)<over*.5)v=vec4(v.x>.5?0.:1.,1,0,1);
    }
    o=vec4(v.x,v.y,0,1);
  }`;

  /* datamosh: il fotogramma precedente viene trascinato, non ridisegnato */
  const FLOW = LIB + `
  uniform sampler2D p,b,sc;uniform vec2 R,cell;uniform int M;uniform float drip,kick,t,frame;
  out vec4 o;
  float B(vec2 q){return q.x<0.||q.y<0.||q.x>=R.x||q.y>=R.y?0.:texelFetch(b,ivec2(q),0).x;}
  void main(){
    vec2 q=gl_FragCoord.xy;float src=texelFetch(p,ivec2(q),0).x,prev,dec,em,rnd=h2(q+frame*17.);
    if(M==0){
      vec2 c=floor(q/cell);float tk=floor(frame/3.),on=mod(frame,3.)<.5?1.:0.;
      float hc=h2(vec2(c.x,11.));
      if(on<.5){o=vec4(B(q),0,0,1);return;}
      bool fall=h2(vec2(c.x,tk))<.35+.6*hc;
      prev=B(q-vec2(0,fall?cell.y:0.));dec=(hc>.74?.05:hc>.45?.08:.14)*(.6+.8*h2(c+tk));
      {float e=texelFetch(sc,ivec2((c+.5)*cell),0).x;em=h2(vec2(c.x,floor(t*1.1+hc)))<drip*.36&&e>.3?e:0.;}
    }else if(M==1){
      float c=floor(q.x/1.),hc=h2(vec2(c,21.)),hb=h2(vec2(floor(c/7.),22.));
      float sp=floor((.3+hc*1.5+(hb>.72?3.+2.*hc:0.))+h2(vec2(c,frame)));
      prev=B(q-vec2(0,sp));dec=.016+.05*hc;
      {float e=texelFetch(sc,ivec2(q),0).x;em=h2(vec2(c,floor(t*1.1+hc)))<drip*(hb>.72?.5:.2)&&e>.3?.35+.6*e:0.;}
    }else{
      float c=floor(q.x),hc=h2(vec2(c,31.)),hb=h2(vec2(floor(c/5.),32.));
      float sp=floor(1.+5.*hc*hb+h2(vec2(c,frame)));
      prev=B(q-vec2(0,sp));dec=.012+.04*hc*hc+.012*(1.-hb);
      em=h2(vec2(c,floor(t*.9+hc)))<drip*.30&&texelFetch(sc,ivec2(q),0).x>.9?1.:0.;
    }
    /* macroblocchi: con il kick il fotogramma vecchio resta incollato e slitta */
    vec2 bl=floor(q/vec2(18,10));float tk=floor(t*14.);
    if(kick>.12&&h2(bl+vec2(0,tk*13.))<kick*.22){vec2 mv=vec2((h2(bl+tk)-.5)*(M==1?60.:26.),h2(bl+tk+9.)*(M==2?44.:16.));
      prev=max(B(q-floor(mv))-.10,texelFetch(p,clamp(ivec2(q-mv),ivec2(0),ivec2(R)-1),0).x*.7);}
    if(M!=0)prev*=step(.02,prev);
    float d=floor(dec*255.+rnd)/255.;
    o=vec4(max(prev-d,em),0,0,1);
  }`;

  const CELL = LIB + `
  uniform vec2 R,ac;uniform vec4 gk;uniform float t,gw;
  out vec4 o;
  void main(){
    vec2 m=(floor(gl_FragCoord.xy)-${PAD}.+.5)*ac;
    float asp=1246./972.,ra=R.x/R.y;
    vec2 u=(m-R*.5)/R.y;float an=sin(t*.11)*.035;u=mat2(cos(an),-sin(an),sin(an),cos(an))*u;
    u*=(ra>asp?asp/ra:1.)*(.90+.03*sin(t*.17));u.x/=asp;
    if(ra<1.)u.x+=.18*sin(t*.07);
    u+=vec2(sin(u.y*7.+t*.42)*.016+sin(u.y*17.-t*.6)*.004,cos(u.x*6.+t*.33)*.020+sin(u.x*13.+t*.5)*.005)
      +gw*2.*vec2(sin(u.y*7.*gk.x+t*.42+gk.z)*.016+sin(u.y*17.*gk.y-t*.6+gk.w)*.004,cos(u.x*6.*gk.y+t*.33+gk.w)*.020+sin(u.x*13.*gk.x+t*.5+gk.z)*.005);   /* a ogni clic lo stesso ondeggiare riparte con passo, verso e fase diversi */
    u+=.5;u.y+=(ra>asp?1.:0.)*sin(t*.06)*.5*max(0.,1.-asp/ra*.9);
    vec2 w=clamp((u+1.)/3.,0.,1.)*65535.,h=floor(w/256.);o=vec4(h.x,w.x-h.x*256.,h.y,w.y-h.y*256.)/255.;   /* 16 bit per asse in una texture normale */
  }`;

  /* il vuoto sotto il vetro: pioggia di caratteri che sale mentre si cade. testa accesa, coda lunga che si spegne, segni che cambiano; due profondità, quella vicina grande il doppio e più veloce.
     va = righe percorse, velocità, luce, quanto buio lasciare dietro al testo */
  const VUOTO = `
  float scia(vec2 d,vec2 k,float sp,float sd,float dens){vec2 c=floor(d/k),px=floor((d-c*k)/k*ac);float h=h2(vec2(c.x,7.+sd)),y=c.y+va.x*sp*(.35+1.1*h*h),yf=floor(y),L=16.+floor(h2(vec2(c.x,9.+sd))*44.),sg=floor(yf/L),r=h2(vec2(c.x*3.+sd,sg));
    if(r>dens)return 0.;float u=(yf-sg*L)/L,ln=.35+.65*h2(vec2(c.x+31.,sg+sd));if(u>ln)return 0.;u/=ln;float hd=1.-step(1.5/L/ln,u);
    float q=h2(vec2(c.x,yf)),m=h2(vec2(c.x+floor(va.x*.21+q*7.)*13.,yf));   /* ogni tanto un segno cambia */
    float i=1.+floor((.25+.75*m)*float(NA-2)*(1.-u*.55));return texelFetch(at,ivec2(i*ac.x+px.x,px.y),0).r*mix(pow(1.-u,1.7)*(.28+.34*h),1.15,hd)*(m>.95?1.6:1.);}
  float vuoto(vec2 d){if(va.z<=0.)return 0.;float v=va.y,a=scia(d,ac,1.,0.,.26+.20*v),b=scia(d,ac*2.,1.9,50.,.055+.10*v)*(.55+.35*v);
    vec2 e=(d-R*.5)/vec2(min(R.x*.5,250.*R.y/820.),R.y*.62);float m=mix(1.,smoothstep(.45,1.5,length(e)),va.w);return min(1.,max(a,b)*va.z*(.10+.90*m));}
  `;
  const FONDO = LIB + `uniform sampler2D at;uniform vec2 R,ac;uniform vec4 va;uniform int NA;out vec4 o;` + VUOTO + `void main(){o=vec4(vec3(vuoto(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y))),1);}`;

  const COMP = LIB + `
  uniform sampler2D cl,p,b,ser,at,atT;uniform vec4 lim;uniform vec2 CN;uniform vec2 R,Rt,cell,ac,acT;uniform float T,dpr,wear,kick,t,red,sIn;uniform int M,NA,NT;uniform vec4 dim,gx,lb,bare;uniform vec4 pk;uniform float hue,sd,hold;uniform sampler2D ckT;uniform vec4 ck,va;
  out vec4 o;
  ` + VUOTO + `
  float G(sampler2D a,vec2 sz,float i,vec2 px){return texelFetch(a,ivec2(floor(i)*sz.x+px.x,px.y),0).r;}
  vec2 PP(vec2 q){return texelFetch(p,clamp(ivec2(q),ivec2(0),ivec2(Rt)-1),0).xy;}
  float BB(vec2 q){return texelFetch(b,clamp(ivec2(q),ivec2(0),ivec2(Rt)-1),0).x;}
  /* pareti: ascii senza parole. file di segni ripetuti, interrotte da segni sparsi che cambiano */
  float mj(vec2 c){float r=h2(vec2(floor((c.x+3.*c.y)/5.),c.y)),k=h2(c+floor(t*.5+h2(c)*9.)*13.);
    if(r<.46)return floor(r*13.)+mod(c.x,2.)*6.-(mod(c.x,2.)>.5&&floor(r*13.)>3.?2.:0.);
    return k<.12?6.:14.+floor(h2(c*3.+floor(t*.5+h2(c)*9.))*float(NT-14));}
  /* il serpente in ascii: c = cella, rende la luce del carattere in quel punto */
  float serp(vec2 dd,out vec2 c){
    c=floor(dd/ac);vec2 m=(c+.5)*ac,px=dd-c*ac;
    float asp=1246./972.;vec4 k=texelFetch(cl,ivec2(clamp(c+${PAD}.,vec2(0),CN-1.)),0)*255.;vec2 u=(floor(k.xz+.5)*256.+floor(k.yw+.5))/65535.*3.-1.;
    if(u.y<0.||u.y>1.||u.x<0.||u.x>1.)return G(at,ac,0.,px)*.35;
    float l=textureLod(ser,u,1.6).r;vec2 sub=(dd-m)/R.y;sub.x/=asp;float lf=textureLod(ser,u+sub,.3).r;
    l=clamp(pow(l,.8)*1.25,0.,1.);
    return G(at,ac,min(l*float(NA),float(NA)-1.),px)*(.35+.65*lf);}
  float logo(vec2 d){ /* d in pixel del dispositivo */
    vec2 e=(floor(d/(cell*T))*cell*T/dpr-lb.xy)/(lb.z/320.);
    if(gx.z>0.&&vn(e*vec2(.035,.075)+sd+gx.w*40.)+.25*vn(e*.25+gx.w*90.)<gx.z)return 0.;   /* si buca a chiazze */
    d.x-=(gx.x-(d.y/dpr-lb.y-lb.w*.5)*gx.y)*dpr;
    vec2 q=d/T;if(q.x<0.||q.x>=Rt.x)return 0.;
    if(M==0){
      vec2 v=PP(q);if(v.y>.9)return v.x;
      vec2 cd=cell*T,c=floor(d/cd),m=(c+.5)*cell,px=floor((d-c*cd)/cd*acT);
      vec2 w=PP(m);float bb=BB(m),r=0.;
      if(w.x>0.&&w.y<.9){float i=w.y<.4?7.:mj(c);if(h2(c+floor(t*12.))<wear*.10)i=floor(h2(c+floor(t*12.)+3.)*float(NT));r=G(atT,acT,i,px)*w.x;}
      if(bb>.06){float i=bb>.8?13.:bb>.55?12.:bb>.34?mod(c.x+c.y*5.,6.):bb>.2?8.:9.;r=max(r,G(atT,acT,i,px)*min(1.,.25+bb));}
      return r;}
    float a=PP(q).x,f=BB(q);
    if(M==1)return max(a,f*.92);
    return abs(a-f);
  }
  void main(){
    vec2 d=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),go=vec2(0);
    /* vetro: ck = colpi presi (0..10), scossa, seme, caduta. ogni cella sa quale scheggia è, e a che colpo si stacca */
    vec4 sk=vec4(99,0,0,99);float sh=0.,tf=floor(t*11.);
    if(ck.w>0.){ /* le schegge cadono a ondate, da sotto in su */
      bool hit=false;vec2 D=d;for(int k=0;k<8;k++){float tt=clamp((ck.w-float(k)*.065)/.50,0.,1.);vec2 q=d-floor(vec2((h1(ck.z+float(k))-.5)*.22*R.x*tt*tt,R.y*1.25*tt*tt*tt+R.y*.03*tt)/ac)*ac;if(q.y<0.)continue;
        if(int(texelFetch(ckT,ivec2(q/ac),0).z*255.+.5)/32==k){D=q;hit=true;}}
      if(!hit){o=vec4(vec3(vuoto(d)),1);return;}d=D;}
    if(ck.x>0.){
      sk=floor(texelFetch(ckT,ivec2(d/ac),0)*255.+.5)*vec4(.1,1,1,.1);sh=smoothstep(-.1,.9,ck.x-sk.w);
      if(sh>0.){float am=1.+ck.y*2.2;go=floor((vec2(h1(sk.z+ck.z),h1(sk.z+ck.z+40.))-.5)*vec2(7.,4.)*sh*am+.5);
        float rw=floor(d.y/(5.*dpr));if(h2(vec2(rw,tf+3.))<sh*(ck.y*.55+.012*ck.x))go.x+=floor((h2(vec2(rw,tf+5.))-.5)*(6.+16.*ck.y));go*=ac;}}
    /* serpente: ascii fitta che respira e ondeggia */
    vec2 dd=d;float tk=floor(t*11.),bandY=floor(d.y/(7.*dpr));
    if(h2(vec2(bandY,tk+sd))<kick*.12)dd.x+=(h2(vec2(bandY,tk+2.))-.5)*90.*dpr*kick;
    /* attorno al clic, il guasto del logo: righe e colonne sfalsate, caratteri incantati, pendenza. ogni clic ne tira a sorte le misure */
    float zk=0.;vec2 zv=vec2(0);if(pk.w>.01){
      vec2 zc=floor(d/ac);zv=(d-pk.xy)/vec2(R.x*.10+56.*dpr,R.y*.055+34.*dpr);
      float lf=smoothstep(0.,.75,pk.w);zk=smoothstep(1.15,.35,length(zv)/mix(.35,1.,lf)+(vn(zc*vec2(.06,.12)+sd)-.5)*.95+(1.-lf)*(.25+.9*h2(zc+sd)))*sqrt(lf);
      if(zk>.0){
        float hh=(2.+floor(h1(sd+21.)*h1(sd+20.)*16.))*dpr,rw=floor(d.y/hh);
        dd.x+=(h1(sd+23.)-.5)*.8*(d.y-pk.y)*zk;
        if(h2(vec2(rw,tk+sd))<zk*.8)dd.x+=floor((h2(vec2(rw,tk+2.))-.5+(h1(sd+22.)-.5)*.5)*(40.+90.*h1(sd+24.))*dpr*zk/ac.x)*ac.x;
        if(h1(sd+25.)<.5){float cw=floor(d.x/(ac.x*(1.+floor(h1(sd+26.)*5.))));if(h2(vec2(cw,tk+sd+7.))<zk*.6)dd.y+=floor((h2(vec2(cw,tk+8.))-.5)*16.*zk)*ac.y;}
        if(h1(sd+28.)<.6&&vn(vec2(rw*.21+sd,tk*.3))>1.02-.61*zk){float L=ac.x*(4.+floor(h1(sd+27.)*16.));dd.x=floor(dd.x/L)*L+mod(dd.x,ac.x);}
      }}
    dd+=go;vec2 c;float se=serp(dd,c);
    float reveal=smoothstep(0.,1.,sIn*1.6-h2(c)*.6);se*=reveal;
    float inP=max(step(dim.x*dpr,d.x)*step(d.x,dim.y*dpr),step(dim.z*dpr,d.x)*step(d.x,dim.w*dpr));vec4 br=bare*dpr;float inS=inP*(1.-step(br.x,d.x)*step(d.x,br.x+br.z)*step(br.y,d.y)*step(d.y,br.y+br.w));   /* in solid, dietro la testa il serpente resta pieno; il logo no */
    se*=mix(.56,.15,inS)*mix(.38,1.,smoothstep(110.,420.,d.x/dpr))*mix(1.,.45+1.1*h1(sk.z+9.),sh);
    if(zk>.01){ /* e come il logo si accende, si sdoppia in due grigi, si stira in righe, si buca e va in riempie a chiazze */
      vec2 cc;float as=(3.+floor(h1(sd+29.)*9.))*dpr*(.4+pk.w),s2=serp(dd+vec2(as,0),cc),s3=serp(dd-vec2(as,0),cc);
      se=max(se*(1.+.95*zk),max(s2*.50,s3*.32)*zk);
      vec2 zc=floor(d/ac);if(vn(zc*vec2(.10,.19)+sd+tk*.23)<.30*zk*step(.35,h1(sd+30.)))se=0.;
      float rr=floor(d.y/(3.*dpr)),cl=smoothstep(.40,.78,vn(vec2(rr*(.05+.10*h1(sd+31.))+sd,tk*.4)));
      if(h2(vec2(rr,tk+sd+3.))<zk*.6*cl){float x0=pk.x+(h2(vec2(rr,sd+tk))-.5)*(R.x*.14+70.*dpr),L=(.02+pow(h2(vec2(rr,tk+6.)),1.7)*.30)*(R.x*.28+160.*dpr)*(h2(vec2(floor(rr/(2.+floor(h1(sd+32.)*9.))),sd))<.5?-1.:1.),e=(d.x-x0)/L;
        if(e>0.&&e<1.&&h2(vec2(floor(d.x/(2.*dpr)),rr+tk))>e)se=max(se,1.-.75*e);}
      float bb=vn(zc*vec2(.09,.17)*(.6+h1(sd+33.))+sd+tk*.35)+.35*vn(zc*.4-tk)-dot(zv,zv)*.35;if(bb>1.16-.30*min(1.,zk*1.5)&&zk>.12)se=max(se,G(at,ac,float(NA)-1.-floor(h2(zc+tk)*5.),d-zc*ac)*(.55+.45*h2(zc+tk*3.)));   /* chiazze di caratteri pieni, mai blocchi bianchi */
    }
    /* logo con aberrazione: in mono sono grigi, in rosso magenta e ciano */
    float ab=floor((2.+wear*2.5+kick*12.)*dpr);
    float a=0.,lm=0.,lc=0.;vec2 ld=d+go;if(ld.x>lim.x&&ld.y>lim.y&&ld.x<lim.z&&ld.y<lim.w){a=logo(ld);lm=logo(ld+vec2(ab,0));lc=logo(ld-vec2(ab,0));}   /* il logo si cerca solo dove può stare */
    float fade=mix(1.,.20,inP);a*=fade;lm*=fade;lc*=fade;
    vec3 mono=vec3(max(a,max(lm*.52,lc*.30))),rosso=a*mix(vec3(.86,.17,.17),vec3(1,.29,.26),smoothstep(.45,.95,a));
    rosso=max(rosso,max(lm-a,0.)*smoothstep(.45,.85,lm)*vec3(.78,0,.64)+max(lc-a,0.)*smoothstep(.45,.85,lc)*vec3(0,.70,.76));
    if(hue>.5){rosso=rosso.r*vec3(1,.74,.10);}if(hue<-.5){rosso=rosso.r*vec3(1,.26,.86);}
    if(abs(hue)>.5){vec2 w=(d/dpr-lb.xy)/lb.zw-.5,cq=floor(d/(cell*T));float e=vn(cq*vec2(.07,.13)+sd+hue*9.+tk*.3)+.4*vn(cq*.31+tk)-dot(w,w)*2.4;   /* macchia in negativo, sfrangiata in caratteri */
      if(e>.74)mono=1.-mono;else if(e>.60)mono=max(mono,vec3(G(atT,acT,mj(cq),floor((d-cq*cell*T)/(cell*T)*acT))*.8));}
    vec3 lg=mix(mono,rosso,red);
    float sl=mod(floor(d.y/dpr),3.)<1.?mix(.9,.72,red):1.;lg*=sl;
    vec3 sc=mix(vec3(se),se*vec3(1.05,.20,.18),red),ink=mix(vec3(1),vec3(1,.23,.21),red);
    if(M==0)sc*=1.-smoothstep(.45,.75,a);   /* il serpente passa dietro alle lettere: sulle facce piene non si vede */
    vec3 f=abs(sc-lg);
    /* strisce sottili in negativo durante il glitch */
    float by=floor(d.y/(3.*dpr)),bg=floor(d.y/(41.*dpr));
    if(h2(vec2(bg,tk+sd))<kick*.16&&h2(vec2(by,tk+5.))<.24)f=abs(ink-f);
    if(ck.x>0.){ /* le crepe: un segno per cella, nella direzione del taglio. attorno, finché dura la scossa, i caratteri saltano */
      vec2 cc=floor(d/ac),px=d-cc*ac;float gi=mod(sk.y,16.),near=floor(sk.y/16.)/15.,nw=1.-smoothstep(0.,1.6,ck.x-sk.x),al=step(sk.x,ck.x),sp=h2(cc+tf*5.);if(near>.72)f*=1.-al*.88;
      if(near>0.&&sk.x<=ck.x+.4){float q=near*(ck.y*.75+nw*.03+.005*ck.x);if(sp<q)f=max(f*.4,vec3(G(atT,acT,14.+floor(h2(cc+tf*9.)*float(NT-14)),px)*(.25+.55*h2(cc+tf))*(1.-.6*inP)));}
      if(al>.5&&gi<15.)f=max(f,vec3(G(atT,acT,sp<ck.y*.5?7.:gi,px)*(.66+.24*h2(cc)+.30*max(nw,ck.y)-.25*step(h2(cc+floor(t*3.)),.05))*(1.-.6*inP)));}
    if(hold>.001)f*=step(h2(floor(d/ac)+3.),1.-hold);   /* alla soglia c'è solo il nero: il logo affiora mentre i caratteri arrivano */
    o=vec4(f,1);
  }`;

  /* soglia: un agglomerato di caratteri che si estende dal centro, uno per cella. al clic ognuno vola al suo posto nel logo che nasce */
  const GVS = LIB + `
  uniform sampler2D sc;uniform vec2 R,ac;uniform vec4 box;uniform float T,dpr,t,tg,go,on;uniform int cols,NA;
  uniform vec3 la,lb;
  float turno(float z){float i=floor(z*8.+.5);return i<.5?.84:i<1.5?la.x:i<2.5?la.y:i<3.5?la.z:i<4.5?lb.x:i<5.5?lb.y:lb.z;}   /* quando tocca a questa lettera, in frazione di build */
  flat out float g;out float l,w;
  void main(){
    float id=float(gl_VertexID);vec2 c=vec2(float(gl_VertexID%cols),float(gl_VertexID/cols)),a=(c+.5)*ac,v=(a-R*.5)/dpr;
    gl_Position=vec4(2,2,0,1);gl_PointSize=max(ac.x,ac.y);g=0.;l=0.;w=0.;
    float D=length(v*vec2(.72,1.)),th=h2(c+9.);
    float L=clamp(min(R.x,R.y)/dpr*.15,62.,125.),p=exp(-D/L*(.80+1.15*vn(v*.016+vec2(tg*.10,-tg*.07)+20.)+.35*vn(v*.05+50.)))*on;
    if(h2(c+floor(tg*(2.+4.*th)+th*7.)*3.)>p*1.9)return;
    g=clamp(p*float(NA)*1.1+(h2(c+floor(t*3.+th*5.))-.5)*6.,1.,float(NA)-1.);w=smoothstep(64.,14.,D+(th-.5)*26.)*on;l=mix(.16+.80*p,1.,smoothstep(105.,26.,D)*on);   /* verso il centro i caratteri si accendono e si sovrastampano, due o tre per cella: densi, mai blocchi pieni. la parola ci sta sopra in nero */
    if(go>0.){
      float fine=.92,dest=0.;vec2 b=vec2(-1);
      float face=step(h2(c+63.),.72);for(int k=0;k<24;k++){vec2 q=box.xy+box.zw*vec2(h1(id*3.+float(k)*7919.),h1(id*3.+1.+float(k)*7919.));vec4 s=texelFetch(sc,ivec2(q),0);if(s.y>.9||(s.y>.3&&(face<.5||k>19))){b=q*T;dest=s.y>.9?.95:.22;fine=min(.96,turno(s.z)*1.143);break;}}
      float e=clamp((go-h2(c+51.)*.42*fine/.92)/(.50*fine/.92),0.,1.);e=e*e*e*(e*(e*6.-15.)+10.);if(b.x>=0.)l=mix(l,dest,e);
      if(b.x<0.)l*=1.-e;else{vec2 m=b-a;a+=m*e+vec2(-m.y,m.x)*sin(e*3.1416)*(h2(c+77.)-.5)*.55;a=(floor(a/ac)+.5)*ac;g=mix(g,float(NA)*(.45+.5*h2(c+floor(t*8.)+5.)),e);}
      w*=1.-smoothstep(0.,.35,e);l*=1.-smoothstep(.90,1.,go);l*=1.-smoothstep(fine-.01,fine+.03,go);   /* all'impatto la lettera li ha presi tutti */
    }
    gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0,1);
  }`;
  const GFS = `#version 300 es
  precision highp float;precision highp int;uniform sampler2D at;uniform vec2 ac;uniform vec3 ink;flat in float g;in float l,w;out vec4 o;
  float G(float i,vec2 q){q=mod(q,ac);return texelFetch(at,ivec2(floor(max(1.,i))*ac.x+q.x,q.y),0).r;}
  void main(){float z=max(ac.x,ac.y);vec2 q=floor(gl_PointCoord*z-(z-ac)*.5);if(q.x<0.||q.y<0.||q.x>=ac.x||q.y>=ac.y)discard;
    float v=G(g,q);if(w>.30)v=max(v,G(g-3.,q+floor(ac*.5))*.9);if(w>.72)v=max(v,G(g-6.,q+vec2(0,floor(ac.y*.5)))*.8);if(w>.93)v=max(v,G(g-2.,q+vec2(floor(ac.x*.5),0))*.8);o=vec4(ink*l*v,1);}`;

  /* testa: punti, scuri su bianco (il pannello sopra è in difference) */
  const HVS = `#version 300 es
  precision highp float;
  layout(location=0) in vec4 a;layout(location=1) in vec4 b;
  uniform vec4 view;uniform float yaw,pit,form,size,t,kick,bias,solid,grain,dens;uniform int M,pre;
  out float d;
  float h(float n){return fract(sin(n*127.1)*43758.5453);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define Q(a,b,c) h(dot(i+vec3(a,b,c),vec3(1.,57.,113.))*.013)
    return mix(mix(mix(Q(0,0,0),Q(1,0,0),f.x),mix(Q(0,1,0),Q(1,1,0),f.x),f.y),mix(mix(Q(0,0,1),Q(1,0,1),f.x),mix(Q(0,1,1),Q(1,1,1),f.x),f.y),f.z);}
  void main(){
    float cy=cos(yaw),sy=sin(yaw),cp=cos(pit),sp=sin(pit);
    vec3 p=a.xyz,n=b.xyz;float r=b.w,I=float(gl_InstanceID);
    if(I>.5){r=fract(r*7.31+I*.37);vec3 g=vec3(h(r*211.),h(r*223.),h(r*227.))-.5;p+=(g-n*dot(g,n))*grain;}   /* ogni punto ne semina altri accanto: grana più fine, stesso file */
    float f=clamp(form*1.7-r*.7,0.,1.);f=f*f*(3.-2.*f);
    float k=1.-f;
    vec3 p0=p;
    p+=n*sin(t*1.3+r*40.)*.003;
    /* la scansione è appena guasta: il puntinato resta pulito, i toni sono quelli delle foto */
    float nz=n3(p*3.1+vec3(0,t*.05,0)),nf=n3(p*11.+7.),q=h(r*313.);
    p+=n*(nz-.5)*.012;
    float hole=smoothstep(.62,.80,n3(p*4.3+31.))*.12;
    float col=h(floor(p.x*46.)+3.);bool loose=false;if(col>.84&&q>.97){loose=solid<.5;p.y-=pow(h(r*71.),2.5)*(.10+.38*(col-.70)/.30);}
    if(solid>.5){p=p0;hole=-1.;}   /* nuda: com'è davvero il modello, senza guasti */
    p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);n=vec3(cy*n.x+sy*n.z,n.y,-sy*n.x+cy*n.z);
    p=vec3(p.x,cp*p.y-sp*p.z,sp*p.y+cp*p.z);n=vec3(n.x,cp*n.y-sp*n.z,sp*n.y+cp*n.z);
    if(M==0)p.xy+=k*vec2((h(r*91.)-.5)*.6,3.*floor(h(r)*5.)/5.+.4);
    if(M==1)p.xy+=k*vec2(sign(p.y+.1*p.x)*2.4,(h(r)-.5)*.3);
    if(M==2)p.y+=k*(1.+h(floor(p.x*60.))*3.);
    /* righe di quadro slittate, sempre le stesse */
    float ln=floor(p.y*34.),sl=floor(p.y*5.5+.3);if(solid<.5)p.x+=(h(ln)-.5)*.014+(h(ln+50.)>.91?(h(ln+9.)-.5)*.15:0.)+(h(sl+4.)>.72?(h(sl)-.5)*.07:0.);
    float bd=floor(p.y*16.+t*9.);if(h(bd)<kick*.5)p.x+=(h(bd+3.)-.5)*.5*kick;
    float stray=step(.998,h(r*777.))*(1.-solid);p+=stray*vec3(pow(abs(h(r*3.)-.5)*2.,3.)*sign(h(r*3.)-.5)*.75,(h(r*5.)-.5)*.10,0);
    d=min(1.,abs(a.w)*(.80+.50*h(r*191.)));if((n.z<.04&&a.w>=0.)||h(r*83.)<hole)d=-1.;
    if(solid>.5&&n.z>.02){float l=max(0.,dot(normalize(n),normalize(vec3(-.35,.5,.8))));d=1.-(.10+.82*l)*(1.-.38*abs(a.w));}
    gl_Position=vec4(view.xy+p.xy*view.zw,-p.z*.3+(pre==1?bias:0.),1);
    gl_PointSize=pre==1?size*(bias>.03?4.4:3.6):size*.72;if(solid>.5)gl_PointSize=size*dens;if(pre==1&&(f<.98||a.w<0.||loose||stray>.5))gl_Position.z=2.;
  }`;
  const HFS = `#version 300 es
  precision highp float;precision highp int;in float d;uniform vec3 ink;uniform int pre;out vec4 o;
  void main(){if(d<0.)discard;o=vec4(ink*d,1);}`;

  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x));
      gl.attachShader(p, x);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
    return { p, u };
  };
  const set = (pr, o) => {
    gl.useProgram(pr.p);
    for (const k in o) {
      const u = pr.u[k]; if (!u) continue; const v = o[k];
      if (u[1] === gl.INT || u[1] === gl.SAMPLER_2D) gl.uniform1i(u[0], v);
      else if (v.length === undefined) gl.uniform1f(u[0], v);
      else gl['uniform' + v.length + 'fv'](u[0], v);
    }
  };
  /* un browser può rifiutare uno shader: senza testa il resto va avanti, senza logo resta il sito con il nome scritto */
  let P; try { P = { scene: prog(VS, SCENE), post: prog(VS, POST), flow: prog(VS, FLOW), comp: prog(VS, COMP), cell: prog(VS, CELL), fondo: prog(VS, FONDO) }; } catch (e) { console.error(e); document.documentElement.classList.add('nogl'); return null; }
  try { P.head = prog(HVS, HFS); } catch (e) { console.error(e); }
  try { P.gate = prog(GVS, GFS); } catch (e) { console.error(e); }
  const vao = gl.createVertexArray();

  const tex = (w, h, data, filter, fmt = 'RGBA') => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (fmt === 'R') gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  };
  const target = (w, h) => { const t = tex(w, h, null, gl.NEAREST), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f }; };
  const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };

  /* ---------- campo di distanza del nome ---------- */
  const sdfT = (() => {
    const s = atob(MASK), on = new Uint8Array(W * DY); for (let i = 0; i < W * DY; i++) on[i] = s.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1;
    const field = inside => {
      const d = new Float32Array(W * DY); for (let i = 0; i < d.length; i++) d[i] = on[i] === inside ? 0 : 1e4;
      const go = (x, y, dx, dy, c) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= DY) return; const v = d[Y * W + X] + c, i = y * W + x; if (v < d[i]) d[i] = v; };
      for (let y = 0; y < DY; y++) for (let x = 0; x < W; x++) { go(x, y, -1, 0, .95); go(x, y, 0, -1, .95); go(x, y, -1, -1, 1.34); go(x, y, 1, -1, 1.34); }
      for (let y = DY - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { go(x, y, 1, 0, .95); go(x, y, 0, 1, .95); go(x, y, 1, 1, 1.34); go(x, y, -1, 1, 1.34); }
      return d;
    };
    const a = field(1), b = field(0), o = new Uint8Array(W * DY);
    for (let i = 0; i < o.length; i++) o[i] = Math.max(0, Math.min(255, ((a[i] - b[i]) / 80 + .5) * 255));
    return tex(W, DY, o, gl.LINEAR, 'R');
  })();

  /* ---------- atlanti di caratteri ---------- */
  const atlas = (chars, w, h, sort) => {
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = w * chars.length; c.height = h;
    const put = list => { x.fillStyle = '#000'; x.fillRect(0, 0, c.width, h); x.fillStyle = '#fff'; x.font = `700 ${h * .84}px "${self.FACE || 'MS Gothic'}",ui-monospace,monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
      list.forEach((g, i) => { x.save(); x.beginPath(); x.rect(i * w, 0, w, h); x.clip(); if (g === '█') x.fillRect(i * w, 0, w, h); else if (g === '\\') { x.translate(i * w * 2 + w, 0); x.scale(-1, 1); x.fillText('/', i * w + w / 2, h * .54); } else x.fillText(g, i * w + w / 2, h * .54);   /* in MS Gothic la barra rovesciata è uno yen: si specchia l'altra */ x.restore(); }); };
    let list = [...chars]; put(list);
    const read = () => x.getImageData(0, 0, c.width, h).data;
    if (sort) { const d = read(), n = list.map((g, i) => { let s = 0; for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) s += d[(y * c.width + i * w + X) * 4]; return [s, g]; }).sort((a, b) => a[0] - b[0]); list = n.map(v => v[1]); put(list); }
    const d = read(), o = new Uint8Array(c.width * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4];
    return { t: tex(c.width, h, o, gl.NEAREST, 'R'), n: list.length };
  };

  /* serpente */
  const serT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, serT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  let serOn = 0; const img = new Image();
  img.onload = () => { gl.bindTexture(gl.TEXTURE_2D, serT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); serOn = performance.now(); };
  img.src = SERPENT;

  /* ---------- dimensioni ---------- */
  let dpr = 1, vw = 1, vh = 1, TX = 2, rw = 1, rh = 1, SC, LG, aim = false, PO, B0, B1, CL, cn, A, AT, ac, acT, cell, q = 1, hot = 0, clean = false;
  function size() {
    dpr = Math.max(1, Math.min(2, devicePixelRatio || 1) * q); cv.style.imageRendering = q < 1 ? 'pixelated' : ''; vw = innerWidth; vh = innerHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    const css = Math.max(vw < 700 ? 1.5 : 2, vw / 800); TX = css * dpr; rw = Math.ceil(cv.width / TX); rh = Math.ceil(cv.height / TX);
    for (const o of [SC, LG, PO, B0, B1, CL]) if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); }
    SC = target(rw, rh); LG = target(rw, rh); aim = false; PO = target(rw, rh); B0 = target(rw, rh); B1 = target(rw, rh);
    ac = [Math.max(4, Math.round(4.6 * dpr)), Math.max(7, Math.round(8 * dpr))];
    cn = [Math.ceil(cv.width / ac[0]) + PAD * 2, Math.ceil(cv.height / ac[1]) + PAD * 2]; CL = target(...cn); clean = false; ckS = -1;
    acT = ac; cell = [acT[0] / TX, acT[1] / TX];
    for (const o of [A, AT]) if (o) gl.deleteTexture(o.t);
    A = atlas(' .·:;-~=+!?<>/{*xX$&#%@', ac[0], ac[1], true);
    AT = atlas('/\\_=~- ║:·¦│▓█#%@$&<>{}[]()+*^?!;xX7ZNH%', acT[0], acT[1]);
  }

  /* ---------- vetro ----------
     celle di voronoi disposte a ragnatela attorno ai punti d'urto sul bordo basso: raggi e anelli, come un vetro vero. per ogni cella di testo:
     x = colpo a cui compare la crepa, y = segno (4 bit) e vicinanza a una crepa (4 bit), z = scheggia (3 bit: ondata di caduta), w = colpo a cui la scheggia si sposta */
  const NOCK = tex(1, 1, new Uint8Array([255, 15, 0, 255]), gl.NEAREST); let CK = null, ckS = -1;
  function glass(seed) {
    if (CK && ckS === seed) return; if (CK) gl.deleteTexture(CK); ckS = seed; let r = seed * 7919 + 1 | 0; const R = () => (r = Math.imul(r ^ r >>> 15, r | 1), r ^= r + Math.imul(r ^ r >>> 7, r | 61), ((r ^ r >>> 14) >>> 0) / 4294967296);
    const cw = ac[0] / dpr, ch = ac[1] / dpr, nx = Math.ceil(cv.width / ac[0]), ny = Math.ceil(cv.height / ac[1]), Wd = vw, H = vh, S = [];
    const hits = [[.42 + R() * .24, 0]]; if (Wd > H * .9) hits.push([.10 + R() * .12, 1.6], [.82 + R() * .12, .8]);
    for (const [fx, late] of hits) { const X = fx * Wd, Y = H * 1.01, n0 = 6 + (R() * 2 | 0), A = Array.from({ length: n0 }, (_, i) => Math.PI * (i + .5 + (R() - .5) * .75) / n0); let d = H * .12, k = 0, hh = S.hit = (S.hit | 0) + 1;
      while (d < H * 1.3) { const B = k < 3 ? A : A.flatMap((a, i) => [a - .09 - R() * .05, a + .09 + R() * .05]); B.forEach((a, i) => { const q = d * (.84 + R() * .32), a2 = a + (R() - .5) * .07, x = X + Math.cos(a2) * q * 1.15, y = Y - Math.sin(a2) * q; if (x > -90 && x < Wd + 90) S.push([x, y, .35 + k * 1.42 + late + R() * (k ? .85 : .4), R(), 0, hh * 100 + k]); }); d *= 1.5; k++; } }
    const m = S.length, o = new Uint8Array(nx * ny * 4), b = v => Math.max(1, Math.min(254, v * 10 | 0));
    for (const s of S) s[4] = Math.max(0, Math.min(7, Math.round((1 - s[1] / H) * 5.4 + s[3] * 1.8 - .3))) * 32 + (s[3] * 31.9 | 0);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = (i + .5) * cw, y = (j + .5) * ch; let d1 = 1e12, d2 = 1e12, a = 0, c = 0; for (let k = 0; k < m; k++) { const u = S[k][0] - x, v = S[k][1] - y, q = u * u + v * v; if (q < d1) { d2 = d1; c = a; d1 = q; a = k; } else if (q < d2) { d2 = q; c = k; } }
      const A = S[a], C = S[c], ex = C[0] - A[0], ey = C[1] - A[1], l = Math.hypot(ex, ey) || 1, e = (d2 - d1) / (2 * l), nX = Math.abs(ex / l), nY = Math.abs(ey / l), steep = nX * cw > nY * ch, on = a < c && (steep ? e / nX < cw * .62 : e / nY < ch * .62) || a > c && (steep ? e / nX < cw * .38 : e / nY < ch * .38), z = (j * nx + i) * 4;
      const sl = Math.atan2(ex * cw, -ey * ch), t = ((sl % Math.PI) + Math.PI) % Math.PI, gl_ = t < .38 || t > 2.76 ? 2 : t > 1.15 && t < 1.99 ? 11 : t < 1.57 ? 1 : 0;
      o[z] = e < 26 ? b(Math.max(A[2], C[2]) + (A[5] === C[5] ? 0 : 1.1)) : 255; o[z + 1] = (on ? gl_ : 15) + (Math.max(0, Math.min(15, 15 * (1 - e / 26))) << 4); o[z + 2] = A[4]; o[z + 3] = b(A[2] + .9);
    }
    CK = tex(nx, ny, o, gl.NEAREST);
  }

  /* ---------- testa ---------- */
  let head = null;
  const setHead = (pos, aux, box = [2.5, 2.95, .49]) => {
    if (!P.head) return null;
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    [pos, aux].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); });
    gl.bindVertexArray(vao); return head = { v, n: pos.length / 4, box };
  };

  /* ---------- fotogramma ----------
     s: {mode, cam, build, wear, kick, drip, fault, box:[x,y,w,h] css, red, dim, headRect, headForm, yaw, pitch, menuX} */
  let frame = 0;
  const blit = f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const EXT = [92, 86, 16];
  function fit(s) { // scala il blocco dentro il riquadro, ancorato a sinistra e in alto
    const [a, e] = s.base, m = s.mode, mw = m === 1 ? W + 40 : W, mh = m === 1 ? DY + 36 : DY, H = EXT[m];
    const ew = mw * Math.abs(Math.cos(a)) + mh * Math.abs(Math.sin(a)), eh = (mw * Math.abs(Math.sin(a)) + mh * Math.cos(a)) * Math.sin(e) + H * Math.cos(e);
    const bw = s.box[2] * dpr / TX, bh = s.box[3] * dpr / TX, K = Math.max(ew / bw, eh / bh), n = s.mid || 0, X = s.box[0] * dpr / TX + (bw - ew / K) / 2 * n, Y = s.box[1] * dpr / TX + (bh - eh / K) / 2 * n;
    return { K, C: [X + ew / K / 2, Y + eh / K / 2], b: [X, Y, ew / K, eh / K] };
  }
  function gate(s, f, t, M) {
    if (!(s.gate > 0 && P.gate)) return;
      if (!s.go) aim = false; else if (!aim) { aim = true; gl.viewport(0, 0, rw, rh); bind(0, sdfT); set(P.scene, { sdf: 0, M, C: f.C, K: f.K, cam: s.land, build: 1, t, fault: s.fault }); blit(LG.f); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); }   /* dove sarà il logo quando i caratteri arrivano */
      const cols = Math.ceil(cv.width / ac[0]); bind(0, LG.t); bind(3, A.t); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX);
      set(P.gate, { la: s.ord.slice(0, 3), lb: s.ord.slice(3), sc: 0, at: 3, R: [cv.width, cv.height], ac, box: f.b, T: TX, dpr, t, tg: s.tg / 1000, go: s.go, on: Math.min(1, s.gate), cols, NA: A.n, ink: s.red > .5 ? [1, .23, .21] : [1, 1, 1] }); gl.drawArrays(gl.POINTS, 0, cols * Math.ceil(cv.height / ac[1]));
      gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
  }
  /* se il telefono non ce la fa, meno pixel: due scalini al massimo, e i bordi restano netti */
  let pl = 0, slow = [], lean = innerWidth <= 760 ? 1 : 0;   /* lean: la testa con meno punti, un po' più grossi */
  function pace(s, now) {
    const d = now - pl; pl = now; if (s.hold || s.gate || s.mv || s.build < 1 || d > 250 || s.ck && s.ck[3]) { slow = []; return; }
    slow.push(d); if (slow.length < 50) return; slow.sort((a, b) => a - b); const m = slow[25]; slow = []; if (m <= 24) return; if (s.headRect && head && lean < 2) lean++; else if (q > .6 && dpr > 1) { q *= .75; size(); }
  }
  function draw(s, now) {
    pace(s, now);
    const t = calm ? 12 : now / 1000, M = s.mode, mv = s.mv || 0; let f = fit(s), f0 = f, f1 = f; frame++;
    if (mv) { /* misura intermedia tra centro e angolo */
      f0 = fit({ ...s, box: s.from, mid: 1 }); f1 = fit({ ...s, box: s.to, mid: 0 }); let e = Math.max(0, Math.min(1, (mv - .25) / .5)); e = e * e * (3 - 2 * e);
      const b = f0.b.map((v, i) => v + (f1.b[i] - v) * e); f = { b, K: f0.K * f0.b[2] / b[2], C: [b[0] + b[2] / 2, b[1] + b[3] / 2] };
    }
    gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); const ck = s.ck || [0, 0, 0, 0], va = s.va || [0, 0, 0, 0];
    if (ck[3] >= 1) { gl.viewport(0, 0, cv.width, cv.height); bind(3, A.t); set(P.fondo, { at: 3, R: [cv.width, cv.height], ac, va, NA: A.n }); return blit(null); }   /* in fondo c'è solo il vuoto */
    if (ck[0] > 0) glass(ck[2]);
    if (s.hold) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return gate(s, f, t, M); }   /* alla soglia c'è solo la nube */
    /* a riposo si lavora solo nel riquadro del logo; quando si rompe, o si sposta, su tutto lo schermo. le scie ci mettono un attimo a spegnersi */
    const g4 = s.gx, loud = mv || s.build < 1 || s.gate || s.kick || s.over || s.mosh || s.surge > .05 || s.drip > .75 || s.wear > .3 || s.hue || g4[0] || g4[1] || g4[2]; if (loud || M) hot = now; const full = !!M || now - hot < 2500;
    const pad = 60 / f.K + 4, bx = [Math.max(0, Math.floor(f.b[0] - pad)), Math.max(0, Math.floor(f.b[1] - pad)), Math.min(rw, Math.ceil(f.b[0] + f.b[2] + pad)), Math.min(rh, Math.ceil(f.b[1] + f.b[3] + pad))];
    const boxed = (o, on) => { gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (on) { gl.enable(gl.SCISSOR_TEST); gl.scissor(bx[0], bx[1], Math.max(0, bx[2] - bx[0]), Math.max(0, bx[3] - bx[1])); } };
    gl.viewport(0, 0, rw, rh); boxed(SC, !M);
    bind(0, sdfT); set(P.scene, { sdf: 0, M, C: f.C, K: f.K, cam: s.cam, build: s.build, t, fault: s.fault }); blit(SC.f); gl.disable(gl.SCISSOR_TEST); boxed(PO, !full);
    bind(0, SC.t); set(P.post, { C: f.C, K: f.K, cam: s.cam, la: s.ord.slice(0, 3), lb: s.ord.slice(3), s: 0, R: [rw, rh], cell, box: f.b, M, build: s.build, wear: s.wear, kick: s.kick, t, drip: s.drip, surge: s.surge, over: s.over, sd: s.seed || 0, mv, b0: f0.b, b1: f1.b, unit: 1 / f.K }); blit(PO.f); gl.disable(gl.SCISSOR_TEST);
    if (!calm && !full) { if (!clean) { clean = true; wipe(); } } else if (!calm) { clean = false; bind(0, PO.t); bind(1, B0.t); bind(2, SC.t); set(P.flow, { p: 0, b: 1, sc: 2, R: [rw, rh], cell, M, drip: s.mosh, kick: s.kick, t, frame }); blit(B1.f);[B0, B1] = [B1, B0]; }
    gl.viewport(0, 0, ...cn); set(P.cell, { R: [cv.width, cv.height], ac, gk: s.gk || [1, 1, 0, 0], t, gw: s.gw || 0 }); blit(CL.f);
    gl.viewport(0, 0, cv.width, cv.height);
    bind(5, CL.t); bind(0, PO.t); bind(1, B0.t); bind(2, serT); bind(3, A.t); bind(4, AT.t); bind(6, ck[0] > 0 ? CK : NOCK);
    set(P.comp, { ckT: 6, ck, va, cl: 5, CN: cn, lim: full ? [-1, -1, 1e5, 1e5] : bx.map((v, i) => i < 2 && !v ? -1 : v * TX), p: 0, b: 1, ser: 2, at: 3, atT: 4, R: [cv.width, cv.height], Rt: [rw, rh], cell, ac, acT, T: TX, dpr, wear: s.wear + s.over * 4, kick: s.kick, t, red: s.red, sIn: !serOn ? 0 : s.sIn >= 0 ? s.sIn : Math.min(1, (now - serOn) / 2600), M, NA: A.n, NT: AT.n, dim: s.dim, bare: s.bare || [0, 0, 0, 0], gx: s.gx, hue: s.hue, sd: s.seed || 0, hold: s.gate ? 1 - Math.max(0, Math.min(1, (s.go - .22) / .26)) : 0, pk: s.pk ? [s.pk[0] * dpr, s.pk[1] * dpr, 0, s.pw || 0] : [0, 0, 0, 0], lb: f.b.map(v => v * TX / dpr) });
    blit(null);
    gate(s, f, t, M);
    if (head && s.headForm > .01 && s.headRect) {
      const [x, y, w, h] = s.headRect, [cL, cR] = s.headClip || [-1e5, 1e5], x0 = Math.max(x, cL), vis = Math.min(x + w, cR) - x0; if (vis < 2 || h < 2) return;   /* mentre la colonna si apre, la testa si scopre con lei */
      const u = Math.min(w / head.box[0], h / head.box[1]), X = cv.width, Y = cv.height;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(x0 * dpr, Y - (y + h) * dpr, vis * dpr, h * dpr);
      gl.enable(gl.DEPTH_TEST); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(head.v);
      const o = { view: [(x + w / 2) / vw * 2 - 1, 1 - (y + h * head.box[2]) / vh * 2, u / vw * 2, u / vh * 2], yaw: s.yaw, pit: s.pitch, form: s.headForm, size: Math.max(head.box[3] ? 1.15 : 1.5, u / (head.box[3] || 100)) * dpr, bias: s.solid ? .06 : head.box[5] || (head.box[3] ? .032 : .02), dens: 1.34 * Math.sqrt(240467 / Math.min(320000, Math.max(120000, head.n))), t, kick: s.kick, solid: s.solid ? 1 : 0, grain: head.box[4] || .022, M, ink: s.red > .5 ? [1, .23, .21] : [1, 1, 1] };
      const hn = head.n * [1, .9, .5][lean] | 0; o.size *= [1, 1.16, 1.5][lean];
      gl.colorMask(false, false, false, false); set(P.head, { ...o, size: o.size / [1, 1.16, 1.2][lean], pre: 1 }); gl.drawArrays(gl.POINTS, 0, hn * [1, .6, .8][lean] | 0);
      gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); set(P.head, { ...o, pre: 0 }); gl.drawArraysInstanced(gl.POINTS, 0, hn, lean ? 1 : 2);
      gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SCISSOR_TEST);
    }
  }
  function fringe(xs) {
    const w = Math.min(rw, Math.ceil((Math.max(...xs) + 8) * dpr / TX)), px = new Uint8Array(w * rh * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, PO.f); gl.readPixels(0, 0, w, rh, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return xs.map(x => { const c = Math.max(0, Math.min(w - 1, Math.round(x * dpr / TX))); for (let y = rh - 1; y >= 0; y--) for (let k = -2; k < 3; k++) if (px[(y * w + Math.max(0, Math.min(w - 1, c + k))) * 4] > 60) { const L = []; for (let j = Math.max(0, y - Math.ceil(28 * dpr / TX)); j <= y; j++) for (let i = Math.max(0, c - 4); i <= Math.min(w - 1, c + 4); i++) { const v = px[(j * w + i) * 4], solid = px[(j * w + i) * 4 + 1] > 229; if (v > 40 && !solid) L.push(v); } return [y * TX / dpr, L.length ? L.sort((a, b) => a - b)[L.length * .9 | 0] / 255 : .6]; } return [0, .5]; });   /* dove finisce la colata, e quanto sono chiari lì i suoi caratteri più accesi */
  }
  const wipe = () => { for (const b of [B0, B1]) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } };
  size();
  const fnt = () => document.fonts.load('700 12px "MS Gothic"').then(size); fnt(); document.querySelector('#fnt')?.addEventListener('load', fnt);
  let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(size, 120); });
  return { draw, size, fringe, glass, setHead, useHead: h => { head = h; }, wipe, calm, get chr() { return [ac[0] / dpr, ac[1] / dpr]; }, get head() { return head; } };
})();
