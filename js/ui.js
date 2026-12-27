{
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement, R = Math.random;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = () => innerWidth <= 760, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };
const local = /(^|\.)(localhost|eccerobot\.xyz)$/.test(location.hostname) || location.hostname === '127.0.0.1';
const IMG = local ? 'assets/img/previews/' : 'img/';
let vt = null; const clk = () => vt === null ? performance.now() : vt;
let store = {}; try { store = JSON.parse(localStorage.getItem('mirai-min') || '{}'); } catch (e) {}
const save = () => { try { localStorage.setItem('mirai-min', JSON.stringify(store)); } catch (e) {} };

/* ---------- contenuti ---------- */
const a = (h, t) => `<a href="${h}" target="_blank" rel="noopener"><span>${t}</span></a>`;
const IG = 'https://www.instagram.com/';
/* foto: provino a contatto, righe giustificate senza ritagli. l'indice apre il visore */
const sheet = (k, alt, from, to) => `<div class="sheet">${SHOTS[k].slice(from, to).map(([f, hi, w, h], i) => `<button class="ph" data-g="${k}" data-i="${from + i}" style="--r:${(w / h).toFixed(3)}" aria-label="${alt} ${from + i + 1}, open"><img src="${IMG}${f}" width="${w}" height="${h}" alt="" loading="lazy"></button>`).join('')}<u></u></div>`;
const spec = o => `<dl>${Object.entries(o).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
/* la locandina sta in alto, a destra della scheda */
const top2 = (o, k, alt, i) => `<div class="tp">${spec(o)}${sheet(k, alt, i, i + 1)}</div>`;
/* video: anteprima nella scheda, il lettore si apre sopra al sito e youtube si carica solo allora. f = quale fotogramma, o una foto nostra: la copertina di resonant bends porta il titolo di un altro brano della serata */
const film = (id, t, l = '', f = 'maxresdefault') => `<h3>watch</h3><button class="ph yt" data-yt="${id}" data-l="${l}" data-t="${t}" aria-label="play ${t}"><img src="${f.includes('/') ? IMG + f : `https://i.ytimg.com/vi/${id}/${f}.jpg`}" width="1280" height="720" alt="" loading="lazy"><b>▶ ${t}</b></button>`;
const WORKS = [
  { t: 'a ga maeba', k: 'm/v', y: '', g: 'maeba', html: () => spec({ what: 'audiovisual work, original music video', shown: `prints from the video, exhibited and sold at ${a(IG + 'santafeira_fest/', 'Santa Feira Festival')}, 2025` }) + film('97KSk3I0vUA', 'a ga maeba, music video') + `<div class="eq">${sheet('maeba', 'a ga maeba, still', 0, 5)}</div>` + `
    <p>An ambivalent emphasis on both the sonic and visual registers, the two pulling against each other only to converge on the sense of urgency dictated by accelerationism and transhumanism.</p><p>The track samples Kenji Kawai's Making of a Cyborg, the opening cue from Mamoru Oshii's Ghost in the Shell.</p>` },
  { t: 'resonant bends', k: 'live', y: '2025', g: 'nema', html: () => top2({ what: 'realtime audio-responsive visuals, improvised', with: a(IG + 'nemaensemble/', 'nema ensemble'), where: `Spazio Arena, Avellino<br>Contemporary Speech, ${a('https://progettosonora.it', 'Progetto Sonora')}`, when: 'october 5, 2025', tools: 'touchdesigner' }, 'nema', 'resonant bends, poster', 3) + film('6_2Ete1W8p8', 'resonant bends, full performance', 'PLfsmYX1gM9Xe6KlpNEazfUuI70T0ItmxJ', 'nema/cover-resonant-bends.jpg') + `<div class="eq two">${sheet('nema', 'resonant bends, live', 0, 3)}</div>` + `
    <p>A concert-project conceived by NEMA Ensemble exploring timbre as a generative force of musical form. It unfolds as a continuous perceptual journey, listening guided by evolving sonic qualities rather than themes or narratives.</p>` },
  { t: 'last resort', k: 'live', y: '2022', g: 'last', html: () => top2({ what: 'session guitarist', with: 'demoncandy × demoni caramella', where: `${a(IG + 'lastresortstudio/', 'Last Resort Studio')}, opening night<br>Via Carlo De Marco 30, Napoli`, when: 'november 26, 2022' }, 'last', 'last resort, poster', 6) + `<div class="lead">${sheet('last', 'last resort, live', 0, 1)}${sheet('last', 'last resort, live', 1, 6)}</div>` + `
    <p>With the band I re-shaped the beats produced by ${a(IG + 'mr.m0nk3y/', 'Mr. Monkey')} into a rock, analog live arrangement.</p>` }
];
const row = (t, i, m = '') => `<button class="r" data-w="${i}" aria-expanded="false"><span>${t}</span>${m && `<i>${m}</i>`}</button>`, out = (h, t) => `<a class="r" href="${h}" target="_blank" rel="noopener"><span>${t}</span><i>↗</i></a>`;
/* bandcamp non c'è ancora: spento, e al passaggio lo dice */
const SOON = `<button class="r soon" aria-disabled="true" aria-label="bandcamp, soon"><span>bandcamp</span><i>soon™</i></button>`;
const demoList = () => { let y = ''; return DEMOS.L.map((t, i) => (t.y === y ? '' : `<p class="k">${(y = t.y) === '22-24' ? '2022-24, unmixed and unmastered' : y}</p>`) + row(`<em>${String(t.n).padStart(2, '0')}</em>${t.t}`, i, DEMOS.mm(t.ms))).join(''); };
/* ricerca: prima la tesi, poi lo statement */
const NOTES = [
  { t: 'jumping is not a crime', k: 'thesis', html: () => `
    <div class="which" role="group" aria-label="Language"><button data-lang="en">english</button><button data-lang="it">italiano</button></div>
    <div class="abs"><p>Written for my History of Electronic Music exam.</p>
    <p>In 1995 Eric Persing puts out a sample CD-ROM, Distorted Reality. The same sounds end up in Silent Hill 2, then in a plugin, then in Atlanta trap, and almost nobody knows where they come from. The thesis follows them through Mark Fisher's hauntology, up to Drain Gang, Yabujin and PC Music.</p></div>
    <article class="paper" aria-live="polite"></article>` },
  { t: 'statement / inspirations', s: 'statement', k: '', html: () => `
    <article class="stm" lang="en"></article>` }
];
/* i due profili: la griglia salvata si vede subito e sempre. sopra si accende quella dal vivo solo se instagram dice davvero di essersi caricato:
   spesso rifiuta di farsi incorporare, e il browser non lo segnala */
const insta = (t, u, f) => ({ t, html: () => spec({ account: a(IG + u + '/', '@' + u) }) + `<div class="igw"><div class="ig"><a href="${IG}${u}/" target="_blank" rel="noopener" aria-label="latest posts by ${u}, open on instagram"><img src="ig/${f}.webp" width="1120" height="740" alt="the latest six posts by ${u}"></a><iframe src="${IG}${u}/embed/" title="latest posts by ${u} on instagram" tabindex="-1" scrolling="no" referrerpolicy="no-referrer"></iframe></div></div><p><a href="${IG}${u}/" target="_blank" rel="noopener">open on instagram ↗</a></p>` });
addEventListener('message', e => { if (e.origin !== 'https://www.instagram.com') return; let m = e.data; try { if (typeof m === 'string') m = JSON.parse(m); } catch (x) { return; } if (m?.type !== 'MEASURE' || !(m.details?.height > 300)) return; const f = $$('.ig iframe').find(f => f.contentWindow === e.source); if (f) setTimeout(() => f.parentNode.classList.add('in'), 900); });
const SOCIAL = [insta('instagram, av work', 'eccerobot', 'eccerobot'), insta('instagram, personal', 'mi.rai____', 'mi.rai')];
/* commissioni: l'email si apre con le domande già scritte */
const MAIL = 'mailto:contact@eccerobot.xyz?subject=commission&body=' + encodeURIComponent(['what it is:', 'date or deadline:', 'place:', 'budget:', 'references:'].join('\r\n\r\n'));
const SEC = {
  about: { wide: 1, html: () => `<div class="head" aria-label="Point cloud of my head" role="img"></div><div class="bio"><p>simone liguori, funny man likes funny beep boop music</p>
    <h3>identity</h3><p>Name: Simone Liguori<br>Pronouns: he / they<br>Location: Napoli, IT</p>
    <h3>skills</h3><p>multimedia · deconstructed club · electronic music<br>IDM · glitch · noise · generative visuals<br>real-time performance systems</p>
    <h3>study</h3><p>Electronic music @ Conservatorio S. Pietro a Majella</p>
    <h3>tools</h3><p>Ableton Live · TouchDesigner · Max/MSP · DaVinci Resolve</p></div>` },
  research: { pages: NOTES, html: () => `<div class="list">${NOTES.map((n, i) => row(n.t, i, n.k)).join('')}</div>` },
  portfolio: { pages: WORKS, html: () => `<div class="list">${WORKS.map((w, i) => row(w.t, i, [w.k, w.y].filter(Boolean).join(' '))).join('')}</div>` },
  music: { pages: DEMOS.L, html: () => `<div class="list dm">${demoList()}<p class="k">elsewhere</p>${out('https://soundcloud.com/eccerobot', 'soundcloud')}${SOON}</div>` },
  links: { pages: SOCIAL, html: () => `<div class="list">${SOCIAL.map((s, i) => row(s.t, i, '→')).join('')}${out('https://soundcloud.com/eccerobot', 'soundcloud')}${out('https://www.youtube.com/@eccerobot-xyz', 'youtube')}${SOON}</div>` },
  commissions: { wide: 1, html: () => `<div class="com"><p>open for work, remote or in Napoli.</p>
    <h3>what i do</h3><dl>
    <dt>live visuals</dt><dd>realtime and audio-reactive, for concerts, dj sets and festivals. played live, or delivered as loops or a touchdesigner project.<br><a href="#portfolio/resonant-bends">→ resonant bends</a></dd>
    <dt>music videos</dt><dd>experimental videos and visualizers, built around your track.<br><a href="${IG}eccerobot/" target="_blank" rel="noopener">@eccerobot ↗</a></dd>
    <dt>sound design</dt><dd>for video, performances and installations.<br><a href="#music">→ music</a></dd>
    <dt>web design</dt><dd>for musicians, ensembles and artists, designed around your work.</dd></dl>
    <h3>how it works</h3><p>1. you tell me what you have in mind<br>2. i reply with a quote and a timeline<br>3. half of the payment upfront, then i start<br>4. i send a first sketch, we agree on the direction<br>5. i finish the work, you pay the other half</p>
    <h3>what to send me</h3><p>what it is, date or deadline, place, budget, references. the track, if there is one.</p>
    <h3>contact me</h3></div><div class="ct3"><a class="r" href="${MAIL}"><span>contact@eccerobot.xyz</span><i>→</i></a>${out(IG + 'eccerobot/', 'instagram dm, @eccerobot')}${out('https://it.fiverr.com/simoliguori', 'fiverr')}${out('https://www.malt.com/profile/simoneliguori', 'malt')}</div>` },
  guestbook: { wide: 1, html: GB.html, mount: el => GB.mount(el, () => SFX.play(st.mode, 'ui'), l => emit(l, 0), NOTE) }
};

/* ---------- stato del logo ---------- */
const CAM = [[.64, .72], [.56, .70], [0, 1.571]], BUILD = [2.8, 1.9, 2.0];
const st = { ord: [0, 0, 0, 0, 0, 0], mode: 2, base: [0, 1.5], cam: [0, 1.5], build: calm ? 1 : 0, wear: 0, kick: 0, drip: 0, surge: 0, over: 0, mosh: 0, gx: [0, 0, 0, 0], hue: 0, fault: [0, 0, 0, -.6], box: [18, 18, 600, 300], red: 0, dim: [0, 0, 0, 0], mid: 0, mv: 0, from: null, to: null, sIn: -1, headRect: null, headClip: 1e5, headForm: 0, yaw: 0, pitch: 0, seed: R() * 997 | 0, gk: [1, 1, 0, 0], gw: 0, gate: 0, go: 0, tg: 0, land: [0, 0], pk: [0, 0], pw: 0 };
let t0 = 0, dripped = false, slammed = false, melt = 0, slip = 0, slipT = 0, melting = 0, jolt = -1e9, joltK = 0;
/* lo scatto: spostamento, inclinazione, quanto si buca, fase dei buchi, tinta. otto pose tirate a sorte a ogni colpo */
const jolts = () => Array.from({ length: 8 }, (_, i) => [(R() - .5) * 26, (R() - .5) * .036, R() < .5 ? .24 + R() * .30 : 0, R(), R() < .34 ? (R() < .5 ? 1 : -1) : 0]); let JOLT = jolts();

const nav = $('nav'), band = $('#band'), keys = $('#keys');
nav.innerHTML = Object.keys(SEC).map(k => `<button data-k="${k}" aria-expanded="false" aria-label="${k}">${[...k].map(c => `<span aria-hidden="true">${c}</span>`).join('')}</button>`).join('');
const letters = $$('nav span');

/* finché le voci di un elenco non sono al loro posto, niente fascia bianca: né quella che segue il cursore né quella della voce aperta */
function settle(list, ms) { const t = performance.now() + ms; if (t <= (list._ok || 0)) return; list._ok = t; list.dataset.raw = 1; setTimeout(() => { if (list._ok === t) delete list.dataset.raw; }, ms); }

/* le voci escono dal logo: ogni versione le deposita a modo suo */
function dropMenu() {
  nav.classList.remove('wait'); keys.classList.add('in'); if (calm) return void setTimeout(() => { if (!open) follow(); });
  /* cadono dall'ascii sotto il logo: ne hanno la misura e la luce, un po' più accesa: isolati sul nero, alla stessa opacità non si vedono. si staccano sparse, più a destra di dove finiranno, scartano di lato a caselle intere e solo atterrando diventano la loro lettera.
     il menu si compone dall'alto in basso: le voci più basse scendono tenendosi a destra e rientrano solo alla fine, per non passare sopra quelle già posate */
  const [cw, ch] = GLX ? GLX.chr : [5, 8], B = letters.map(s => s.getBoundingClientRect()), F = final(), edge0 = Math.max(...B.map(b => b.right)), end = Math.min(innerWidth - 12, F[0] + F[2] * .92);
  const X = B.map(b => { const a = Math.max(b.left + 14, edge0 + 12), z = Math.max(a + 30, Math.min(end, b.left + 250)); return a + (z - a) * R(); }), Y = GLX ? GLX.fringe(X) : [], low = Math.max(40, ...Y.map(y => y[0]).filter(y => y < B[0].top)), CHR = '/|:=+*#%&$<>{}xX7ZNH@'; let last = 0;
  nav.style.setProperty('--cw', cw + 'px'); nav.style.setProperty('--ch', ch + 'px');
  letters.forEach((s, i) => {
    const b = B[i], row = [...nav.children].indexOf(s.parentNode), ok = Y[i] && Y[i][0] > 0 && Y[i][0] < b.top, lum = ok ? cl(Y[i][1] + .25, .8, 1) : .85, x0 = Math.floor(X[i] / cw) * cw - b.left, y0 = Math.floor((ok ? Y[i][0] : low) / ch) * ch - b.top, x1 = (b.width - cw) / 2, y1 = (b.height - ch) / 2, H = Math.max(40, y1 - y0);
    const d = row * 190 + R() * 150, hang = 180 + R() * 90, fall = 150 + 24 * Math.sqrt(H), T = hang + fall, n = Math.ceil(H / ch), bend = 1.2 + row * .45 + R() * 1.2, at = (x, y) => `translate(${x}px,${y}px)`, glyph = () => { s.dataset.g = CHR[R() * CHR.length | 0]; };
    const K = [{ transform: at(x0, y0), opacity: 0, offset: 0, easing: 'steps(3)' }, { transform: at(x0, y0), opacity: lum, offset: hang / T }]; let jit = 0;
    for (let k = 1; k <= n; k++) { const p = k / n; if (R() < .3) jit = (R() - .5) * 7 * (1 - p); const x = k < n ? x0 + Math.round(((x1 - x0) * Math.pow(p, bend)) / cw + jit) * cw : x1; K.push({ transform: at(x, k < n ? y0 + k * ch : y1), opacity: lum, offset: (hang + fall * Math.sqrt(p)) / T, textShadow: k < n ? `0 -${ch}px rgba(255,255,255,.5),0 -${ch * 2}px rgba(255,255,255,.22)` : 'none' }); }
    for (const k of K.slice(1)) k.easing = 'steps(1,end)';
    glyph(); s.classList.add('drop'); s.animate(K, { delay: d, duration: T, fill: 'both', pseudoElement: '::after' });
    const id = setInterval(glyph, 70); setTimeout(() => { clearInterval(id); s.classList.remove('drop'); s.getAnimations({ subtree: true }).forEach(a => a.effect.pseudoElement && a.cancel()); }, d + T); last = Math.max(last, d + T);
    if (i % 3 === 0) setTimeout(() => SFX.play(st.mode, 'tick'), d + T);
  });
  settle(nav, last + 60); setTimeout(() => { if (!open) follow(); }, last + 80);   /* chi arriva da un indirizzo preciso vede aprirsi quello che cercava appena il menu è a posto */
}

/* ---------- boot: il logo si costruisce al centro con la sua animazione, da solo. poi si scioglie in pixel che vanno a ricomporlo nell'angolo
   mentre il serpente affiora. nessuno zoom, nessun bianco */
const MOVE = 1.5; let intro = 0, introCue = 0; const cutAt = () => BUILD[st.mode] + .85, landAt = () => cutAt() + MOVE;
const mark = m => { root.dataset.logo = m; };
const centre = () => { const W = innerWidth, H = innerHeight, w = Math.min(W * (small() ? .86 : .56), H * 1.15), h = H * .6; return [(W - w) / 2, (H - h) / 2, w, h]; };
let ws = 0, soft = false;   /* da quando il logo comincia a consumarsi; soft = è atterrato dal boot, quindi niente botta */
function beginIntro(m) { play(m); intro = 1; introCue = 0; soft = true; ws = landAt(); }
function endIntro() { intro = 0; st.mid = st.mv = 0; st.sIn = -1; }
function introStep(t) {
  st.box = st.from = centre(); st.to = final(); st.mid = 1; st.sIn = st.mv = 0; const c = cutAt(); st.over *= 1 - sm((t - c + .4) / .35); if (t < c) return;
  if (!introCue) { introCue = 1; GLX.wipe(); SFX.play(0, 'move', MOVE); }
  const p = (t - c) / MOVE; st.over = st.kick = st.mosh = 0; st.gx = [0, 0, 0, 0]; st.hue = 0; st.mv = cl(p, .0001, 1); st.sIn = sm((p - .25) / .75); if (p > .5) { st.box = st.to; st.mid = 0; }
  if (p >= 1) { endIntro(); st.box = final(); }
}
const final = () => { const s = small(), m = st.mode, bw = s ? innerWidth - 32 : Math.min(innerWidth * .58, 900); return [s ? 18 : 30, s ? 20 : 22, bw + (180 - bw) * shrink, innerHeight * (m === 0 ? (s ? .22 : .29) : s ? .34 : m === 2 ? .42 : .62)]; };

function play(m) {
  if (intro) endIntro(); st.seed = R() * 997 | 0; soft = false; ws = BUILD[m] + .5; st.mode = m; st.base = CAM[m]; st.build = calm ? 1 : 0; st.wear = calm ? .25 : 0; st.kick = 0; st.drip = calm ? .7 : 0; st.surge = 0; st.over = 0; jolt = -1e9; t0 = clk(); dripped = slammed = false; GLX && GLX.wipe();
  mark(m);
  /* i sei beep della costruzione, in frazione di BUILD. ogni lettera (m, i, ·, r, à, i) prende il suo, in un ordine diverso a ogni avvio */
  { const T = [.4276, .538, .6024, .6576, .7496, .837]; do { for (let i = 5; i > 0; i--) { const j = R() * (i + 1) | 0; [T[i], T[j]] = [T[j], T[i]]; } } while (T.every((x, i) => !i || x > T[i - 1])); st.ord = T; }
  if (!calm) SFX.play(m, 'build', BUILD[m], st.ord); else dropMenu();
}
function burst(k = 1, snd = 'burst') { if (calm) return;
  /* lo sfondo riparte a ondeggiare da un punto diverso: passo e verso sui due assi, due fasi */
  const w = () => (.55 + R() * 1.0) * (R() < .5 ? -1 : 1); st.seed = R() * 997 | 0; st.gk = [w(), w(), R() * 6.28, R() * 6.28]; st.gw = k; JOLT = jolts();
  st.kick = Math.max(st.kick, k); jolt = clk(); joltK = k; if (st.mode === 1) { slip = (R() - .5) * 44 * k; slipT = clk() + 420 + R() * 900; } if (st.mode === 0) st.over = Math.max(st.over, k * .6); SFX.play(st.mode, snd, k); SFX.play(st.mode, 'jolt', k > .7 ? 8 : 4); }

/* ---------- uovo: solo per chi conosce il codice ---------- */
function toEgg() { close(); melting = clk(); burst(1); nav.classList.add('wait'); setTimeout(() => { location.href = local ? 'egg/' : 'https://eccerobot.xyz/egg/'; }, calm ? 0 : 1500); }
const KON = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let kon = 0;

/* ---------- colonne ---------- */
let open = null, work = null, c1 = null, c2 = null, faded = null;   /* faded: la colonna di about che si sta ritirando, con la testa ancora dentro */
const N = 34;
/* la colonna nasce dalla riga scelta: dal bordo della sua fascia una barra bianca, un po' guasta, si allunga in verticale. poi la colonna si apre da lì */
const BARMS = 210;
function bar(row, el, back) {
  const r = row.getBoundingClientRect(), e = el.getBoundingClientRect(), b = document.createElement('div'), H = innerHeight, F = 15, S = 22, P = 14, W = 7, K = [], T = back ? SHUT + LAG : BARMS + 70, fl = el._fl, X = x => fl ? 40 - x : x; b.className = 'bar'; b.style.left = (fl ? e.right - 40 + P : e.left - P) + 'px';
  for (let f = 0; f <= F; f++) { const q = f / F, u = back ? 1 - Math.max(0, (q - .55) / .45) ** 2 : 1 - (1 - q) ** 2, a = r.top * (1 - u), z = r.bottom + (H - r.bottom) * u, A = [], B = [];
    for (let i = 0; i < S; i++) { const y0 = a + (z - a) * i / S, y1 = a + (z - a) * (i + 1) / S, j = R() < .26 ? Math.round((R() - .4) * 18) : 0, l = P + Math.max(-P, j), w = l + (R() < .12 ? 2 : W); A.push(`${X(w)}px ${y0}px`, `${X(w)}px ${y1}px`); B.unshift(`${X(l)}px ${y1}px`, `${X(l)}px ${y0}px`); }
    K.push({ clipPath: `polygon(${[...A, ...B].join(',')})`, easing: 'steps(1,end)' }); }
  document.body.append(b); b.animate(K, { duration: T, fill: 'both' }).finished.then(() => b.remove(), () => b.remove());
  /* sul telefono tutto è specchiato: il menu è largo quanto lo schermo, il suo bordo è quello destro, e la colonna rientra da lì */
  /* in chiusura la stessa barra parte dal lato opposto e torna indietro sul bordo che si ritira, fino a rientrare nella riga */
  if (back) b.animate([{ transform: `translateX(${(fl ? -1 : 1) * (e.width - W)}px)` }, { transform: 'none' }], { duration: SHUT, fill: 'both' });
}
function reveal(el, back, row) { // ogni logo apre le colonne con la sua logica
  if (calm) return Promise.resolve();
  const m = st.mode, o = { duration: back ? SHUT : m === 2 ? 760 : 420, fill: 'both', direction: back ? 'reverse' : 'normal' }; let k;
  if (m === 0) { k = [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }]; o.easing = back ? 'linear' : 'cubic-bezier(.25,.6,.35,1)'; if (row) { bar(row, el); el._at = performance.now(); o.delay = BARMS; o.duration = 340; } }
  if (m === 1) { k = [{ clipPath: 'polygon(0 0,0 0,0 46%,0 54%,100% 46%,100% 46%,100% 100%,100% 100%)' }, { clipPath: 'polygon(0 0,88% 0,74% 46%,0 54%,0 54%,100% 46%,100% 100%,16% 100%)', offset: .7 }, { clipPath: 'polygon(0 0,100% 0,100% 46%,0 54%,0 54%,100% 46%,100% 100%,0 100%)' }]; o.easing = 'cubic-bezier(.7,0,.2,1)'; }
  if (el._fl && m < 2) k.forEach(f => { f.clipPath = f.clipPath.replace('inset(0 100% 0 0)', 'inset(0 0 0 100%)').replace(/polygon\((.*)\)/, (_, q) => 'polygon(' + q.split(',').map(v => { const [x, y] = v.trim().split(' '); return `${100 - parseFloat(x)}% ${y}`; }).join(',') + ')'); });   /* sul telefono si apre da destra e si ritira verso destra */
  if (m === 2) {
    const h = Array.from({ length: N }, () => R()), P = f => 'polygon(0% 0%,' + h.map((v, i) => `${i / N * 100}% ${f(v)}%,${(i + 1) / N * 100}% ${f(v)}%`).join(',') + ',100% 0%)';
    k = [{ clipPath: P(() => 0) }, { clipPath: P(v => 8 + v * v * 78), offset: .45 }, { clipPath: P(() => 100) }]; o.easing = 'cubic-bezier(.4,0,.6,1)';
  }
  const an = el.animate(k, o); return an.finished.then(() => { if (!back) an.cancel(); }).catch(() => {});
}
const GL = '▓▒░█#/\\|:·=+%';
function scramble(el) { // solo testi brevi, restano leggibili a fine corsa
  const n = [...el.childNodes].find(c => c.nodeType === 3 && c.data.trim()); if (!n || calm) return; const s = n.data; let i = 0; el.setAttribute('aria-label', s);
  const id = setInterval(() => { i += Math.max(1, s.length / 12); n.data = s.slice(0, i) + [...s.slice(i, i + 6)].map(c => c === ' ' ? ' ' : GL[R() * GL.length | 0]).join(''); if (i >= s.length) { n.data = s; el.removeAttribute('aria-label'); clearInterval(id); } }, 32);
}
/* ogni testo del sito nasce allo stesso modo: riga per riga dall'alto, ogni riga a blocchetti da sinistra, col suo granello di suono.
   un paragrafo non è un blocco solo: si scopre una riga alla volta, con una sagoma a scala */
const TEXT = 'p,li,dt,dd,h1,h2,h3,figcaption'; let busy = 0;
const ROWMS = 300, pace = n => Math.min(95, Math.max(26, 900 / n));
/* la sagoma a scala di m righe alte lh. inv: il contrario, quello che resta da coprire */
function stairs(m, lh, step, inv) {
  const T = (m - 1) * step + ROWMS, F = Math.ceil(T / 37.5), K = [], e = inv ? '100%' : '0';
  for (let f = 0; f <= F; f++) { const P = [e + ' 0']; for (let j = 0; j < m; j++) { const x = cl(Math.floor((f / F * T - j * step) / ROWMS * 8 + .001) / 8, 0, 1) * 100; P.push(`${x}% ${j * lh}px`, `${x}% ${j === m - 1 ? '100%' : (j + 1) * lh + 'px'}`); } P.push(e + ' 100%'); K.push({ clipPath: `polygon(${P.join(',')})`, easing: 'steps(1,end)' }); }
  return K;
}
function emit(el, wait = 160, only) {
  if (calm) return;
  const all = (only || $$('.r,.ph,.cv,.ct,.card,' + TEXT, el)).filter(e => e.offsetParent && !e.closest('.r *')), now = performance.now(), from = Math.max(wait, busy - now), L = [];
  for (const e of all) { if (e.querySelector('.r,.ph,.cv,' + TEXT)) continue; const b = e.getBoundingClientRect(); if (b.height < 1 || b.top >= innerHeight || b.bottom <= 0) continue;
    const lh = e.matches(TEXT) && !e.querySelector('input,textarea') ? parseFloat(getComputedStyle(e).lineHeight) || b.height : b.height; L.push([e, Math.max(1, Math.min(Math.round(b.height / lh), Math.ceil((innerHeight - b.top) / lh))), lh]); if (L.length >= 60) break; }
  const n = L.reduce((s, l) => s + l[1], 0), step = pace(n), D = ROWMS, E = []; let i = 0;
  for (const [e, m, lh] of L) {
    const d = from + i * step;
    for (let j = 0; j < m; j++, i++) E.push(e);
    if (m === 1) e.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: D, delay: d, fill: 'backwards', easing: 'steps(8)' });
    else e.animate(stairs(m, lh, step), { duration: (m - 1) * step + D, delay: d, fill: 'backwards' });
    if (e.matches('.r')) { setTimeout(() => scramble($('span', e)), d); settle(e.closest('.col'), d + 450); }
  }
  /* i granelli sono al massimo 34, sparsi su tutta la comparsa: nelle pagine lunghe l'ultimo cade quando l'ultima riga ha finito di scoprirsi */
  const G = Math.min(n, 34), span = (n - 1) * step + D * Math.min(1, n / 34);
  for (let q = 0; q < G; q++) { const u = q / Math.max(1, G - 1), e = E[Math.round(u * (n - 1))]; setTimeout(() => { if (e.isConnected && !e.closest('[inert]')) SFX.play(0, 'row', u, q, q === G - 1); }, from + u * span); }
  busy = now + from + n * step;
}
/* guestbook. un messaggio appena pubblicato: gli altri scendono a fargli posto, lui si apre come una colonna e poi il testo si scopre riga per riga */
const tall = (a, h0, h1, ms = 340) => { const P = h => h ? {} : { paddingTop: 0, paddingBottom: 0, borderTopWidth: 0 }; a.style.overflow = 'hidden'; return a.animate([{ height: h0 + 'px', ...P(h0) }, { height: h1 + 'px', ...P(h1) }], { duration: ms, easing: 'cubic-bezier(.25,.6,.35,1)', fill: h1 ? 'none' : 'forwards' }).finished.catch(() => {}).then(() => { a.style.overflow = ''; }); };
const NOTE = {
  born(a) { if (calm) return; a._fl = small(); busy = 0; tall(a, 0, a.offsetHeight); reveal(a); emit(a, 200); },
  /* cancellato: si richiude come una colonna, poi gli altri risalgono */
  async gone(a) { a.inert = true; if (!calm) { a._fl = small(); await reveal(a, true); await tall(a, a.offsetHeight, 0, 260); } a.remove(); },
  /* modificato: il testo nuovo si scrive sopra il vecchio, che sparisce dietro allo stesso bordo. h0: quanto era alto il messaggio prima del cambio */
  over(a, t, was, h0) {
    if (calm) return; const o = t.cloneNode(); o.textContent = was; o.setAttribute('aria-hidden', 'true'); a.style.position = 'relative'; a.append(o); o.style.cssText = `position:absolute;left:0;right:0;top:${t.offsetTop}px`;
    const h1 = a.offsetHeight; t.style.minHeight = o.offsetHeight + 'px';   /* se il nuovo è più corto, i tasti aspettano che il vecchio sia coperto e poi risalgono */
    const lh = parseFloat(getComputedStyle(t).lineHeight), rows = e => Math.max(1, Math.round(e.offsetHeight / lh)), step = pace(rows(t)), m = rows(o), h = a.offsetHeight; tall(a, h0, h); busy = 0; emit(t, 0, [t]);
    o.animate(stairs(m, lh, step, true), { duration: (m - 1) * step + ROWMS, fill: 'both' }).finished.catch(() => {}).then(() => { o.remove(); t.style.minHeight = ''; if (h > h1 && a.isConnected && !a.inert && !t.firstElementChild) tall(a, h, h1, 200); });
  }
};
/* indirizzi: #portfolio, #portfolio/resonant-bends. ogni sezione e ogni lavoro ha il suo, e il tasto indietro del browser torna sui propri passi */
const slug = p => p.s || p.t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || String(p.n);
let due = 0, swap = false; const TITLE = document.title;
function stamp() { clearTimeout(due); due = setTimeout(() => {
  const p = work === null ? null : SEC[open].pages[work], to = open ? '#' + open + (p ? '/' + slug(p) : '') : '', at = decodeURIComponent(location.hash), same = p && at.startsWith(`#${open}/`); document.title = open ? `${p ? p.t : open} · ${TITLE}` : TITLE;
  if (at !== to) history[swap || same ? 'replaceState' : 'pushState'](null, '', to || location.pathname + location.search); swap = false; }); }   /* da un lavoro all'altro della stessa sezione non si accumulano passi */
