/* Visore delle foto. Il passaggio da un'inquadratura all'altra non è uno zoom: il quadro viene riscandito riga per riga,
   ogni riga aggancia la nuova inquadratura quando vuole lei e nel mezzo slitta, si stira o ripete quella sopra.
   Canvas 2D e non WebGL: così funziona anche dove le immagini non sono leggibili come texture.
   VIEW.open(lista, indice, {title, from, sfx}) con lista = [{lo, hi, mb, alt, cap}] */
const VIEW = (() => {
  const R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const box = document.createElement('div'); box.id = 'view'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="stage"><canvas role="img"></canvas><div class="holo"><u></u></div></div><p class="vt" aria-live="polite"></p><div class="vb">
    <button data-v="prev" aria-label="previous photo"><kbd>←</kbd></button><span class="vn"></span><button data-v="next" aria-label="next photo"><kbd>→</kbd></button>
    <button data-v="zoom" aria-pressed="false"><kbd>↵</kbd><i>zoom</i></button><button data-v="hi" aria-pressed="false"><kbd>h</kbd><i>high res</i></button><button data-v="close"><kbd>back</kbd></button></div>`;
  document.body.append(box);
  const stage = box.firstChild, cv = stage.firstChild, holo = stage.lastChild, g = cv.getContext('2d', { alpha: false }), $ = q => box.querySelector(q), btn = k => $(`[data-v=${k}]`);
  let W = 1, H = 1, D = 1, list = [], at = 0, on = false, hi = false, back = null, sfx = () => {}, title = '', tr = null, raf = 0, seq = 0;
  let cam = { z: 1, x: 0, y: 0 };                       /* z = 1 intera, x e y = centro spostato in pixel css */
  const size = () => { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; };

  /* ---------- immagini ---------- */
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const low = p => p._lo || (p._lo = load(p.lo).then(i => p.img = p.img || i));
  async function high(p) {                              /* con la percentuale se si può, altrimenti caricamento semplice */
    if (p.big) return p.big;
    return p._hi || (p._hi = (async () => {
      let img;
      try {
        const r = await fetch(p.hi); if (!r.ok || !r.body) throw 0; const tot = +r.headers.get('content-length') || p.mb * 1e6, rd = r.body.getReader(), parts = []; let n = 0;
        for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; p.pc = Math.min(99, n / tot * 100 | 0); bar(); }
        const u = URL.createObjectURL(new Blob(parts, { type: 'image/jpeg' })); try { img = await load(u); } finally { URL.revokeObjectURL(u); }
      } catch (e) { img = await load(p.hi); }
      return p.big = p.img = img;
    })().catch(e => { p._hi = null; p.bad = true; throw e; }).finally(() => { p.pc = undefined; }));
  }

  /* ---------- inquadrature: rettangolo dell'immagine sullo schermo ---------- */
  const pad = () => W < 761 ? [0, 44, 0, 64] : [18, 44, 18, 56];
  function fit(p) { const [l, t, r, b] = pad(), w = p.w || p.img.naturalWidth, h = p.h || p.img.naturalHeight, k = Math.min((W - l - r) / w, (H - t - b) / h, p.hi ? 9 : 1.5 * (p.img ? p.img.naturalWidth : w) / w); return { x: l, y: t + (H - t - b - h * k) / 2, w: w * k, h: h * k }; }
  function rect(p) { const f = fit(p); if (W < 761) f.x = (W - f.w) / 2; const cx = f.x + f.w / 2 + cam.x, cy = f.y + f.h / 2 + cam.y; return { x: cx - f.w * cam.z / 2, y: cy - f.h * cam.z / 2, w: f.w * cam.z, h: f.h * cam.z }; }
  function clampCam() { const f = fit(list[at]), mx = Math.max(0, (f.w * cam.z - W * .7) / 2), my = Math.max(0, (f.h * cam.z - H * .7) / 2); if (cam.z <= 1.01) cam.x = cam.y = 0; else { cam.x = cl(cam.x, -mx - f.w * .12, mx + (W - f.w) / 2); cam.y = cl(cam.y, -my, my); } }

  /* ---------- disegno ---------- */
  function whole(img, r) { g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); if (img) g.drawImage(img, r.x * D, r.y * D, r.w * D, r.h * D); }
  /* una riga alta h presa da img alla quota y; dx = slittamento, hold = riga ripetuta da più su, pull = stirata da una colonna sola */
  function line(img, r, y, h, dx, hold, pull) {
    const sy = (hold ? y - hold : y) - r.y; if (!img || sy < 0 || sy + h > r.h) return;
    const k = img.naturalHeight / r.h, Sx = img.naturalWidth / r.w;
    if (pull !== null) { const x = cl(pull, Math.max(0, r.x) + 1, Math.min(W, r.x + r.w) - 3); g.drawImage(img, (x - r.x) * Sx, sy * k, Math.max(1, 2 * Sx), Math.max(1, h * k), x * D, y * D, (Math.min(W, r.x + r.w) - x + Math.abs(dx)) * D, h * D); }
    else g.drawImage(img, 0, sy * k, img.naturalWidth, Math.max(1, h * k), (r.x + dx) * D, y * D, r.w * D, h * D);
  }
  function paint(now) {
    const p = list[at]; if (!tr) return whole(p.img, rect(p));
    const { a, b, kind, amp } = tr, u = cl((now - tr.t) / tr.d, 0, 1), tk = Math.floor(now / 42), hs = n => { const v = Math.sin(n * 127.1 + tr.s) * 43758.5453; return v - Math.floor(v); };
    g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
    const env = Math.sin(Math.PI * Math.min(1, u * 1.04)), h = 3, sweep = kind === 'fine';
    for (let y = 0, i = 0; y < H; y += h, i++) {
      const grp = Math.floor(i / 9), th = sweep ? y / H * .86 : hs(grp) * .46 + hs(i + 900) * .30, v = cl((u - th) / (sweep ? .12 : .22), 0, 1), mid = 4 * v * (1 - v), q = v < .5 ? a : b;
      let dx = 0, hold = 0, pull = null;
      if (mid > .02 || env > .25) {
        const n = hs(i + tk * 7), w = (hs(grp * 3 + tk) - .5) * 2;
        dx = amp * (w * mid * .16 + (n - .5) * .012 * env) * W; if (sweep) dx *= .12;
        if (!sweep) { if (hs(grp + 40) < .34 && mid > .25) hold = (i % (3 + Math.floor(hs(grp) * 6))) * h; if (hs(i + 300) < .30 * amp && mid > .18) pull = q.r.x + q.r.w * (.12 + .7 * hs(i + 77)); }
      }
      line(q.img, q.r, y, h, dx, hold, pull);
      if (!sweep && mid > .5 && hs(i + 500 + tk) < .16) { g.globalAlpha = .34; line(v < .5 ? b.img : a.img, v < .5 ? b.r : a.r, y, h, -dx * .6, 0, null); g.globalAlpha = 1; }
      if (sweep ? v > 0 && v < .35 : mid > .9 && hs(i + tk * 31) < .05) { g.fillStyle = sweep ? 'rgba(255,255,255,.75)' : '#fff'; g.fillRect((sweep ? Math.max(0, b.r.x) : W * hs(i + tk)) * D, y * D, (sweep ? Math.min(W, b.r.w) : W * .22 * hs(i + 9)) * D, D); }
    }
    if (u >= 1) { tr = null; whole(p.img, rect(p)); }
  }
  const tick = now => { raf = 0; if (!on) return; paint(now); if (tr) go(); }, go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const snap = () => { const p = list[at]; return { img: p && p.img, r: p && p.img ? rect(p) : { x: 0, y: 0, w: 1, h: 1 } }; };
  function pass(a, kind, ms, amp) { if (calm) { tr = null; return go(); } tr = { a, b: snap(), kind, amp, t: performance.now(), d: ms, s: R() * 99 }; go(); }

  /* ---------- carta olografica: la stessa del sito vecchio. si inclina verso il puntatore con inerzia, riflesso e iride seguono la normale ---------- */
  const MAX = 4, L = [-.4016, -.5623, .7229]; let tx = 0, ty = 0, cx = 0, cy = 0, spin = 0, cardOn = 0;
  const aim = (x, y) => { const r = snap().r; if (calm || spin || cam.z > 1.01) { tx = ty = 0; return; } ty = cl((x - r.x - r.w / 2) / (r.w / 2), -1.4, 1.4) * MAX; tx = -cl((y - r.y - r.h / 2) / (r.h / 2), -1.4, 1.4) * MAX; };
  function card() {
    if (!on) { cardOn = 0; return; } requestAnimationFrame(card); if (cam.z > 1.01) tx = ty = 0; cx += (tx - cx) * .09; cy += (ty - cy) * .09;
    const p = list[at], r = p.img ? rect(p) : null; holo.hidden = !r || !!tr; if (!r) return;
    const X = Math.max(0, r.x), Y = Math.max(0, r.y); holo.style.cssText += `;left:${X}px;top:${Y}px;width:${Math.min(W, r.x + r.w) - X}px;height:${Math.min(H, r.y + r.h) - Y}px`; stage.style.transformOrigin = box.style.perspectiveOrigin = `${cl(r.x + r.w / 2, 0, W)}px ${cl(r.y + r.h / 2, 0, H)}px`;
    if (!spin) stage.style.transform = `rotateX(${cx.toFixed(3)}deg) rotateY(${cy.toFixed(3)}deg)`;
    const a = cx * Math.PI / 180, b = cy * Math.PI / 180, sp = Math.pow(Math.max(0, Math.sin(b) * L[0] - Math.sin(a) * Math.cos(b) * L[1] + Math.cos(a) * Math.cos(b) * L[2]), 5), fx = 50 - cy / MAX * 52, fy = 50 + cx / MAX * 52, set = (k, v) => holo.style.setProperty(k, v);
    set('--fo', (sp * Math.min(1, Math.hypot(cx, cy) / 1.2)).toFixed(3)); set('--fx', fx + '%'); set('--fy', fy + '%'); set('--gx', 100 - fx + '%'); set('--gy', 100 - fy + '%'); set('--sx', (fx + 50) / 2 + '%'); set('--sy', (fy + 50) / 2 + '%'); set('--ha', Math.atan2(fy - 50, fx - 50) * 180 / Math.PI + 90 + 'deg'); set('--ho', cam.z > 1.01 ? 0 : (.2 + sp * .5).toFixed(3));
  }
  /* apertura: la carta parte dalla miniatura, fa un giro solo e si posa. finché gira si vede soltanto lei, la pagina dietro si spegne */
  const inset = r => `inset(${Math.max(0, r.y)}px ${Math.max(0, W - r.x - r.w)}px ${Math.max(0, H - r.y - r.h)}px ${Math.max(0, r.x)}px)`;
  function flip(from) {
    if (calm || !from) return; tx = ty = cx = cy = 0; const r = rect(list[at]), X = r.x + r.w / 2, Y = r.y + r.h / 2, s = Math.max(.04, from.width / r.w), dx = from.left + from.width / 2 - X, dy = from.top + from.height / 2 - Y, T = (k, a, z) => `translate3d(${dx * k}px,${dy * k}px,0) scale(${z}) rotateY(${a}deg)`;
    stage.style.transformOrigin = box.style.perspectiveOrigin = `${X}px ${Y}px`; spin = 1; const o = { duration: 820, easing: 'cubic-bezier(.3,.75,.25,1)' }, c = inset(r);
    box.animate([{ perspective: '2600px' }, { perspective: '2600px' }], o.duration); box.animate([{ backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: 'rgba(0,0,0,1)' }], { duration: 420, easing: 'steps(6)' }); for (const q of ['.vt', '.vb']) $(q).animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], 820);
    stage.animate([{ transform: T(1, 0, s), clipPath: c }, { transform: T(0, 360, 1), clipPath: c }], o).finished.catch(() => {}).then(() => { spin = 0; }); sfx('card');
  }

  /* ---------- comandi ---------- */
  function bar() {
    const p = list[at], z = cam.z > 1.01, h = btn('hi'); $('.vn').textContent = `${String(at + 1).padStart(2, '0')}/${String(list.length).padStart(2, '0')}`; $('.vt').textContent = title + (p.cap ? ' / ' + p.cap : ''); cv.setAttribute('aria-label', p.alt || title);
    btn('zoom').setAttribute('aria-pressed', z); btn('zoom').lastChild.textContent = z ? 'zoom out' : 'zoom'; h.hidden = !p.hi; btn('prev').disabled = btn('next').disabled = list.length < 2; btn('close').setAttribute('aria-label', z ? 'zoom out' : 'close');
    h.lastChild.textContent = p.pc !== undefined ? `loading ${String(p.pc).padStart(2, '0')}%` : p.bad ? 'high res failed, retry' : p.big || !p.hi ? 'high res' : `high res ${p.mb.toFixed(1)} MB`; h.setAttribute('aria-pressed', !!p.big && hi);
  }
  async function fine() {                               /* carica l'alta risoluzione della foto corrente e la scandisce sopra */
    const p = list[at], me = seq; if (!p.hi) return bar(); p.bad = false; p.pc = p.big ? undefined : 0; bar();
    try { const a = { img: await low(p), r: null }; await high(p); if (!on || me !== seq) return; a.r = rect(p); a.img = p.low || a.img; sfx('fine', .62); pass(a, 'fine', 700, 1); } catch (e) {} bar();
  }
  async function show(i, kind) {
    const a = snap(), me = ++seq, n = list.length; at = (i + n) % n; cam = { z: 1, x: 0, y: 0 }; const p = list[at]; bar();
    try { p.low = await low(p); } catch (e) { $('.vt').textContent = title + ' / photo not available'; return; } if (!on || me !== seq) return;
    sfx('scan', .42, .8, kind); pass(a, 'cut', 480, 1); bar(); for (const d of [1, -1]) low(list[(at + d + n) % n]).catch(() => {}); if (hi && !p.big) fine();
  }
  function zoom(x, y, k) { /* k assente: alterna. il punto toccato resta fermo */
    const p = list[at]; if (!p.img) return; const a = snap(), was = cam.z, z = k || (was > 1.01 ? 1 : 2.6), r = a.r; x = x ?? r.x + r.w / 2; y = y ?? r.y + r.h / 2;
    const ux = (x - r.x) / r.w, uy = (y - r.y) / r.h; cam.z = cl(z, 1, 8); const f = fit(p), X = W < 761 ? (W - f.w) / 2 : f.x; if (cam.z > 1.01) { cam.x = x - (ux - .5) * f.w * cam.z - (X + f.w / 2); cam.y = y - (uy - .5) * f.h * cam.z - (f.y + f.h / 2); } clampCam();
    if (!k || Math.abs(Math.log(cam.z / was)) > .25) { sfx('scan', .5, 1, cam.z > was ? 1 : -1); pass(a, 'cut', 560, 1.15); } else { tr = null; go(); } bar();
  }
  function close() { if (!on) return; on = false; seq++; tr = null; box.hidden = true; document.body.classList.remove('viewing'); [...document.body.children].forEach(e => { if (e._v) { e.inert = false; e._v = 0; } }); sfx('tick'); back && back.focus && back.focus({ preventScroll: true }); }
  function act(k) {
    const z = cam.z > 1.01;
    if (k === 'prev') show(at - 1, -1); if (k === 'next') show(at + 1, 1); if (k === 'zoom') zoom(); if (k === 'close') z ? zoom(null, null) : close();
    if (k === 'hi') { const p = list[at]; hi = !(hi && p.big); if (hi) { if (p.big) { const a = snap(); p.img = p.big; sfx('fine', .62); pass(a, 'fine', 700, 1); bar(); } else if (p.pc === undefined) fine(); } else { const a = snap(); p.img = p.low; pass(a, 'cut', 300, .4); bar(); } }
  }
  box.querySelector('.vb').onclick = e => { const b = e.target.closest('button'); if (b) act(b.dataset.v); };
  const press = k => { const b = btn(k); if (!b) return; b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 140); };
  /* tasti: presi prima del resto del sito */
  addEventListener('keydown', e => {
    if (!on || e.metaKey || e.ctrlKey || e.altKey) return; const z = cam.z > 1.01, k = e.key, st = 90; let d = null;
    if (z && k.startsWith('Arrow')) { cam.x += k === 'ArrowLeft' ? st : k === 'ArrowRight' ? -st : 0; cam.y += k === 'ArrowUp' ? st : k === 'ArrowDown' ? -st : 0; clampCam(); tr = null; go(); d = 'pan'; }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') d = 'prev'; else if (k === 'ArrowRight' || k === 'ArrowDown') d = 'next';
    else if ((k === 'Enter' || k === ' ') && !(document.activeElement?.dataset?.v)) d = 'zoom'; else if (k === 'z' || k === '+' || k === '-') d = 'zoom'; else if (k === 'h' || k === 'H') d = 'hi'; else if (k === 'Escape' || k === 'Backspace') d = 'close';
    e.stopImmediatePropagation(); if (d) { e.preventDefault(); if (d !== 'pan') { press(d); act(d); } }
  }, true);
  /* puntatore: tocco = zoom lì, trascina = sposta, striscia = cambia foto, due dita o rotella = zoom libero */
  const pt = new Map(); let dn = null, pin = 0;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); dn = pt.size === 1 ? { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, mv: 0 } : null; pin = 0; };
  box.addEventListener('pointerleave', () => { tx = ty = 0; });
  cv.onpointermove = e => {
    aim(e.clientX, e.clientY);
    if (!pt.has(e.pointerId)) return; pt.set(e.pointerId, [e.clientX, e.clientY]);
    if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) { const k = cam.z * d / pin; if (Math.abs(k - cam.z) > .004) zoom((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, k); } pin = d; return; }
    if (dn) { const x = e.clientX - dn.x, y = e.clientY - dn.y; dn.mv = Math.max(dn.mv, Math.hypot(x, y)); if (cam.z > 1.01 && dn.mv > 5) { cam.x = dn.cx + x; cam.y = dn.cy + y; clampCam(); tr = null; go(); } }
  };
  cv.onpointerup = cv.onpointercancel = e => {
    pt.delete(e.pointerId); if (e.pointerType !== 'mouse') tx = ty = 0; const s = dn; if (pt.size) return; dn = null; if (!s || spin || e.type === 'pointercancel') return; const x = e.clientX - s.x, r = snap().r;
    if (s.mv < 6) { const inn = e.clientX > r.x && e.clientX < r.x + r.w && e.clientY > r.y && e.clientY < r.y + r.h; inn ? zoom(e.clientX, e.clientY) : close(); } else if (cam.z <= 1.01 && Math.abs(x) > 50) show(at + (x < 0 ? 1 : -1), x < 0 ? 1 : -1);
  };
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.clientX, e.clientY, cam.z * Math.exp(-cl(e.deltaY, -120, 120) * .0016)); }, { passive: false });
  addEventListener('resize', () => { if (on) { size(); clampCam(); tr = null; go(); } });

  return {
    get on() { return on; },
    async open(l, i, o = {}) {
      list = l; at = i; title = o.title || ''; sfx = o.sfx || sfx; back = document.activeElement; cam = { z: 1, x: 0, y: 0 }; on = true; const me = ++seq; box.setAttribute('aria-label', title + ', photos'); box.hidden = false; document.body.classList.add('viewing');
      [...document.body.children].forEach(e => { if (e !== box && !e.inert && e.tagName !== 'SCRIPT') { e.inert = true; e._v = 1; } }); size(); box.style.backgroundColor = ''; if (!list[at].img) whole(null); if (!cardOn) { cardOn = 1; requestAnimationFrame(card); } bar(); btn('zoom').focus({ preventScroll: true }); document.activeElement.blur();
      const p = list[at], t = o.from; try { p.low = await low(p); } catch (e) { $('.vt').textContent = title + ' / photo not available'; return; } if (!on || me !== seq) return;
      whole(p.img, rect(p)); bar(); if (t && !calm) { const m = me; flip(t); setTimeout(() => { if (on && m === seq && hi) fine(); }, 840); } else if (hi) fine();
    }
  };
})();
