/* Motore grafico: un solo canvas WebGL2.
   scena 3D (texel grossi) -> glitch -> feedback datamosh -> composito col serpente ASCII.
   Le coordinate nei buffer hanno la y verso il basso; si ribalta solo nel composito. */
const GLX = (() => {
  const cv = document.getElementById('gl');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: true, powerPreference: 'high-performance' });
  if (!gl) { document.documentElement.classList.add('nogl'); return null; }

  const W = 320, DY = 148;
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
  void main(){
    vec2 s=(gl_FragCoord.xy-C)*K;s.y=-s.y;
    float ca=cos(cam.x),sa=sin(cam.x),ce=cos(cam.y),se=sin(cam.y);
    float zt=M==0?92.:M==1?24.+abs(fault.z):16.,zb=M==1?-62.-abs(fault.z):0.,zc=(zt+zb)*.5;
    vec3 ro=vec3(S.x*.5+ca*s.x-sa*se*s.y,S.y*.5-sa*s.x-ca*se*s.y,zc+ce*s.y);
    vec3 rd=vec3(-sa*ce,-ca*ce,-se);
    float u=(zt+1.-ro.z)/rd.z,u1=(zb-1.-ro.z)/rd.z;o=vec4(0);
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
  }`;

  /* glitch: ogni logo ha il suo modo di rompersi */
  const POST = LIB + `
  uniform sampler2D s;uniform vec2 R,cell;uniform vec4 box;uniform int M;uniform float build,wear,kick,t,drip,surge,unit,over,mv,sd;uniform vec4 b0,b1;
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
  /* gocce: colonne sottili attaccate al bordo delle lettere, crescono e si ritirano */
  vec4 drops(vec2 q,vec4 v){
    float c=floor(q.x),hc=h2(vec2(c,41.)),hg=h2(vec2(floor(c/3.),42.)),zone=smoothstep(.50,.66,vn(vec2(c*.05/unit,t*.20)))*min(drip,1.)*(M==2?1.:.6);
    float cy=fract(t*(.07+.13*hc)+hg*7.),grow=smoothstep(0.,.8,cy)*(1.-smoothstep(.94,1.,cy));
    float len=step(.18,hc)*(.22+pow(hg*.55+hc*.45,1.6))*27.*unit*drip*(.5+.5*grow)*(1.+zone*.8+surge*2.6);
    if(v.y>.9){float b=h2(vec2(c,44.+floor(t*1.6)));if(v.x>.9)v.x*=mix(1.,b<.30?.22:b<.58?.58:1.,zone);return v;}
    if(len>1.){float st=max(1.,len/30.);for(int i=1;i<=30;i++){float e=float(i)*st;if(e>len)break;vec4 k=S(q-vec2(0,e));
      if(k.y>.9){float f=1.-e/len;v=vec4(max(v.x,mix(.40,1.,h2(vec2(c,43.)))*(.28+.72*f)),1,0,1);return v;}}}
    if(zone>.25&&h2(vec2(c,46.))<zone*.62){float e=floor((h2(vec2(c,45.))-.5)*56.*unit);if(S(q+vec2(e,0)).y>.9)v=vec4(max(v.x,.22+.5*h2(vec2(c,47.))),1,0,1);}
    return v;}
  /* trasloco: ogni pixel del logo parte dal suo posto al centro (b0) e va al suo posto nell'angolo (b1). 18 ondate, ognuna col suo ritardo e la sua curva.
     la scena è sempre disegnata alla misura del momento, quindi i pixel non si ingrandiscono mai */
  vec4 travel(vec2 q){
    vec4 v=vec4(0);vec2 dir=normalize(b0.xy+b0.zw*.5-b1.xy-b1.zw*.5),nn=vec2(-dir.y,dir.x);
    for(int i=0;i<18;i++){
      float fi=float(i),e=clamp((mv-fi/17.*.50)/.50,0.,1.);e=e*e*e*(e*(e*6.-15.)+10.);
      vec4 b=mix(b0,b1,e);b.xy+=nn*sin(e*3.1416)*(h1(fi*7.+3.)-.5)*R.y*.34;
      vec2 r=(q-b.xy)/b.zw;if(r.x<-.02||r.y<-.02||r.x>1.02||r.y>1.02)continue;
      vec2 id=floor(r*b1.zw*.75);float w=h2(id+5.)*.62+vn(id*.11)*.18+r.x*.20;
      if(int(clamp(w,0.,.999)*18.)!=i)continue;
      vec4 k=S(box.xy+r*box.zw);if(k.y>v.y||(k.y==v.y&&k.x>v.x))v=k;
    }
    return v;}
  void main(){
    vec2 q=gl_FragCoord.xy;float g=clamp(wear+kick*.8,0.,1.2);vec4 v;
    if(build>=1.)q.x+=tear(q.y);
    if(mv>0.){o=vec4(travel(q).xy,0,1);return;}
    if(M==0){ /* monumento: le lettere affiorano da un campo di caratteri a caso e alla fine saturano */
      vec2 c=floor(q/cell);float tn=floor(t*14.);float ch=h2(vec2(floor(c.x/2.),floor(t*2.2)));if(ch<kick*.5)q.y-=floor(h2(vec2(floor(c.x/2.),3.))*kick*5.)*cell.y;
      v=S(q);
      if(build<1.){
        float a=h2(c+7.+sd)*.40+vn(c*.07+3.+sd)*.32,p=smoothstep(a,a+.26,build),e=(1.-p)*(1.-p);vec2 bl=floor(c/vec2(5,2));
        vec2 off=(vec2(h2(bl+tn*17.),h2(bl+tn*17.+5.))-.5)*vec2(box.z*.9,box.w*.6)*mix(vec2(1.7,.35),vec2(.35,1.9),h1(sd+5.))*e;   /* a volte arrivano di lato, a volte dall'alto */
        v=S(q+floor(off/cell)*cell);
        if(v.y>.9&&h2(c+31.)>smoothstep(.74,1.,build))v=vec4(.45+.45*h2(c+tn),.6,0,1);   /* prima sono caratteri, poi pieni */
        if(h2(c+tn*3.)>.12+1.05*p)v=vec4(0);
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
      vec2 f=gl_FragCoord.xy;float tn=floor(t*18.),rr=floor(over*3.6*unit+.5);
      if(rr>0.)for(int i=0;i<8;i++){float an=float(i)*.7854;if(S(q+floor(vec2(cos(an),sin(an))*rr+.5)).y>.9)v=vec4(1,1,0,1);}
      /* le righe si stirano a grappoli, di qua o di là, e si sfilacciano in fondo */
      float rw=floor(f.y/3.),cl=smoothstep(.42,.80,vn(vec2(f.y*.035/unit+sd,tn*.21)));if(h2(vec2(rw,tn+sd))<over*.95*cl&&v.y<.9){
        float L=pow(h2(vec2(rw,tn+3.)),1.7)*over*box.z*.75*(h2(vec2(floor(rw/(3.+floor(h1(sd+8.)*9.))),sd))<.5?-1.:1.);
        for(int i=1;i<=24;i++){float e=float(i)/24.;if(S(q-vec2(floor(L*e),0)).y>.9){if(h2(vec2(floor(f.x/2.),rw+tn))>e*1.05)v=vec4(1.-.7*e,1,0,1);break;}}}
      /* macchie in negativo: nascono dal rumore, mai un riquadro */
      vec2 w=(f-box.xy)/box.zw-.5;float bb=vn(f*.028/unit+sd+tn*.35)+.35*vn(f*.11/unit-tn*.2)-dot(w,w)*1.5;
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

  const COMP = LIB + `
  uniform sampler2D p,b,ser,at,atT;uniform vec2 R,Rt,cell,ac,acT;uniform float T,dpr,wear,kick,t,red,sIn;uniform int M,NA,NT;uniform vec4 dim,gx,lb,bare,gk;uniform vec2 ptr;uniform float hue,sd,gw,hold;
  out vec4 o;
  float G(sampler2D a,vec2 sz,float i,vec2 px){return texelFetch(a,ivec2(floor(i)*sz.x+px.x,px.y),0).r;}
  vec2 PP(vec2 q){return texelFetch(p,clamp(ivec2(q),ivec2(0),ivec2(Rt)-1),0).xy;}
  float BB(vec2 q){return texelFetch(b,clamp(ivec2(q),ivec2(0),ivec2(Rt)-1),0).x;}
  /* pareti: ascii senza parole. file di segni ripetuti, interrotte da segni sparsi che cambiano */
  float mj(vec2 c){float r=h2(vec2(floor((c.x+3.*c.y)/5.),c.y)),k=h2(c+floor(t*.5+h2(c)*9.)*13.);
    if(r<.46)return floor(r*13.)+mod(c.x,2.)*6.-(mod(c.x,2.)>.5&&floor(r*13.)>3.?2.:0.);
    return k<.12?6.:14.+floor(h2(c*3.+floor(t*.5+h2(c)*9.))*float(NT-14));}
  /* uno strato della soglia: celle grandi m volte quelle del serpente, zoom e spostamento propri. l = quanto copre quello che sta dietro */
  vec2 suv(vec2 p,float zo,vec2 off){float ra=R.x/R.y,asp=1246./972.;vec2 u=(p-R*.5)/R.y*(ra>asp?asp/ra:1.)*zo;u.x/=asp;u+=off;u+=vec2(sin(u.y*7.+t*.3)*.010,cos(u.x*6.+t*.25)*.012);return u+.5;}
  float sv(vec2 u,float lo){return u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:clamp(pow(textureLod(ser,u,lo).r,.8)*1.25,0.,1.);}
  float lay(vec2 d,float m,float zo,vec2 off,float k,out float l){vec2 a=ac*m,c=floor(d/a),p=floor((d-c*a)/m);vec2 u=suv((c+.5)*a,zo,off);l=sv(u,1.+m*.4);
    float i=l*float(NA);if(h2(c+k*31.)<.10)i+=(h2(c+floor(t*(1.+2.*h2(c+5.)))*7.)-.5)*7.;return l<.03?0.:G(at,ac,clamp(i,0.,float(NA)-1.),p)*(.35+.65*sv(suv(d,zo,off),.3));}
  float fog(vec2 d,float k){return .18+.95*smoothstep(.30,.74,vn(d/R.y*(2.2+k*.7)+vec2(t*.05*(mod(k,2.)*2.-1.),k*17.+t*.03)));}
  float bordo(vec2 d,float zo,vec2 off){vec2 c=floor(d/ac),m=(c+.5)*ac,px=d-c*ac;float e=1.6*ac.y;
    vec2 g=vec2(sv(suv(m+vec2(e,0),zo,off),3.4)-sv(suv(m-vec2(e,0),zo,off),3.4),sv(suv(m+vec2(0,e),zo,off),3.4)-sv(suv(m-vec2(0,e),zo,off),3.4));float k=length(g);if(k<.17)return 0.;
    float an=abs(g.x)<k*.38?5.:abs(g.y)<k*.38?11.:0.;if(an<.5&&g.x*g.y<0.)px.x=ac.x-1.-px.x;return G(atT,acT,an,px)*smoothstep(.17,.42,k);}
  float logo(vec2 d){ /* d in pixel del dispositivo */
    vec2 e=(d/dpr-lb.xy)/(lb.z/320.);float z=lb.z/320.*dpr;
    if(gx.z>0.&&vn(e*vec2(.035,.075)+sd+gx.w*40.)+.25*vn(e*.25+gx.w*90.)<gx.z)return 0.;   /* si buca a chiazze */
    if(kick>.01){ /* tre deformazioni morbide, ogni scatto le dosa in modo diverso */
      float j=floor(t*13.)*.71,k=kick*z;
      d.x+=(vn(vec2(e.y*.06+sd,j))-.5)*k*190.*h1(sd+1.);
      d.y+=(vn(vec2(e.x*.05+sd*1.7,j*.6))-.5)*k*110.*h1(sd+2.);
      d+=(vec2(vn(e*.022+sd+j*.2),vn(e*.022+sd+50.-j*.2))-.5)*k*170.*h1(sd+3.);}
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
    vec2 d=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
    /* serpente: ascii fitta che respira e ondeggia */
    vec2 dd=d;float tk=floor(t*11.);int gm=int(gk.x);
    if(gw>.01){ /* sette modi di rompere lo sfondo: a ogni clic uno diverso, con misure e punto di partenza propri */
      vec2 p=d/dpr,v=d-gk.yz*dpr;float k=gw,r1=h1(sd+11.),r2=h1(sd+12.),H=R.y;
      if(gm==0){float r=length(v)/H,w=r*(14.+22.*r1)-(1.-k)*22.+vn(vec2(atan(v.y,v.x)*2.5+9.,sd))*5.;dd+=normalize(v+.01)*sin(w)*exp(-pow((r-(1.-k)*1.2)*(2.5+3.*r2),2.))*90.*dpr;}   /* onda dal dito */
      if(gm==1){float b=floor(p.y/(5.+r1*46.)+vn(vec2(p.x*.01,sd))*2.);if(h2(vec2(b,tk))<k*.6)dd.x+=(h2(vec2(b,tk+2.))-.5)*340.*dpr*k;}   /* fasce ondulate che scivolano */
      if(gm==2){float b=floor(p.x/(5.+r1*38.)),q=h2(vec2(b,sd));if(q>.35)dd.y-=(q-.35)*k*k*H*.7*(r2<.5?1.:-1.);}   /* colonne che cadono o salgono */
      if(gm==3){vec2 s=vec2(16.+r1*90.,8.+r2*50.),b=floor(p/s);if(vn(b*.35+sd)>.62-k*.25&&h2(b+tk*7.)<k)dd+=floor((vec2(h2(b+tk),h2(b+tk+5.))-.5)*H*.5/ac)*ac;}   /* blocchi persi */
      if(gm==4){vec2 q=p*(.004+.009*r1)+sd;dd+=(vec2(vn(q+t*.6),vn(q+40.-t*.5))+.4*vec2(vn(q*3.1),vn(q*3.1+9.))-.7)*420.*dpr*k*k;}   /* liquido */
      if(gm==5){float b=floor(p.y/(3.+r1*9.)),w=(40.+260.*h2(vec2(b,sd)))*dpr;if(vn(vec2(b*.16+sd,tk*.1))<k*.9)dd.x=floor(d.x/w+r2)*w+mod(d.x,ac.x*3.);}   /* riga incantata su tre caratteri */
      if(gm==6){float an=r1*6.283;vec2 n=vec2(cos(an),sin(an));float s=dot(v,n),l=k*H*(.15+.7*vn(vec2(dot(v,vec2(-n.y,n.x))/H*5.,sd)));if(s>0.&&s<l)dd-=2.*s*n;}   /* piega a specchio */
    }
    vec2 c=floor(dd/ac),m=(c+.5)*ac,px=dd-c*ac;
    float asp=1246./972.,ra=R.x/R.y;
    vec2 u=(m-R*.5)/R.y;float an=sin(t*.11)*.035;u=mat2(cos(an),-sin(an),sin(an),cos(an))*u;
    u*=(ra>asp?asp/ra:1.)*(.90+.03*sin(t*.17));u.x/=asp;
    if(ra<1.)u.x+=.18*sin(t*.07);
    u+=vec2(sin(u.y*7.+t*.42)*.016+sin(u.y*17.-t*.6)*.004,cos(u.x*6.+t*.33)*.020+sin(u.x*13.+t*.5)*.005);
    u+=.5;u.y+=(ra>asp?1.:0.)*sin(t*.06)*.5*max(0.,1.-asp/ra*.9);
    float l=textureLod(ser,u,1.6).r;vec2 sub=(dd-m)/R.y;sub.x/=asp;float lf=textureLod(ser,u+sub,.3).r;
    l=clamp(pow(l,.8)*1.25,0.,1.);
    if(u.y<0.||u.y>1.||u.x<0.||u.x>1.)l=0.;
    float se=G(at,ac,min(l*float(NA),float(NA)-1.),px)*(.35+.65*lf);
    float reveal=smoothstep(0.,1.,sIn*1.6-h2(c)*.6);se*=reveal;
    float inP=step(dim.x*dpr,d.x)*step(d.x,dim.y*dpr);vec4 br=bare*dpr;float inS=inP*(1.-step(br.x,d.x)*step(d.x,br.x+br.z)*step(br.y,d.y)*step(d.y,br.y+br.w));   /* in solid, dietro la testa il serpente resta pieno; il logo no */
    se*=mix(.56,.15,inS*dim.z)*mix(.38,1.,smoothstep(110.,420.,d.x/dpr));
    /* logo con aberrazione: in mono sono grigi, in rosso magenta e ciano */
    float ab=floor((2.+wear*2.5+kick*12.)*dpr);
    float a=logo(d),lm=logo(d+vec2(ab,0)),lc=logo(d-vec2(ab,0));
    float fade=mix(1.,.20,inP*dim.z);a*=fade;lm*=fade;lc*=fade;
    vec3 mono=vec3(max(a,max(lm*.52,lc*.30))),rosso=a*mix(vec3(.86,.17,.17),vec3(1,.29,.26),smoothstep(.45,.95,a));
    rosso=max(rosso,max(lm-a,0.)*smoothstep(.45,.85,lm)*vec3(.78,0,.64)+max(lc-a,0.)*smoothstep(.45,.85,lc)*vec3(0,.70,.76));
    if(hue>.5){rosso=rosso.r*vec3(1,.74,.10);}if(hue<-.5){rosso=rosso.r*vec3(1,.26,.86);}
    if(abs(hue)>.5){vec2 w=(d/dpr-lb.xy)/lb.zw-.5,cq=floor(d/(cell*T));float e=vn(cq*vec2(.07,.13)+sd+hue*9.+tk*.3)+.4*vn(cq*.31+tk)-dot(w,w)*2.4;   /* macchia in negativo, sfrangiata in caratteri */
      if(e>.74)mono=1.-mono;else if(e>.60)mono=max(mono,vec3(G(atT,acT,mj(cq),floor((d-cq*cell*T)/(cell*T)*acT))*.8));}
    vec3 lg=mix(mono,rosso,red);
    float sl=mod(floor(d.y/dpr),3.)<1.?mix(.9,.72,red):1.;lg*=sl;
    vec3 sc=mix(vec3(se),se*vec3(1.05,.20,.18),red),ink=mix(vec3(1),vec3(1,.23,.21),red);
    vec3 f=abs(sc-lg);
    /* schegge in negativo durante il glitch: righe, colonne o chiazze di caratteri secondo il modo */
    if(gw>.05){vec2 p=d/dpr;bool n=false;
      if(gm==1||gm==5){float by=floor(p.y/3.);n=vn(vec2(p.y*.02+sd,tk*.4))>.66&&h2(vec2(by,tk+5.))<.3&&vn(vec2(p.x*.008+by*3.7,tk))>.5;}
      else if(gm==2){float by=floor(p.x/3.);n=vn(vec2(p.x*.03+sd,tk*.4))>.68&&h2(vec2(by,tk+5.))<.3&&vn(vec2(p.y*.008+by*3.7,tk))>.5;}
      else n=vn(c*vec2(.05,.09)+sd+tk*.5)*.8+vn(c*.3+tk)*.2>.80;
      if(n&&h2(vec2(tk,sd))<gw*1.3)f=abs(ink-f);}
    if(hold>.001){ /* soglia: il serpente in quattro strati trasparenti, dal più lontano e grosso al contorno fine disegnato con le barre */
      vec2 cd=(d-R*.5)/R.y;float ds=length(cd*vec2(1.,1.3)),pu=.5+.5*sin(t*1.9),s=0.,l;
      float g0=lay(d,3.,.46,vec2(.10+.02*sin(t*.09),.02)+ptr*.010,1.,l);s=g0*.15*fog(d,1.);
      float g1=lay(d,2.,.70,vec2(-.07,.05*cos(t*.08))+ptr*.022,2.,l);s=s*(1.-.55*l)+g1*.20*fog(d,2.);
      float g2=lay(d,1.,1.06,vec2(.03*sin(t*.07),0)+ptr*.038,3.,l);s=s*(1.-.70*l)+g2*(.07+.40*l*l)*fog(d,3.);
      s=max(s,bordo(d,.86,vec2(0,.02*sin(t*.11))+ptr*.055)*mix(.50,.80,smoothstep(.7,1.4,R.x/R.y))*fog(d,4.));
      s*=mix(.12,1.,smoothstep(.03,.21,ds));s*=1.+.8*exp(-pow((ds-fract(t*.14)*1.2)*9.,2.))+.5*pu*exp(-ds*ds*60.);   /* un respiro di luce parte dalla scritta */
      s*=step(h2(floor(d/ac)+3.),hold*1.02);f=max(f,clamp(s,0.,1.)*ink);}
    o=vec4(f,1);
  }`;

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
  let P; try { P = { scene: prog(VS, SCENE), post: prog(VS, POST), flow: prog(VS, FLOW), comp: prog(VS, COMP) }; } catch (e) { console.error(e); document.documentElement.classList.add('nogl'); return null; }
  try { P.head = prog(HVS, HFS); } catch (e) { console.error(e); }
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
      list.forEach((g, i) => { x.save(); x.beginPath(); x.rect(i * w, 0, w, h); x.clip(); if (g === '█') x.fillRect(i * w, 0, w, h); else x.fillText(g, i * w + w / 2, h * .54); x.restore(); }); };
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
  let dpr = 1, vw = 1, vh = 1, TX = 2, rw = 1, rh = 1, SC, PO, B0, B1, A, AT, ac, acT, cell;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    const css = Math.max(vw < 700 ? 1.5 : 2, vw / 800); TX = css * dpr; rw = Math.ceil(cv.width / TX); rh = Math.ceil(cv.height / TX);
    for (const o of [SC, PO, B0, B1]) if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); }
    SC = target(rw, rh); PO = target(rw, rh); B0 = target(rw, rh); B1 = target(rw, rh);
    ac = [Math.max(4, Math.round(4.6 * dpr)), Math.max(7, Math.round(8 * dpr))];
    acT = ac; cell = [acT[0] / TX, acT[1] / TX];
    for (const o of [A, AT]) if (o) gl.deleteTexture(o.t);
    A = atlas(' .·:;-~=+!?<>/{*xX$&#%@', ac[0], ac[1], true);
    AT = atlas('/\\_=~- ║:·¦│▓█#%@$&<>{}[]()+*^?!;xX7ZNH%', acT[0], acT[1]);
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
  function draw(s, now) {
    const t = calm ? 12 : now / 1000, M = s.mode, mv = s.mv || 0; let f = fit(s), f0 = f, f1 = f; frame++;
    if (mv) { /* misura intermedia tra centro e angolo */
      f0 = fit({ ...s, box: s.from, mid: 1 }); f1 = fit({ ...s, box: s.to, mid: 0 }); let e = Math.max(0, Math.min(1, (mv - .25) / .5)); e = e * e * (3 - 2 * e);
      const b = f0.b.map((v, i) => v + (f1.b[i] - v) * e); f = { b, K: f0.K * f0.b[2] / b[2], C: [b[0] + b[2] / 2, b[1] + b[3] / 2] };
    }
    gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.viewport(0, 0, rw, rh);
    bind(0, sdfT); set(P.scene, { sdf: 0, M, C: f.C, K: f.K, cam: s.cam, build: s.build, t, fault: s.fault }); blit(SC.f);
    bind(0, SC.t); set(P.post, { s: 0, R: [rw, rh], cell, box: f.b, M, build: s.build, wear: s.wear, kick: s.kick, t, drip: s.drip, surge: s.surge, over: s.over, sd: s.seed || 0, mv, b0: f0.b, b1: f1.b, unit: 1 / f.K }); blit(PO.f);
    if (!calm) { bind(0, PO.t); bind(1, B0.t); bind(2, SC.t); set(P.flow, { p: 0, b: 1, sc: 2, R: [rw, rh], cell, M, drip: s.mosh, kick: s.kick, t, frame }); blit(B1.f);[B0, B1] = [B1, B0]; }
    gl.viewport(0, 0, cv.width, cv.height);
    bind(0, PO.t); bind(1, B0.t); bind(2, serT); bind(3, A.t); bind(4, AT.t);
    set(P.comp, { p: 0, b: 1, ser: 2, at: 3, atT: 4, R: [cv.width, cv.height], Rt: [rw, rh], cell, ac, acT, T: TX, dpr, wear: s.wear + s.over * 4, kick: s.kick, t, red: s.red, sIn: !serOn ? 0 : s.sIn >= 0 ? s.sIn : Math.min(1, (now - serOn) / 2600), M, NA: A.n, NT: AT.n, dim: s.dim, bare: s.bare || [0, 0, 0, 0], gx: s.gx, hue: s.hue, sd: s.seed || 0, gk: s.gk || [0, 0, 0, 0], gw: s.gw || 0, hold: serOn ? s.gate || 0 : 0, ptr: s.ptr || [0, 0], lb: f.b.map(v => v * TX / dpr) });
    blit(null);
    if (head && s.headForm > .01 && s.headRect) {
      const [x, y, w, h] = s.headRect; if (w < 2 || h < 2) return;
      const u = Math.min(w / head.box[0], h / head.box[1]), X = cv.width, Y = cv.height;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(x * dpr, Y - (y + h) * dpr, w * dpr, h * dpr);
      gl.enable(gl.DEPTH_TEST); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(head.v);
      const o = { view: [(x + w / 2) / vw * 2 - 1, 1 - (y + h * head.box[2]) / vh * 2, u / vw * 2, u / vh * 2], yaw: s.yaw, pit: s.pitch, form: s.headForm, size: Math.max(head.box[3] ? 1.15 : 1.5, u / (head.box[3] || 100)) * dpr, bias: s.solid ? .06 : head.box[5] || (head.box[3] ? .032 : .02), dens: 1.34 * Math.sqrt(240467 / Math.min(320000, Math.max(120000, head.n))), t, kick: s.kick, solid: s.solid ? 1 : 0, grain: head.box[4] || .022, M, ink: s.red > .5 ? [1, .23, .21] : [1, 1, 1] };
      gl.colorMask(false, false, false, false); set(P.head, { ...o, pre: 1 }); gl.drawArrays(gl.POINTS, 0, head.n);
      gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); set(P.head, { ...o, pre: 0 }); gl.drawArraysInstanced(gl.POINTS, 0, head.n, s.solid ? 1 : 2);
      gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SCISSOR_TEST);
    }
  }
  const wipe = () => { for (const b of [B0, B1]) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } };
  size();
  const fnt = () => document.fonts.load('700 12px "MS Gothic"').then(size); fnt(); document.querySelector('#fnt')?.addEventListener('load', fnt);
  let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(size, 120); });
  return { draw, size, setHead, useHead: h => { head = h; }, wipe, calm, get head() { return head; } };
})();