function follow() {
  if (st.hold || intro || melting || CRK.ph || nav.classList.contains('wait')) return; let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {} const [k, w] = h.replace(/^demos(?=\/|$)/, 'music').split('/'); swap = true;   /* i vecchi indirizzi #demos valgono ancora */
  $('#film button')?.click(); if (!$('#view').hidden) VIEW.close();
  if (!Object.hasOwn(SEC, k)) { if (open) close(); return stamp(); } if (open !== k) openSec(k); const i = w ? (SEC[k].pages || []).findIndex(p => slug(p) === w) : -1; if (i < 0) { if (c2) closeWork(); } else if (work !== i) openWork(i); stamp();
}
addEventListener('popstate', follow);
const kill = (el, row) => { if (!el) return; { const b = el.getBoundingClientRect(); if (!calm) GONE.push({ i: el.matches('.c2') ? 1 : 0, l: b.left, w: b.width, u: open01(el), t: performance.now(), fl: el._fl }); if (!calm && row && open01(el) === 1) bar(row, el, true); } el.inert = true; if ($('.head', el)) faded = el; reveal(el, true).then(() => { el.remove(); relay(); if (faded === el) faded = null; }); };
function closeWork() { if (c1) { hold(c1); if (c2) back(c1); } stamp(); if (c2) root.dataset.open = 1; setTimeout(nowPlaying); setTimeout(hint); kill(c2, c1 && $(`.r[data-w="${work}"]`, c1)); c2 = work = null; if (c1) $$('.r[data-w]', c1).forEach(b => b.setAttribute('aria-expanded', false)); }
function close() { hold(nav); if (c1) back(nav); closeWork(); setTimeout(hint); kill(c1, $(`nav [data-k=${open}]`)); c1 = open = null; delete root.dataset.open; $$('nav button').forEach(b => b.setAttribute('aria-expanded', false)); }
/* sul telefono quello che si lascia resta sotto, con la sua voce accesa, finché la colonna nuova non ha coperto lo schermo.
   col logo della barra la colonna entra da destra e quello che c'era sotto si accorcia insieme a lei, spinto fuori dal suo bordo */
