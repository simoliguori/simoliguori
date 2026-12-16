/* Demo: elenco, player e visualizer.
   L'audio arriva dal player ufficiale di SoundCloud, che si carica solo quando si preme play. Da un altro dominio il suono non si può analizzare,
   quindi il visualizer legge la forma d'onda vera del brano (1800 livelli) nel punto esatto in cui sta suonando. */
const DEMOS = (() => {
  const L = [...TRACKS].reverse(), R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', mm = ms => `${ms / 60000 | 0}:${String((ms / 1000 | 0) % 60).padStart(2, '0')}`;
  /* livelli normalizzati sul brano: il più piano fa 0, il più forte fa 1 */
  const wave = t => { if (t.v) return t.v; const v = Float32Array.from(t.w, c => A.indexOf(c) / 63), s = [...v].sort((a, b) => a - b), lo = s[90], hi = Math.max(lo + .1, s[1764]); return t.v = v.map(x => cl((x - lo) / (hi - lo), 0, 1)); };
  /* per il visualizer: metà livello assoluto, metà quanto spicca nei sei secondi intorno. così anche un'intro piano si muove */
  const near = t => { if (t.q) return t.q; const v = wave(t), k = Math.max(6, 6000 / t.ms * 1800 | 0); return t.q = v.map((x, i) => { let lo = 1, hi = 0; for (let j = Math.max(0, i - k); j <= Math.min(1799, i + k); j++) { if (v[j] < lo) lo = v[j]; if (v[j] > hi) hi = v[j]; } return x * .5 + .5 * (x - lo) / Math.max(.12, hi - lo); }); };
  const level = (t, ms) => { const v = near(t), x = cl(ms / t.ms, 0, 1) * 1799, i = x | 0, f = x - i; return v[i] * (1 - f) + v[Math.min(1799, i + 1)] * f; };

  /* ---------- player ---------- */
  let cur = -1, state = 'idle', pos = 0, at = 0, w = null, boot = null, seek = 0, guard = 0, frame = null; const subs = new Set();
  const tell = () => { SFX.duck = state === 'play'; subs.forEach(f => f()); };
  const now = () => state === 'play' ? Math.min(L[cur].ms, pos + performance.now() - at) : pos;
  const api = id => `https://api.soundcloud.com/tracks/${id}`, OPT = { auto_play: true, hide_related: true, show_comments: false, show_user: false, show_reposts: false, show_teaser: false, visual: false, buying: false, sharing: false, download: false };
  function engine(id) {
    return boot || (boot = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = 'https://w.soundcloud.com/player/api.js'; s.onerror = no;
      s.onload = () => {
        frame = document.createElement('iframe'); frame.id = 'sc'; frame.title = 'SoundCloud player'; frame.allow = 'autoplay; encrypted-media'; frame.tabIndex = -1; frame.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(api(id)) + Object.entries(OPT).map(([k, v]) => `&${k}=${v}`).join(''); document.body.append(frame);
        w = SC.Widget(frame); const E = SC.Widget.Events, mine = e => cur >= 0 && e && (e.soundId === undefined || +e.soundId === L[cur].id);
        w.bind(E.READY, () => { w.id = id; ok(); });
        w.bind(E.PLAY_PROGRESS, e => { if (!mine(e)) return; if (state === 'pause' || state === 'idle') return; if (seek) { const s = seek; seek = 0; w.seekTo(s); return; } if (e.currentPosition <= 0) return; pos = e.currentPosition; at = performance.now(); if (state !== 'play') { state = 'play'; clearTimeout(guard); frame.classList.remove('show'); tell(); } });
        w.bind(E.PAUSE, e => { if (mine(e) && state === 'play' && now() < L[cur].ms - 900) { pos = now(); state = 'pause'; tell(); } });
        w.bind(E.FINISH, e => { if (!mine(e) || state !== 'play') return; if (cur + 1 < L.length) play(cur + 1); else { state = 'idle'; pos = 0; tell(); } });
        w.bind(E.ERROR, () => { if (state === 'load') lost(); });
      };
      document.head.append(s);
    }).catch(e => { boot = null; throw e; }));
  }
  const lost = () => { clearTimeout(guard); state = 'lost'; tell(); };
  function play(i, ms = 0) {
    const t = L[i]; if (i === cur && w && (state === 'pause' || state === 'play')) { if (ms || state === 'play') { pos = ms; at = performance.now(); w.seekTo(ms); } if (state === 'pause') { state = 'play'; at = performance.now(); w.play(); } return tell(); }
    if (w && state === 'play') w.pause(); cur = i; state = 'load'; pos = ms; seek = ms; tell(); clearTimeout(guard);
    /* se il browser non lascia partire l'audio da qui, si mostra il player vero: un tocco lì e va */
    guard = setTimeout(() => { if (state !== 'load') return; if (w) { frame.classList.add('show'); state = 'tap'; tell(); } else lost(); }, 9000);
    engine(t.id).then(() => { if (cur !== i || state === 'idle') return; if (w.id === t.id) w.play(); else { w.id = t.id; w.load(api(t.id), { ...OPT, callback: () => { if (cur === i && state === 'load') w.play(); } }); } }, () => { if (cur === i) lost(); });
  }
  function pause() { if (state === 'play') { pos = now(); state = 'pause'; w.pause(); } else if (state === 'load' || state === 'tap') { state = 'idle'; frame && frame.classList.remove('show'); w && w.pause(); clearTimeout(guard); } tell(); }
  const toggle = i => i === cur && (state === 'play' || state === 'load') ? pause() : play(i, i === cur && state === 'lost' ? pos : 0);

  /* ---------- pagina del brano ---------- */
  const html = i => { const t = L[i]; return `
    <button class="vz" aria-label="play or pause ${t.t}"><canvas></canvas></button>
    <button class="wv" role="slider" aria-label="position" aria-valuemin="0" aria-valuemax="${t.ms / 1000 | 0}" aria-valuenow="0"><canvas></canvas></button>
    <div class="ct"><button class="pp">play</button><span class="tm">0:00 / ${mm(t.ms)}</span><a href="${t.u}" target="_blank" rel="noopener">soundcloud ↗</a></div>
    <div class="cvs">${L.map((x, j) => `<button class="cv" data-go="${j}" ${j === i ? 'aria-current="true"' : ''} aria-label="${x.t}"><img src="covers/${x.f}-s.webp" width="150" height="150" alt="" loading="lazy"></button>`).join('')}</div>`; };

  const CH = '#%@&x=+*:/|;~-.'.split(''), ROW = 8, CW = 6, hash = (a, b, c) => { let h = a * 374761393 + b * 668265263 + c * 2147483647 | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  function mount(el, i) {
    const t = L[i], $ = q => el.querySelector(q), vz = $('.vz canvas'), wv = $('.wv canvas'), x = vz.getContext('2d'), y = wv.getContext('2d'), root = document.documentElement;
    const born = performance.now(), img = new Image(); let raw = null, col = null, mono = null, px = null, W = 0, S = 0, rows = 0, dpr = 1, gain = 0, flow = 0, seen = 0, hover = false, hx = -1, drag = false, last = 0, dead = false, bars = null, ink = '#fff', soft = '#999', face = '';
    const mine = () => cur === i, live = () => mine() && state === 'play';
    img.onload = () => {   /* due copie, a colori e in grigio, e una griglia piccola da cui la coda prende i colori */
      raw = img; fit(); const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'); g.drawImage(img, 0, 0, 64, 64); px = g.getImageData(0, 0, 64, 64).data;
    };
    function fit() {   /* alla misura esatta dello schermo, così resta nitida */
      if (!raw || !S) return; const Z = Math.round(S * dpr), mk = f => { const c = document.createElement('canvas'); c.width = c.height = Z; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(raw, 0, 0, Z, Z); if (f) { const d = g.getImageData(0, 0, Z, Z), p = d.data; for (let k = 0; k < p.length; k += 4) p[k] = p[k + 1] = p[k + 2] = cl((p[k] * .21 + p[k + 1] * .72 + p[k + 2] * .07 - 128) * 1.15 + 128, 0, 255); g.putImageData(d, 0, 0); } return c; };
      mono = mk(1); col = mk(0);
    }
    img.src = `covers/${t.f}.webp`;
    function size() {
      const b = $('.vz').getBoundingClientRect(); if (!b.width) return; dpr = Math.min(2, devicePixelRatio || 1); W = b.width; S = Math.floor(Math.min(W * .62, innerHeight * .46, 344) / ROW) * ROW; rows = S / ROW; $('.vz').style.height = S + 'px';
      vz.width = W * dpr; vz.height = S * dpr; wv.width = W * dpr; wv.height = 49 * dpr; fit(); const n = W / CW | 0, v = wave(t); bars = Array.from({ length: n }, (_, k) => { const a = k * 1800 / n | 0, b = Math.max(a + 1, (k + 1) * 1800 / n | 0); let m = 0; for (let q = a; q < b; q++) m += v[q]; return m / (b - a); });
    }
    const tone = (r, c, colour) => { const k = (r * 64 + c) * 4; let R = px[k], G = px[k + 1], B = px[k + 2]; const l = R * .21 + G * .72 + B * .07; if (!colour) R = G = B = l; if (l < 44) { const u = 44 - l; R += u; G += u; B += u; } return `rgb(${R | 0},${G | 0},${B | 0})`; };   /* le copertine nere colano comunque, in grigio */
    function cover(T, ms) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, S); if (!col || !px) return; const beat = T / 90 | 0, b = calm ? 9 : (T - born - 160) / 620, red = root.dataset.colour === 'red', room = W - S - 4;
      x.font = `8px "${face}",monospace`; x.textBaseline = 'middle'; x.imageSmoothingEnabled = false;
      for (let r = 0; r < rows; r++) {
        /* nascita: le righe arrivano sparse e si agganciano */
        const h = hash(r >> 1, 3, i), q = cl((b - h * .62) / .3, 0, 1); if (!q) continue; let dx = (1 - q) * (1 - q) * 130;
        /* il suono entra in alto e scende: ogni riga mostra un istante un po' più vecchio */
        const tl = ms - r / rows * 1500, on = gain > .004 && tl > 0, a = on ? level(t, tl) : 0, slow = on ? (level(t, tl - 900) + level(t, tl - 450) + level(t, tl + 450)) / 3 : 0, hit = cl(a - slow, 0, 1);
        const wait = state === 'load' && mine() ? (hash(r >> 2, beat, 5) > .86 ? (hash(r >> 2, beat, 6) - .5) * 22 : 0) : 0;
        if (hit > .12) dx += (hash(r >> 1, beat, 7) - .5) * hit * 46 * gain; dx += wait;
        const colour = red || hover || flow * 1.12 > r / rows + .04, src = colour ? col : mono, sh = col.width / rows, sy = r * sh;
        if (hit > .3 && gain > .3) { x.fillStyle = '#ff2038'; x.fillRect(dx - 3, r * ROW + 1, 3, ROW - 2); x.fillStyle = '#00e5ff'; x.fillRect(dx + S, r * ROW + 1, 4, ROW - 2); }
        x.drawImage(src, 0, sy, col.width, sh, dx, r * ROW, S, ROW);
        if (!on || calm) continue;
        /* la coda: prima pixel tirati, poi caratteri che si diradano */
        const n = room * (.04 + .96 * Math.pow(a, 1.5)) * gain * (.82 + .18 * hash(r, beat, 1)) / CW | 0, solid = n * .5, pr = Math.min(63, r * 64 / rows | 0);
        for (let j = 0; j < n; j++) {
          const X = S + dx + j * CW, u = j / n, v = hash(r, j, 11); if (X > W) break; x.fillStyle = tone(pr, 63 - (j >> 1) % 64, colour);
          if (j < solid && v > u * .9) x.fillRect(X, r * ROW, CW + .5, ROW); else if (v > u * .72) x.fillText(CH[hash(r, j, beat >> 1) * CH.length | 0], X, r * ROW + ROW / 2 + .5);
        }
      }
    }
    function line(ms) {
      y.setTransform(dpr, 0, 0, dpr, 0, 0); y.clearRect(0, 0, W, 49); y.font = `9px "${face}",monospace`; y.textBaseline = 'top'; const n = bars.length, head = mine() ? ms / t.ms * n | 0 : -1, hv = hx >= 0 ? hx / W * n | 0 : -1;
      for (let k = 0; k < n; k++) { const h = .5 + bars[k] * 6.4, full = h | 0; y.fillStyle = k <= head ? ink : soft; y.globalAlpha = k <= head ? 1 : hv >= 0 && k <= hv ? .95 : .55; if (k === head) { y.fillRect(k * CW, 0, CW - 1, 49); continue; } for (let r = 0; r < full; r++) y.fillText(k < head ? '#' : '|', k * CW, 41 - r * 7); if (h - full > .4) y.fillText(':', k * CW, 41 - full * 7); } y.globalAlpha = 1;
    }
    let key = ''; function draw(T) {
      if (dead) return; if (!el.isConnected) return stop(); requestAnimationFrame(draw); if (T - last < 30 || document.hidden) return; const dt = Math.min(.1, (T - last) / 1000); last = T; if (!W) size(); if (!W) return;
      gain += ((live() ? 1 : 0) - gain) * Math.min(1, dt * (live() ? 5 : 3.4)); if (!live() && gain < .004) gain = 0; flow = cl(flow + (live() ? dt / 1.1 : -dt / .7), 0, 1); const ms = mine() ? now() : 0; face = self.FACE || 'JetBrains Mono';
      const idle = !gain && !flow && state !== 'load' && T - born > 1600, k = [ms | 0, hover, hx | 0, root.dataset.colour, W, face, !!col].join(); if (idle && k === key) return; key = idle ? k : ''; const cs = getComputedStyle(root); ink = cs.getPropertyValue('--ink').trim(); soft = cs.getPropertyValue('--soft').trim(); cover(T, ms); line(ms);
      const s = `${mm(hx >= 0 ? hx / W * t.ms : ms)} / ${mm(t.ms)}`, tm = $('.tm'); if (tm.textContent !== s) { tm.textContent = s; const b = $('.wv'); b.setAttribute('aria-valuenow', ms / 1000 | 0); b.setAttribute('aria-valuetext', mm(ms)); }
    }
    const label = () => { key = ''; const b = $('.pp'), s = !mine() ? 'play' : { play: 'pause', load: 'loading', tap: 'press play on soundcloud, bottom right', lost: `soundcloud didn't answer, retry` }[state] || 'play'; if (b.textContent !== s) b.textContent = s; b.setAttribute('aria-pressed', live()); };
    const stop = () => { if (dead) return; dead = true; subs.delete(label); removeEventListener('resize', size); };
    subs.add(label); addEventListener('resize', size); label(); $('.vz').onclick = $('.pp').onclick = () => toggle(i);
    $('.vz').onpointerenter = e => { hover = e.pointerType === 'mouse'; }; $('.vz').onpointerleave = () => { hover = false; };
    const b = $('.wv'), at01 = e => { const q = b.getBoundingClientRect(); return cl((e.clientX - q.left) / q.width, 0, .995); }, go = ms => play(i, Math.max(1, ms));
    b.onpointerdown = e => { drag = true; b.setPointerCapture(e.pointerId); hx = at01(e) * W; }; b.onpointermove = e => { if (drag || e.pointerType === 'mouse') hx = at01(e) * W; };
    b.onpointerup = e => { if (drag) { drag = false; go(at01(e) * t.ms); } if (e.pointerType !== 'mouse') hx = -1; }; b.onpointercancel = () => { drag = false; hx = -1; }; b.onpointerleave = () => { if (!drag) hx = -1; };
    b.onkeydown = e => { const d = { ArrowLeft: -5000, ArrowRight: 5000 }[e.key]; if (!d || !mine()) return; e.preventDefault(); e.stopPropagation(); go(cl(now() + d, 1, t.ms - 1000)); };
    requestAnimationFrame(draw);
  }
  return { L, mm, html, mount, toggle, play, pause, subs, get cur() { return cur; }, get state() { return state; }, now };
})();