function under(el, c) {
  if (!small()) return; hold(el); el.classList.add('keep'); el._tk = c;
  if (!calm && st.mode === 0 && c._at) el._push = el.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], { duration: 340, delay: BARMS, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'both' });
  c._rv.then(() => { if (el._tk === c) hold(el); });
}
/* tornando indietro il contrario: la colonna si ritira verso destra e quello che c'era sotto ricompare dietro al suo bordo */
function back(el) { if (small() && !calm && st.mode === 0) el._back = el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: SHUT, easing: 'linear' }); }
function hold(el) { el._tk = null; el.classList.remove('keep'); el._push?.cancel(); el._back?.cancel(); el._push = el._back = null; }
function mk(cls, html, row) { const d = document.createElement('section'); d.className = 'col ' + cls; d.innerHTML = html; d._fl = small(); document.body.insertBefore(d, band); busy = 0; relay(); d._rv = reveal(d, false, row); emit(d, 120 + BARMS); return d; }
/* uscire si sente: solo quando è chi guarda a tornare indietro, non quando si passa da una voce all'altra */
const leave = n => { n === 2 ? closeWork() : close(); SFX.play(st.mode, 'back'); };
function openSec(k) {
  if (open === k) return leave(1); close(); open = k; $(`nav [data-k=${k}]`).setAttribute('aria-expanded', true);
  c1 = mk('c1' + (SEC[k].wide ? ' wide' : ''), `<button class="back">← home</button>` + SEC[k].html(), $(`nav [data-k=${k}]`)); c1.setAttribute('aria-label', k); under(nav, c1); $('.back', c1).onclick = () => leave(1); root.dataset.open = 1; stamp(); SFX.play(st.mode, 'ui');
  $$('.r[data-w]', c1).forEach(b => b.onclick = () => openWork(+b.dataset.w)); hint();
  SEC[k].mount?.(c1);
  if (k === 'about') { loadHead(); const h = $('.head', c1); const at = e => { const b = h.getBoundingClientRect(), p = e.touches[0]; face = [cl((p.clientX - b.left) / b.width * 2 - 1, -1, 1), cl((p.clientY - b.top) / b.height * 2 - 1, -1, 1)]; };
    for (const n of ['touchstart', 'touchmove']) h.addEventListener(n, at, { passive: true }); for (const n of ['touchend', 'touchcancel']) h.addEventListener(n, () => { face = [0, 0]; }); }
}
function openWork(i) {
  if (work === i) return leave(2); const fresh = !c2; closeWork(); work = i; $(`.r[data-w="${i}"]`, c1).setAttribute('aria-expanded', true); const P = SEC[open].pages, w = P[i], n = P.length, pv = (i + n - 1) % n, nx = (i + 1) % n, num = open === 'music' ? `${String(w.n).padStart(2, '0')}/${n}, ${w.y === '22-24' ? '2022-24' : w.y}` : open !== 'research' ? `${String(i + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}` : '';
  c2 = mk('c2 ' + open, `<button class="back">← ${open}</button><h2 class="ti"><span>${w.t}</span><i>${open === 'portfolio' ? '' : num}</i></h2>` + (w.html ? w.html() : DEMOS.html(i)) + (w.html && num ? `<div class="pn">${n > 2 ? `<button data-go="${pv}">← ${P[pv].t}</button>` : '<i></i>'}<button data-go="${nx}">${P[nx].t} →</button></div>` : ''), $(`.r[data-w="${i}"]`, c1));
  if (fresh) under(c1, c2); c2.setAttribute('aria-label', w.t); $('.back', c2).onclick = () => leave(2); root.dataset.open = 2; stamp(); SFX.play(st.mode, 'ui'); hint();
  c2.onclick = e => {
    const b = e.target.closest('button,a[href^="#"]'); if (!b) return;
    if (b.dataset.go) { e.preventDefault(); openWork(+b.dataset.go); $(`.r[data-w="${work}"]`, c1)?.focus({ preventScroll: true }); }
    else if (b.dataset.lang) { paper(b.dataset.lang); SFX.play(st.mode, 'ui'); }
    else if (b.matches('a')) { e.preventDefault(); const q = c2.querySelector('#' + CSS.escape(b.getAttribute('href').slice(1))); q && q.scrollIntoView({ block: 'center' }); }
    else if (b.dataset.src) { const L = $$('.ph', c2); view(L.map(x => ({ lo: 'paper/' + x.dataset.src, alt: $('img', x).alt, cap: $('img', x).alt })), L.indexOf(b), 'jumping is not a crime', b); }
    else if (b.dataset.yt) playFilm(b);
    else if (b.dataset.g) view(SHOTS[b.dataset.g].map(([f, hi, pw, ph, mb], j) => ({ lo: IMG + f, hi: hi && 'hi/' + hi, w: pw, h: ph, mb, alt: `${w.t}, photo ${j + 1}` })), +b.dataset.i, w.t, b);
  };
  if (open === 'music') { DEMOS.mount(c2, i); if (DEMOS.state === 'play' && DEMOS.cur !== i) DEMOS.play(i); } nowPlaying();
  if (open === 'research') paper(store.lang === 'it' && !$('.stm', c2) ? 'it' : 'en');   /* lo statement è solo in inglese */
}
/* se un brano suona e si va altrove, in basso a destra resta la spunta: riporta alla pagina della demo, apre soundcloud, mette in pausa, si chiude */
const np = document.createElement('aside'); np.id = 'np'; np.hidden = true; np.setAttribute('aria-label', 'currently playing'); let npOff = false;
np.innerHTML = '<s></s><button data-np="go" class="cvn" tabindex="-1" aria-hidden="true"><img alt="" width="52" height="52"></button><div><p><i></i><small></small><button data-np="x" aria-label="stop and close">×</button></p><b></b><p class="nb"><button data-np="go">back to demo</button><a target="_blank" rel="noopener">soundcloud ↗</a><button data-np="pp">pause</button></p></div>'; document.body.append(np);
function npTime() { if (np.hidden) return; const D = DEMOS, t = D.L[D.cur], m = D.now(); $('small', np).textContent = `${D.mm(m)} / ${D.mm(t.ms)}`; np.style.setProperty('--p', (m / t.ms).toFixed(4)); }
setInterval(npTime, 500);
function nowPlaying() {
  const D = DEMOS, run = D.state === 'play' || D.state === 'load'; if (run) npOff = false; const on = D.cur >= 0 && D.state !== 'idle' && !npOff && !(open === 'music' && work === D.cur), was = np.hidden; np.hidden = !on; np.classList.toggle('tap', D.state === 'tap'); root.classList.toggle('playing', on); if (!on) return;
  const t = D.L[D.cur], put = (q, v) => { const e = $(q, np); if (e.textContent !== v) e.textContent = v; }; put('b', t.t); put('i', { play: 'currently playing', load: 'loading', pause: 'paused', tap: 'press play below', lost: 'no answer' }[D.state] || ''); put('[data-np=pp]', run ? 'pause' : D.state === 'lost' ? 'retry' : 'play'); np.classList.toggle('run', D.state === 'play');
  const im = $('img', np), u = `covers/${t.f}-s.webp`; if (im.getAttribute('src') !== u) im.src = u; $('a', np).href = t.u; npTime(); if (was && !calm) np.animate([{ transform: 'translateX(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'steps(7)' });
}
np.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.np; if (k !== 'go') setTimeout(() => SFX.play(st.mode, k === 'x' ? 'back' : 'ui'), 20); if (k === 'pp') return DEMOS.toggle(DEMOS.cur); if (k === 'x') { if (DEMOS.state !== 'pause') DEMOS.pause(); npOff = true; return nowPlaying(); } if (open !== 'music') openSec('music'); if (work !== DEMOS.cur) openWork(DEMOS.cur); $(`.r[data-w="${work}"]`, c1)?.scrollIntoView({ block: 'nearest' }); };
/* finito un brano parte il successivo: se si sta guardando quello vecchio, la pagina lo segue */
let heard = -1; DEMOS.subs.add(() => { if (heard !== DEMOS.cur) { const was = heard; heard = DEMOS.cur; if (open === 'music' && work === was && was !== -1) return openWork(heard); } nowPlaying(); });
function playFilm(from) {
  if (DEMOS.state === 'play' || DEMOS.state === 'load') DEMOS.pause(); const { yt, l, t } = from.dataset, d = document.createElement('div'), q = l ? '&list=' + l : ''; d.id = 'film'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', t);
  d.innerHTML = `<div><iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1${q}" title="${t}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p><button>← back</button><span>${t}</span><a href="https://www.youtube.com/watch?v=${yt}${q}" target="_blank" rel="noopener">youtube ↗</a></p></div>`;
  const shut = () => { removeEventListener('keydown', key, true); d.remove(); SFX.play(st.mode, 'back'); from.isConnected && from.focus({ preventScroll: true }); };
  const key = e => { if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); shut(); } e.stopImmediatePropagation(); };   /* finché il video è aperto la tastiera non muove il sito sotto */
  d.onclick = e => { if (e.target === d || e.target.closest('button')) shut(); }; addEventListener('keydown', key, true); document.body.append(d); $('button', d).focus({ preventScroll: true }); reveal(d); SFX.play(st.mode, 'ui');
}
const view = (l, i, title, from) => VIEW.open(l, i, { title, sfx: (n, ...x) => SFX.play(0, n, ...x) });
/* il paper intero, testo identico all'originale: si carica solo quando lo si apre */
function paper(l) {
  if (!$('.stm', c2)) { store.lang = l; save(); } $$('[data-lang]', c2).forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l)); const el = $('.paper,.stm', c2), stm = el.matches('.stm'), put = () => { if (el.isConnected) { el.lang = l; el.innerHTML = stm ? BIO[l].replaceAll('@@', IMG) : PAPER[l]; emit(el, 0); } };
  if (stm || typeof PAPER !== 'undefined') return put(); el.textContent = 'loading'; const s = document.createElement('script'); s.src = 'js/paper.js?v=5'; s.onload = put; s.onerror = () => { s.remove(); el.innerHTML = `<p>The thesis didn't load. ${a('https://eccerobot.xyz/assets/docs/jumping-is-not-a-crime' + (l === 'en' ? '-en' : '') + '.html', 'Read it here')}</p>`; }; document.head.append(s);
}
/* la testa si carica una volta sola */
const HEAD = [2.2, 2.78, .50, 128, .007];   /* riquadro e grana */
let asked = false;
function loadHead() {
  if (!GLX || GLX.head) return; $('.head', c1).classList.add('wait'); if (asked) return; asked = true; const end = () => $('.head.wait')?.classList.remove('wait');
  scanHead((p, a) => { GLX.setHead(p, a, HEAD); self.TESTA = null; st.headForm = 0; end(); }, () => { asked = false; end(); });
}
nav.onclick = e => { const b = e.target.closest('button'); if (b) openSec(b.dataset.k); };
let face = [0, 0], mx = 0, my = 0;   /* il volto non si trascina: segue appena il cursore su tutto lo schermo, o il dito che scorre sul volto, con la stessa corsa */
addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (e.pointerType !== 'touch') face = [mx, my]; });
/* click nel vuoto, ovunque sullo sfondo: l'unico modo di farlo glitchare */
for (const v of ['#hit', '#gl']) $(v).onclick = e => { if (intro || melting || CRK.ph) return; burst(1); if (!calm) { st.pk = [e.clientX, e.clientY]; st.pw = .85 + R() * .4; } melt = clk() + 1900; st.surge = 1; setTimeout(() => SFX.play(st.mode, 'drip'), 620); };

/* fascia: la stessa sotto il mouse e sotto le freccette. va fino in fondo allo schermo se a destra è libero, altrimenti si ferma dove comincia la colonna aperta: da lì continuano le voci di quella */
const lay = r => { const b = r.getBoundingClientRect(); band.style.left = b.left + 'px'; band.style.top = b.top + 'px'; band.style.height = b.height + 'px';
  const n = small() ? null : $(r.closest('nav') ? '.c1' : '.c2'); band.style.right = n ? innerWidth - n.getBoundingClientRect().left + 'px' : '';
  band.style.visibility = n && r.getAttribute('aria-expanded') === 'true' ? 'hidden' : ''; };   /* la voce aperta è già accesa: due inversioni si annullerebbero */
const relay = () => { if (band._r && band._r.isConnected) lay(band._r); };   /* una colonna si è aperta o ha finito di chiudersi */
function mark2(r, mute) {
  const w = r && r.closest('nav,.col')?._ok - performance.now(); if (w > 0 && band._w === r) return; clearTimeout(band._t); band._w = null;
  if (w > 0) { band.classList.remove('on'); band._r = null; band._w = r; band._t = setTimeout(() => { band._w = null; if (r.isConnected && !r.closest('[inert]')) mark2(r, mute); }, w + 10); return; }   /* aspetta che le lettere siano arrivate */
  if (!r) { band.classList.remove('on'); band._r = null; return; } if (band._r === r && band.classList.contains('on')) return lay(r); band._r = r; band.style.transition = 'none'; band.classList.remove('on'); lay(r); void band.offsetWidth; band.style.transition = ''; band.classList.add('on'); if (!mute) SFX.play(st.mode, 'tick'); }
const BAR = 'nav button,.r:not(.soon)'; let over = null;
if (matchMedia('(hover:hover)').matches) addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const r = e.target.closest(BAR); mark2(r); const o = r ? null : e.target.closest('button:not(#enter),a,.wv'); if (o && o !== over) SFX.play(st.mode, 'tick'); over = o; });
addEventListener('focusin', e => { const f = e.target; if (f.matches(BAR) && f.matches(':focus-visible')) mark2(f, 1); else if (!f.matches(BAR)) mark2(null); });
addEventListener('pointerdown', e => { const r = band._r || band._w; if (r && !r.contains(e.target)) mark2(null); }, true);
addEventListener('scroll', () => { if (band._r) band._r.isConnected ? lay(band._r) : mark2(null); }, { capture: true, passive: true });
addEventListener('click', e => { const l = e.target.closest?.('a[target=_blank]'), p = e.target.closest?.('.pp,.vz'); if (l) SFX.play(st.mode, 'ui'); if (p) setTimeout(() => SFX.play(st.mode, 'ui'), 20); }, true);

/* tastiera: su e giù dentro la colonna, invio o destra apre, backspace o sinistra torna. le stesse istruzioni stanno scritte a sinistra */
const BK = ['backspace', 'back'], OP = [['↑↓', 'move'], ['↵', 'open'], BK], HINT = { 0: OP, 1: OP, 2: OP, 3: [['←→', 'photo'], ['↵', 'view'], BK] };
const level = () => c2 ? (document.activeElement?.matches?.('.sheet .ph') ? 3 : 2) : c1 ? 1 : 0;
/* frecce disegnate a pixel interi: la stessa punta da cinque per tutte, invio e indietro larghi uguali, centrati sotto la coppia su e giù */
const PX = (() => { const svg = (w, h, P) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges"><path d="${P.map(([x, y, a, b]) => `M${x} ${y}h${a}v${b}h${-a}z`).join('')}"/></svg>`;
  return { '↑': svg(5, 11, [[2, 0, 1, 11], [1, 1, 3, 1], [0, 2, 1, 1], [4, 2, 1, 1]]), '↓': svg(5, 11, [[2, 0, 1, 11], [1, 9, 3, 1], [0, 8, 1, 1], [4, 8, 1, 1]]), '←': svg(9, 5, [[0, 2, 9, 1], [1, 1, 1, 3], [2, 0, 1, 1], [2, 4, 1, 1]]), '→': svg(9, 5, [[0, 2, 9, 1], [7, 1, 1, 3], [6, 0, 1, 1], [6, 4, 1, 1]]),
    backspace: svg(17, 5, [[0, 2, 17, 1], [1, 1, 1, 3], [2, 0, 1, 1], [2, 4, 1, 1]]), '↵': svg(17, 9, [[0, 6, 17, 1], [16, 0, 1, 6], [1, 5, 1, 3], [2, 4, 1, 1], [2, 8, 1, 1]]) }; })();
let lv = -1; function hint() { const l = level(); if (l === lv) return; lv = l; keys.innerHTML = HINT[l].map(([k, t]) => `<span><b>${(k === 'backspace' ? [k] : [...k]).map(c => `<kbd data-k="${c}">${PX[c] || c}</kbd>`).join('')}</b><i>${t}</i></span>`).join(''); }
hint(); addEventListener('focusin', hint);
/* se la finestra ha un'altezza con la virgola le icone cadrebbero a metà tra due righe di pixel: si riportano sulla griglia */
const snap = () => { keys.style.translate = ''; const d = devicePixelRatio, y = keys.getBoundingClientRect().top * d; keys.style.translate = `0 ${(Math.round(y) - y) / d}px`; }; snap(); addEventListener('resize', snap);
const lit = k => { const b = $(`kbd[data-k="${k}"]`, keys); if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 140); } };
const stops = el => el === nav ? $$('button', nav) : $$('button:not(.back),a,input:not(.hp),textarea', el).filter(x => x.offsetParent);
const focus = (x, p, mute) => { if (!x) return; x.focus({ preventScroll: !!p }); if (!p) x.scrollIntoView({ block: 'nearest' }); if (x.matches(BAR)) mark2(x, 1); if (!mute) SFX.play(st.mode, 'tick'); };
const f0 = e => e.target.matches?.('input,textarea') && e.key !== 'Escape';   /* mentre si scrive i tasti sono di chi scrive: solo esc esce */
addEventListener('keydown', e => {
  kon = e.key === KON[kon] ? kon + 1 : e.key === KON[0] ? (kon === 2 ? 2 : 1) : 0; if (kon === KON.length) return toEgg();
  if (f0(e)) return; if (st.hold || intro || e.metaKey || e.ctrlKey || e.altKey) return;
  const k0 = e.key, f = document.activeElement, k = k0 === 'Enter' && f.matches?.('nav button,.r[data-w]') ? 'ArrowRight' : k0,   /* invio apre e ci entra, come la freccia destra */
    box = c2 && c2.contains(f) ? c2 : c1 && c1.contains(f) ? c1 : nav.contains(f) ? nav : null;
  if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); lit('backspace'); if (c2) { const r = $(`.r[data-w="${work}"]`, c1); leave(2); focus(r, 0, 1); } else if (c1) { const b = $(`nav [data-k=${open}]`); leave(1); focus(b, 0, 1); } return; }
  if (k === ' ' && open === 'music' && c2) { e.preventDefault(); return DEMOS.toggle(work); }
  const enter = k0 === 'Enter' && k === 'ArrowRight'; const dir = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[k]; if (!dir) { if (k === 'Enter') lit('↵'); return; }
  e.preventDefault(); const at = box || c2 || c1 || nav, L = stops(at), i = L.indexOf(f); lit(enter ? '↵' : $(`kbd[data-k="${dir}"]`, keys) ? dir : dir === '←' ? 'backspace' : '↵');
  if (k === 'ArrowDown' || k === 'ArrowUp') return focus(i < 0 ? (k === 'ArrowDown' || at === nav ? L[0] : L[L.length - 1]) : L[(i + (k === 'ArrowDown' ? 1 : -1) + L.length) % L.length]);
  const ph = f.matches?.('.ph') && box === c2;
  if (k === 'ArrowRight') {
    if (ph) return focus(L[i + 1]?.matches('.ph') ? L[i + 1] : null);
    if (at === nav) { if (i < 0) return focus(L[0]); if (f.dataset.k !== open) f.click(); return focus(stops(c1).find(x => x.matches('.r')) || stops(c1)[0]); }
    if (at === c1) { if (i < 0) return focus(L.find(x => x.matches('.r'))); if (f.dataset.w === undefined) return; if (+f.dataset.w !== work) f.click(); return focus(stops(c2)[0], 1); }
  } else {
    if (ph && L[i - 1]?.matches('.ph')) return focus(L[i - 1]);
    if (at === c2) { const r = $(`.r[data-w="${work}"]`, c1); leave(2); return focus(r, 0, 1); }
    if (at === c1) { const b = $(`nav [data-k=${open}]`); leave(1); return focus(b, 0, 1); }
  }
});

/* suono sempre acceso: il browser lo lascia partire solo dopo il primo gesto */
for (const ev of ['pointerup', 'click', 'keydown']) addEventListener(ev, () => SFX.unlock(), { capture: true });

/* ---------- il vetro ----------
   in home ogni scorrimento verso il basso è un colpo sul bordo dello schermo: una scarica, e la crepa sale. le crepe restano. al decimo il vetro cede e si cade dal messaggio segreto.
   su, esc o la scritta in alto riportano indietro: le schegge risalgono e si richiudono */
const CRK = { n: 0, v: 0, j: 0, last: 0, ev: 0, abs: 0, seed: R() * 250 | 0, ph: '', t: 0, off: 0, sp: 0, lum: 0, up: 0, heat: 0, mend: 0 }; let drops = [];
const still = () => !st.hold && !intro && !melting && $('#view').hidden && !$('#film') && GLX && !CRK.ph && !nav.classList.contains('wait') && !gate.isConnected;
/* coi menu aperti prima scorre la colonna sotto il dito: quando sotto non c'è più niente, i colpi vanno al vetro */
const room = x => { for (; x && x !== document.body && x.nodeType === 1; x = x.parentElement) if (x.scrollHeight - x.clientHeight - x.scrollTop > 2 && /auto|scroll/.test(getComputedStyle(x).overflowY)) return true; return false; };
function crack() {
  if (!still() || clk() - CRK.last < 260) return; CRK.last = clk(); CRK.mend = 0; if (CRK.n >= 9 || CRK.seen) return shatter();   /* chi ha già finito il messaggio scende con un gesto solo */ CRK.n++; CRK.j = 1; st.gw = Math.max(st.gw, .05 * CRK.n); st.gk = [R() + .5, R() + .5, R() * 6.28, R() * 6.28]; SFX.play(0, 'crack', CRK.n); if (CRK.n === 5) VOID.load(local ? 'assets/' : 'https://eccerobot.xyz/assets/');
  /* le voci del menu sentono il colpo quando la crepa arriva alla loro altezza */
  if (!calm) letters.forEach(s => { const b = s.getBoundingClientRect(), k = CRK.n / 10 - (1 - b.top / innerHeight) * .95; if (k < 0) return; const x = (R() - .5) * 18, y = (R() - .3) * 10; s.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${-x * .5}px,0)`, opacity: .3 }, { transform: `translate(${x * .3}px,${y * .4}px)`, opacity: 1 }, { transform: 'none' }], { duration: 260 + R() * 420, easing: 'steps(2)' }); });
}
function shatter() {
  CRK.n = 10; CRK.v = Math.max(CRK.v, 9); CRK.j = 1; CRK.ph = 'fall'; CRK.t = clk(); CRK.off = 0; CRK.up = 0; if (DEMOS.state === 'play' || DEMOS.state === 'load') DEMOS.pause(); if (open) { document.activeElement?.blur(); close(); } root.classList.add('fell'); mark2(null); SFX.play(0, 'shatter'); if (!CRK.seen) SFX.droneOn(5); nav.inert = true;
  drops = calm ? [] : letters.map(s => s.animate([{ transform: 'none' }, { transform: `translate(${(R() - .5) * 80}px,${innerHeight * 1.1}px) rotate(${(R() - .5) * 160}deg)` }], { duration: 620 + R() * 380, delay: R() * 260, easing: 'cubic-bezier(.6,0,1,.6)', fill: 'both' }));
}
/* su, un piano alla volta: controller, messaggio, sito */
function rise() { if (CRK.ph !== 'pad') return climb(); if (VOID.busy) return; CRK.ph = 'void'; CRK.wait = 1; SFX.play(0, 'scan', .5, -1); VOID.unpad(); }
function climb() { if (CRK.ph !== 'void' && CRK.ph !== 'pad' || VOID.busy) return; CRK.low = CRK.ph === 'pad' ? 0 : 1; if (VOID.done || CRK.ph === 'pad') CRK.seen = 1; CRK.ph = 'up'; CRK.t = clk(); VOID.close(); SFX.droneOff(1.6); SFX.play(0, 'rebuild', 2.1); drops.forEach(a => { a.playbackRate = -1; a.play(); a.pause(); }); }
/* finito il messaggio, ancora giù: il controller, e da lì /egg */
function pad() { if (CRK.ph !== 'void' || !VOID.done || !VOID.end) return; CRK.ph = 'pad'; CRK.t = clk(); SFX.play(0, 'scan', .5, 1); VOID.pad(rise, () => { location.href = local ? 'egg/' : 'https://eccerobot.xyz/egg/'; }); }
addEventListener('pageshow', e => { if (e.persisted && (CRK.ph || melting)) location.reload(); });
const T_OUT = calm ? .01 : 1.75, T_LAND = () => calm ? .3 : CRK.seen ? 3.3 : 4.9;
function glassTick(now, dt) { /* rende vero se lo schermo è già tutto vuoto */
  if (CRK.n && !CRK.ph && !CRK.mend && now - CRK.last > 5000) { CRK.mend = 1; SFX.play(0, 'mend', CRK.v / 4.5); }   /* cinque secondi senza scorrere e il vetro si richiude, dall'ultima crepa alla prima */
  if (CRK.mend) { CRK.v = Math.max(0, CRK.v - dt * 4.5); CRK.n = Math.ceil(CRK.v); if (!CRK.n) { CRK.mend = 0; CRK.seed = R() * 250 | 0; } } else
  CRK.v += (CRK.n - CRK.v) * Math.min(1, dt * 9); if (Math.abs(CRK.n - CRK.v) < .01) CRK.v = CRK.n; CRK.j *= Math.pow(calm ? 0 : .22, dt); if (CRK.j < .01) CRK.j = 0; let f = 0; const t = (now - CRK.t) / 1000;
  if (CRK.ph === 'fall') { f = Math.min(1, t / T_OUT); CRK.sp = sm(t / 1.3) * (1 - .95 * sm((t - T_LAND() + 2.2) / 2.2)); CRK.heat = 0; CRK.lum = sm(t / .5) * (.50 + .50 * CRK.sp); if (t > T_LAND()) { CRK.ph = 'void'; VOID.open(rise, CRK.seen); } }
  if (CRK.ph === 'void') { f = 1; CRK.heat += (VOID.heat - CRK.heat) * Math.min(1, dt * 1.1); CRK.sp = .05 + .16 * CRK.heat; CRK.lum += (.52 + .48 * CRK.heat - CRK.lum) * Math.min(1, dt * 2.2); }
  if (CRK.ph === 'pad') { f = 1; CRK.sp = .12 + .5 * sm(t / .3) * (1 - sm((t - .5) / .6)); CRK.lum = (.52 + .48 * CRK.sp) * (1 - sm(t / 1.15)); }   /* prima la pioggia si spegne del tutto, poi sul nero arriva il controller */
  if (CRK.ph === 'up') { const a = calm ? .01 : .75, b = calm ? .02 : 2.1; f = t < a ? 1 : 1 - sm((t - a) / (b - a)); CRK.sp = sm(t / .4) * (1 - sm((t - a) / .6)); CRK.lum = (.52 + .48 * CRK.sp) * (1 - sm((t - b + .5) / .5)) * (CRK.low ? 1 : sm(t / .5)); if (t > a && drops.length && drops[0].playState === 'paused') drops.forEach(d => d.play()); if (t >= b) { CRK.ph = ''; CRK.n = 0; CRK.j = .8; CRK.last = now + 700; CRK.seed = R() * 250 | 0; CRK.heal = 1; drops.forEach(d => d.cancel()); drops = []; root.classList.remove('fell'); nav.inert = false; } }
  CRK.off += dt * (CRK.ph === 'up' ? -1 : 1) * (3 + 120 * CRK.sp); CRK.veil = (CRK.veil || 0) + ((CRK.ph === 'void' || CRK.ph === 'pad' ? 1 : 0) - (CRK.veil || 0)) * Math.min(1, dt * 1.6);
  if (!CRK.ph && !CRK.n && CRK.v < .05) { CRK.v = 0; CRK.heal = 0; } if (!CRK.heal || !st.ck) CRK.sd = CRK.seed;
  st.ck = [CRK.v, CRK.j, CRK.sd, f]; st.va = [CRK.off, CRK.sp, CRK.lum, CRK.veil]; return f >= 1;
}
addEventListener('wheel', e => {
  const y = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), n = clk(), gap = n - CRK.ev, a = Math.abs(y), kick = gap > 140 || a >= 90 && gap > 24 || a > CRK.abs * 1.4; CRK.ev = n; CRK.abs = a; if (e.ctrlKey) return;   /* l'inerzia del trackpad non conta: solo i gesti */
  if (y > 3 && kick) VOID.on ? pad() : room(e.target) || crack(); if (VOID.on) { CRK.up = y < 0 && (VOID.done || CRK.ph === 'pad') && $('#void').scrollTop <= 0 ? CRK.up - y : 0; if (gap > 140) CRK.wait = 0; if (CRK.wait) CRK.up = 0; if (CRK.up > 260) { CRK.up = 0; rise(); } }
}, { passive: true });
{ let y0 = 0, done = true, top = 0, end = false, rm = false; addEventListener('touchstart', e => { y0 = e.touches[0].clientY; done = e.touches.length > 1; { const b = VOID.on && CRK.ph !== 'pad' && $('#void'); top = b && b.scrollHeight - b.clientHeight > 160 ? b.scrollTop : 0; }   /* se il testo sborda appena, si risale da ovunque */ end = VOID.end; rm = !VOID.on && (room(e.target) || e.target.matches('input,textarea,.wv')); }, { passive: true }); addEventListener('touchmove', e => { if (done) return; const d = e.touches[0].clientY - y0; if (VOID.on) { if (d > 110 && top <= 0 && (VOID.done || CRK.ph === 'pad')) { done = true; rise(); } else if (d < -42 && end) { done = true; pad(); } } else if (d < -42) { done = true; if (!rm) crack(); } }, { passive: true }); }
addEventListener('keydown', e => { if (CRK.ph) { if (['Escape', 'Backspace', 'PageUp'].includes(e.key)) { rise(); e.preventDefault(); } if (CRK.ph === 'pad') VOID.key(e); else if (['ArrowDown', 'PageDown', ' '].includes(e.key) && VOID.end) { e.preventDefault(); pad(); } if (!VOID.on) e.preventDefault(); e.stopImmediatePropagation(); } else if (e.key === 'PageDown' && !room(c2) && !room(c1) && !f0(e)) { e.preventDefault(); crack(); } }, true);

/* ---------- ciclo ---------- */
/* la testa sta sulla tela dietro la pagina: si vede solo nel tratto di colonna già scoperto, che entri da sinistra o da destra.
   con le aperture a bande o a tenda resta nascosta finché la colonna non è intera, e si forma solo allora */
function seen(el, b) {
  const c = getComputedStyle(el).clipPath; if (!c || c === 'none') return [-1e5, 1e5];
  const m = /^inset\(([^)]*)\)/.exec(c); if (!m) return [0, 0];
  const v = m[1].trim().split(/\s+/), T = [v[0], v[1] ?? v[0], v[2] ?? v[0], v[3] ?? v[1] ?? v[0]], px = q => q.endsWith('%') ? b.width * parseFloat(q) / 100 : parseFloat(q) || 0;
  return [b.left + px(T[3]), b.right - px(T[1])];
}
/* il nero dietro le colonne si apre come il bianco, da sinistra, fluido, ma gli corre davanti. in chiusura fa il contrario: si ritrae un passo dietro al testo che sparisce */
const DARK = 190, SHUT = 220, LAG = 40, GONE = [], open01 = el => el._at ? 1 - (1 - cl((performance.now() - el._at - BARMS) / DARK, 0, 1)) ** 2 : 1;
const wide = (l, w, u, fl) => u > 0 ? (fl ? [l + w * (1 - u), l + w] : [l, l + w * u]) : [0, 0];
const sliding = () => GONE.length > 0 || [c1, c2].some(c => c && c._at && performance.now() - c._at < BARMS + DARK + 60);   /* mentre una colonna si muove si disegna a ogni fotogramma dello schermo, non a 60 */
function dark() {
  const now = performance.now(), Z = [[0, 0], [0, 0]], put = (i, r) => { if (r[1] - r[0] > Z[i][1] - Z[i][0]) Z[i] = r; };
  for (const [i, c] of [[0, c1], [1, c2]]) if (c) { const b = c.getBoundingClientRect(); put(i, wide(b.left, b.width, open01(c), c._fl)); }
  for (let n = GONE.length; n--;) { const g = GONE[n], u = 1 - Math.max(0, now - g.t - LAG) / SHUT; if (u <= 0) GONE.splice(n, 1); else put(g.i, wide(g.l, g.w, Math.min(g.u, u), g.fl)); }
  return [...Z[0], ...Z[1]];
}
let last = 0, lt = 0, shrink = 0;
function tick(now) {
  if (vt === null) requestAnimationFrame(tick); if (now - last < 12 && !sliding()) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (glassTick(now, dt)) return GLX.draw(st, now);
  const t = (now - t0) / 1000, B = BUILD[st.mode], m = st.mode;
  if (!gate.isConnected || intro || st.hold) ; else gate.remove();
  if (!st.hold && st.gate) { st.go = cl(t / 2.45, .0001, 1); if (st.go >= 1) st.gate = st.go = 0; }   /* i caratteri volano a comporre il logo che nasce */
  if (st.hold) { st.gate = Math.min(1, st.gate + dt / 1.3); st.go = 0; st.tg = now; st.build = 0; st.mid = 1; st.sIn = 0; st.box = centre(); st.red = root.dataset.colour === 'red' ? 1 : 0; st.cam = st.base; if (GLX) GLX.draw(st, now); return; }
  if (!calm) {
    st.build = cl(t / B, 0, 1);
    /* consequenza: compare, regge un attimo, si rompe, cola */
    const cr = soft ? 0 : sm((t - ws) / 1.6);
    if (soft && t < ws + 3.2 && now > melt) { const g = sm((t - B) / .45); st.wear = g * .08; st.drip = g * (.72 - .12 * sm((t - cutAt()) / MOVE)); }   /* cola appena si accende, di più all'inizio, e non smette mentre si sposta */
    else if (!soft && t < ws + 2.9) { st.wear = cr * .6; st.drip = sm((t - ws) / 2.6) * .85; }
    else { /* poi resta calmo: si rompe solo se lo si tocca, cola e si ricompone */
      const target = now < melt ? .9 : .08;
      st.wear += (target - st.wear) * Math.min(1, dt * (target < st.wear ? 1.6 : 4)); const dr = now < melt ? 1.3 : .6; st.drip += (dr - st.drip) * Math.min(1, dt * 1.4);
    }
    st.over *= Math.pow(.16, dt); if (st.over < .02) st.over = 0;
    if (m === 0 && t < B) st.over = sm((t - B + .45) / .45) * 1.1;
    if (!slammed && t > B + (m ? .5 : 0)) { slammed = true; burst(1, m ? 'burst' : 'sat'); if (!m) st.over = 1.25; }
    if (!dripped && !intro && t > (introCue ? landAt() : B + 1.5)) { introCue = 0; dripped = true; setTimeout(() => GLX && GLX.glass(CRK.seed), 1600); if (!soft) { st.surge = 1; SFX.play(m, 'drip'); } dropMenu(); }
    st.kick *= Math.pow(.02, dt); if (st.kick < .01) st.kick = 0; st.surge *= Math.pow(.3, dt); st.gw *= Math.pow(.06, dt); if (st.gw < .004) st.gw = 0; st.pw *= Math.pow(.16, dt); if (st.pw < .004) st.pw = 0;
    st.mosh = st.kick > .12 ? Math.min(1, st.kick * 1.4) : 0;
    { const i = Math.floor((now - jolt) / 70), J = i >= 0 && i < (joltK > .7 ? 8 : 4) ? JOLT[i % 8] : null, z = .6 + joltK; st.gx = J ? [J[0] * z, J[1] * z, J[2] * Math.min(1, joltK), J[3]] : [0, 0, 0, 0]; st.hue = J ? J[4] : 0; }
    /* faglia: le metà arrivano dai lati, si urtano, poi vivono a scatti */
    let f = 0, fz = 0; if (m === 1) { if (t < B) { const p = t / B, q = p < .86 ? 1 - Math.pow(p / .86, 3) : -.035 * Math.sin((p - .86) / .14 * 3.14); f = -q * 420; } else { if (now > slipT) slip *= .82; f = 0; fz = 7 * (soft ? sm((t - ws) / 3) : cr) + slip * .35; } }
    st.fault = m === 1 ? [f * .99 + (t < B ? 0 : -slip * .12), (t < B ? 0 : 11 * (soft ? sm((t - ws) / 3) : cr) + slip * .5), fz, -.6 + (soft ? sm((t - ws) / 3) : cr) * 2.2] : [0, 0, 0, 0];
    const sway = Math.sin(now / 2600), s2 = Math.sin(now / 3700);
    st.cam = m === 2 ? [sway * .035, 1.571 - .10 - .09 * s2] : [st.base[0] + sway * .13 + mx * .05, st.base[1] + s2 * .06 + my * .04];
  } else st.cam = m === 2 ? [0, 1.5] : st.base;
  if (melting) { const p = (now - melting) / 1500; st.wear = 1.2; st.drip = 2.4; st.mosh = 1; st.kick = Math.max(.4, p); st.red = root.dataset.colour === 'red' ? 1 : 0; }
  st.red += ((root.dataset.colour === 'red' ? 1 : 0) - st.red) * Math.min(1, dt * 9);
  /* con una colonna aperta il logo si ritira a sinistra */
  const s = small(); shrink += ((open && !s ? 1 : 0) - shrink) * (calm ? 1 : Math.min(1, dt * 7));
  if (intro && !calm) introStep(t); else st.box = final();
  st.dim = dark(); const ac = open === 'about' && c1 ? c1 : faded, p = ac && ac.getBoundingClientRect();
  if (ac && !(small() && c2)) {
    const h = $('.head', ac).getBoundingClientRect(); st.headRect = [h.left, h.top, h.width, h.height]; st.headClip = seen(ac, p); const shown = st.headClip[1] - st.headClip[0] > 2;
    if (GLX && GLX.head && st.headForm < 1 && shown) { if (!st.headForm && !calm) SFX.play(0, 'face', 1.6); } if (GLX && GLX.head && shown) st.headForm = calm ? 1 : Math.min(1, st.headForm + dt * .62);
    const ty = Math.min(.42, .36 + face[0] * .07 + (calm ? 0 : Math.sin(now / 2900) * .035)); st.yaw += (ty - st.yaw) * Math.min(1, dt * 5); st.pitch += (face[1] * .07 - st.pitch) * Math.min(1, dt * 5);
  } else st.headRect = null;   /* la testa si forma una volta sola: poi resta fatta */
  if (GLX) GLX.draw(st, now);
}
SFX.set(true);
/* caricamento vero: pesa in KB quello che serve dopo (font, testa, anteprime) e aspetta che sia arrivato. almeno mezzo secondo, al massimo nove:
   se la rete è lenta si entra lo stesso e il resto arriva con calma */
async function preload() {
  const el = $('#load'); if (!el) return; const T0 = performance.now(), wait = ms => new Promise(r => setTimeout(r, ms)), jobs = []; let tot = 0, got = 0, shown = 0;
  const add = (kb, f) => { tot += kb; let mine = 0; const up = k => { const n = kb * cl(k, 0, 1); if (n > mine) { got += n - mine; mine = n; } }; jobs.push(() => Promise.resolve(f(up)).catch(() => {}).then(() => up(1))); };
  add(110, () => {});                                                                  /* il codice: se siamo qui c'è già */
  add(40, async () => { await new Promise(setTimeout); await self.FONTS; });
  if (!(navigator.connection && navigator.connection.saveData)) {
    if (GLX) { const z = 3688270; add(z >> 10, async up => { const r = await fetch(HEADF); if (!r.ok) return; const rd = r.body.getReader(), td = new TextDecoder(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(td.decode(value, { stream: true })); n += value.length; up(n / z); } const s = parts.join(''), i = s.indexOf('"') + 1; if (!asked) PRE = s.slice(i, s.indexOf('"', i)); }); }
    for (const k in SHOTS) for (const s of SHOTS[k]) add(62, () => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = IMG + s[0]; }));
  }
  let over = false; const bar = () => { shown += (got / tot - shown) * .35; if (over) shown = 1; const p = Math.round(shown * 100); el.style.setProperty('--p', (Math.ceil(shown * 32) / 32).toFixed(3)); el.lastChild.textContent = String(p).padStart(2, '0') + '%'; el.setAttribute('aria-valuenow', p); }, iv = setInterval(bar, 50);
  await Promise.race([Promise.all(jobs.map(f => f())), wait(9000)]); await wait(Math.max(0, 500 - (performance.now() - T0))); over = true; bar(); clearInterval(iv); if (calm) return el.remove(); await wait(110); el.classList.add('out'); setTimeout(() => el.remove(), 340);
}
/* soglia: il browser concede l'audio solo dopo un gesto, quindi si entra premendo. senza suono l'intro parte da sola */
const gate = $('#enter');
async function start() {
  const m = 0;   /* monumento. 1 faglia e 2 colatura sono scartati: restano solo nel motore */
  if (calm) { await preload(); gate.remove(); play(m); return requestAnimationFrame(tick); }
  let held = true; st.hold = 1; st.mode = 0; st.base = CAM[0]; mark(m); requestAnimationFrame(tick);
  const go = async () => { if (!held) return; held = false; gate.classList.add('go'); await SFX.ready(); st.hold = 0; launch(); };
  const launch = () => { GLX.wipe(); beginIntro(m); { const n = clk() + 2300; st.tg = st.tg || clk(); st.gate = 1; st.land = [st.base[0] + Math.sin(n / 2600) * .13 + mx * .05, st.base[1] + Math.sin(n / 3700) * .06 + my * .04]; } };
  SFX.prepare(); await preload();
  gate.onclick = () => { if (held) return go(); if (intro) gate.remove(); if (intro) { t0 = Math.min(t0, clk() - cutAt() * 1000); slammed = true; } };   /* secondo tocco: salta */
  addEventListener('keydown', e => { if (held && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(); } });
  gate.classList.add('ready'); gate.focus({ preventScroll: true });
  if (!SFX.on) go();
}
if (!GLX) preload().then(() => { gate.remove(); nav.classList.remove('wait'); keys.classList.add('in'); follow(); }); else start();
}
