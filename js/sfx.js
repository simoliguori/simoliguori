/* Suoni: segnali digitali sintetizzati, una voce per logo. Acceso di base, parte dopo il primo gesto. */
const SFX = (() => {
  let ac = null, out, master, bit, on = false, live = false, lastTick = 0;
  function init() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); master = ac.createGain();
    const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), lim = ac.createDynamicsCompressor(); hp.type = 'highpass'; hp.frequency.value = 60; lp.type = 'lowpass'; lp.frequency.value = 6800; lp.Q.value = .5; lim.threshold.value = -16; lim.ratio.value = 12; lim.attack.value = .001; lim.release.value = .06;
    out.connect(hp).connect(lp).connect(lim).connect(master).connect(ac.destination); master.gain.value = LEVEL;
    const N = ac.sampleRate, d = (bit = ac.createBuffer(1, N, N)).getChannelData(0); let v = 1; for (let i = 0; i < N; i++) { if (i % 6 === 0) v = Math.random() < .5 ? 1 : -1; d[i] = v; }   /* rumore a un bit: gradini, non fruscio */
  }
  const LEVEL = .62, R = Math.random, D = [293.7, 440, 587.3, 880, 1174.7, 1760];      /* re e la: sei altezze in tutto il sito */
  const stage = (src, at, d, v, p, tail) => { /* porta: si apre e si chiude di netto. tail = unica concessione, una coda corta */
    const t = ac.currentTime + Math.max(0, at), g = ac.createGain(), s = ac.createStereoPanner(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .001); g.gain.setValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(tail ? v * .35 : 0, t + d + .003); if (tail) g.gain.linearRampToValueAtTime(0, t + d + tail);
    s.pan.value = p; src.connect(g).connect(s).connect(out); src.start(t); src.stop(t + d + tail + .01); };
  const blip = (at, f, d = .012, v = .1, p = 0, type = 'square', tail = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; stage(o, at, d, v, p, tail); };
  const bits = (at, r, d = .012, v = .1, p = 0) => { const b = ac.createBufferSource(); b.buffer = bit; b.loop = true; b.playbackRate.value = r; stage(b, at, d, v, p, 0); };   /* r alto = grana fine, r basso = grana grossa */
  const V = [
    { /* monumento: flusso di dati, una riga alla volta */
      build(T, ord) {                                                                    /* il campo di caratteri cambia 14 volte al secondo: un impulso a ogni cambio, più fitto quando è più pieno */
        const N = T * 14 | 0; for (let i = 0; i < N; i++) { const u = i / N, amb = Math.min(1, u / .1) * (1 - Math.max(0, Math.min(1, (u - .4) / .55))); if (R() < .35 + amb * .6) bits(i / 14, .7 + R() * .9, .005, .03 + amb * .035, R() * 1.4 - .7); if (R() < amb * .4) blip(i / 14 + .035, D[2 + R() * 4 | 0], .006, .025, R() * 1.4 - .7); }
        [.06, .30, .44, .56, .76, .95].forEach((x, i) => { const at = T * (ord ? ord[i] : x * .46 + .40), p = x * 1.2 - .6; bits(at, .5, .010, .12, p); blip(at + .010, D[ord ? [...ord].sort().indexOf(ord[i]) % 4 : i % 4], .030, .07, p); if (ord) for (let k = 0; k < 4; k++) bits(at + .045 + k * .042, .9 + R() * .9, .007, .055 * Math.pow(.62, k), p + (R() - .5) * .5); });   /* con ord, dopo ogni beep le briciole dell'impatto */   /* m, i, ·, r, à, i */
      },
      sat() { for (let i = 0; i < 7; i++) { bits(i * .062, [.9, .45, 1.2, .3][i % 4], .022, .15 - i * .015, i % 2 ? .5 : -.5); blip(i * .062, 146.8, .022, .10 - i * .010); } },
      jolt(n) { for (let i = 0; i < n; i++) bits(i * .07, [.8, .35, 1.1, .5][i % 4], .016, .09, [-.7, .7, -.4, .2][i % 4]); },
      burst(k) { blip(0, 146.8, .030, .12 * k); blip(.034, 110, .024, .09 * k); },
      drip() { for (let i = 0; i < 5; i++) blip(.05 * i + .012 * i * i, 587.3, .006, .05, i * .2 - .4); },
      ui() { blip(0, 587.3, .012, .055); blip(.026, 880, .012, .055); },
      tick() { blip(0, 1174.7, .007, .06); },
      /* uscire è ui al contrario; una riga che nasce; la faccia che si forma, una volta sola */
      back() { blip(0, 880, .012, .055); blip(.026, 587.3, .012, .055); },                /* uscire è ui al contrario */
      row(u, i, end) { bits(0, 1.5 - u * .5, .004, .034, i % 2 ? .35 : -.35); if (i % 2 === 0 || end) blip(.004, D[5 - Math.round(u * 3)], end ? .011 : .005, end ? .042 : .026, i % 4 ? .25 : -.25); },
      face(T) { for (let i = 0; i < 64; i++) { const u = Math.pow(R(), .8), w = 1 - u; bits(T * u * .94, 1 + R() * .6 + u * .3, .003, .018 + .030 * Math.sin(Math.PI * Math.min(1, u * 1.1)), (R() * 2 - 1) * (w * .9 + .06)); if (i % 5 === 0) blip(T * u * .94, D[2 + (u * 3.9 | 0)], .004, .022, (R() * 2 - 1) * w * .8); } blip(T * .96, 880, .010, .045); blip(T * .96 + .026, 1174.7, .012, .045); },
      /* trasloco: 18 ondate come nello shader. un bit quando partono, una nota quando si posano */
      move(T) { for (let w = 0; w < 18; w++) { const a = T * w / 17 * .5; bits(a, 1.1, .004, .05, .2); bits(a + T * .46, .55, .006, .07, -.5); if (w % 3 === 0) blip(a + T * .46, D[w / 3 | 0], .014, .04, -.5); } blip(T, 293.7, .040, .09, -.4); blip(T, 587.3, .040, .05, -.4); },
      /* visore: la testina salta traccia */
      scan(T, k = 1, up = 1) { for (let i = 0; i < 6; i++) bits(T * i / 7, up > 0 ? .4 + i * .16 : 1.3 - i * .16, .012, .09 * k, i % 2 ? .4 : -.4); blip(T * .9, up > 0 ? 880 : 440, .018, .06 * k); },
      /* la foto nasce: caratteri sparsi, poi la riga scende e aggancia */
      spawn(T) { for (let i = 0; i < 9; i++) bits(R() * T * .34, .6 + R() * .9, .005, .05, R() * 1.4 - .7); for (let i = 0; i < 12; i++) bits(T * (.26 + i / 12 * .52), 1.3 - i * .075, .006, .06, i % 2 ? .35 : -.35); blip(T * .80, 146.8, .024, .09); blip(T * .80 + .03, 587.3, .014, .05); },
      fine(T) { for (let i = 0; i < 16; i++) bits(T * i / 16, .5 + i * .05, .004, .05, i / 8 - 1); blip(T, 1174.7, .022, .06); }
    },
    { /* faglia: lo stesso segnale sdoppiato, due canali fuori passo che alla fine coincidono */
      build(T) { for (let i = 0, n = T * 12 | 0; i < n; i++) { const off = .04 * (1 - i / n); for (const p of [-.8, .8]) bits(i / 12 + (p > 0 ? off : 0), p < 0 ? .38 : .52, .008, .045 + .05 * i / n, p); } this.hit(T * .86); },
      hit(at = 0, k = 1) { bits(at, .25, .030, .16 * k); blip(at, 110, .045, .13 * k); blip(at + .05, 146.8, .020, .06 * k); },
      burst(k) { bits(0, .3, .018, .12, -.7); bits(.045, .42, .018, .12, .7); this.hit(.09, .6 + k * .3); },
      jolt(n) { for (let i = 0; i < n; i++) bits(i * .07, [.4, .25, .55, .3][i % 4], .016, .09, i % 2 ? .8 : -.8); },
      drip() { for (let i = 0; i < 6; i++) bits(.04 * i + .014 * i * i, .8, .004, .06, i % 2 ? .6 : -.6); },
      ui() { blip(0, 440, .012, .055, -.5); blip(.026, 440, .012, .055, .5); },
      tick() { blip(0, 880, .007, .06); }
    },
    { /* colatura: le colonne scendono a gradini, una nota più bassa a ogni passo */
      build(T) { for (let i = 0, n = T * 16 | 0; i < n; i++) { const u = i / n; bits(i / 16, 1.3 - u * .9, .006, .05, R() * 1.4 - .7); if (i % 4 === 0) blip(i / 16, D[5 - Math.min(5, u * 6 | 0)], .010, .04, R() - .5); } blip(T * .96, 146.8, .040, .11); },
      burst(k) { for (let i = 0; i < 4; i++) blip(i * .030, D[3 - i], .014, .07 * k, i % 2 ? .4 : -.4); bits(.12, .35, .020, .12 * k); },
      jolt(n) { for (let i = 0; i < n; i++) bits(i * .07, 1.1 - (i % 4) * .22, .014, .085, [-.7, .7, -.4, .2][i % 4]); },
      drip() { for (let i = 0; i < 6; i++) blip(i * .075, D[5 - i], .007, .04, i * .16 - .4); },
      ui() { blip(0, 880, .012, .055); blip(.026, 587.3, .012, .055); },
      tick() { blip(0, 1174.7, .007, .06); }
    }
  ];
  /* ---------- sotto il vetro ---------- */
  const buzz = (at, d, v, hz, f0, f1, p = 0, rough = 28) => { /* scarica elettrica: solo armoniche alte, filtrate strette e spezzettate. niente fondo, altrimenti sembra altro */
    const t = ac.currentTime + at, o = ac.createOscillator(), q = ac.createOscillator(), b = ac.createBiquadFilter(), h = ac.createBiquadFilter(), g = ac.createGain(), am = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), s = ac.createStereoPanner();
    o.type = q.type = 'sawtooth'; o.frequency.value = hz; q.frequency.value = hz * 1.0137; b.type = 'bandpass'; b.Q.value = 2.2; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); h.type = 'highpass'; h.frequency.value = 420;
    l.type = 'square'; l.frequency.setValueAtTime(rough, t); l.frequency.linearRampToValueAtTime(rough * .35, t + d); lg.gain.value = .45; am.gain.value = .55; l.connect(lg).connect(am.gain); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.setValueAtTime(v, t + d * .18); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.pan.value = p;
    o.connect(b); q.connect(b); b.connect(h).connect(am).connect(g).connect(s).connect(out); for (const n of [o, q, l]) { n.start(t); n.stop(t + d + .02); } };
  Object.assign(V[0], {
    /* ogni colpo: schegge, scarica, e un inceppo digitale che si fa più lungo e più rotto man mano che il vetro cede */
    crack(n) { const k = n / 10, p = R() * .8 - .4; for (let i = 0, m = 7 + n * 3; i < m; i++) { const at = Math.pow(R(), 1.8) * (.10 + k * .24); blip(at, 2400 + R() * 3600, .002 + R() * .002, .045 + .035 * k, R() * 1.6 - .8, 'triangle'); if (i % 3 === 0) bits(at, 1.6 + R(), .003, .07 + .06 * k, R() * 1.6 - .8); }
      bits(0, .22, .014 + .012 * k, .14 + .08 * k, p); { const g = 3 + (n * .7 | 0), w = .034 - .012 * k, r = .35 + R() * .5; for (let i = 0; i < g; i++) { bits(.05 + i * w, r * [1, 1, .5, 2][R() * 4 | 0], w * .5, (.075 + .06 * k) * (1 - i / g * .6), i % 2 ? .7 : -.7); if (i % 2) blip(.05 + i * w, D[R() * 4 | 0] * 2, w * .35, .03 + .03 * k, i % 4 ? .5 : -.5); } }
      buzz(.012, .28 + k * .32, .26 + .18 * k, 110, 2800, 1300 - k * 500, p, 34 + R() * 14); buzz(.22, .7 + k * .8, .06 + .06 * k, 110, 1700, 3200, -p, 17 + R() * 8); },
    /* lo schermo muore: colpo secco, i ripple (schegge e inceppi), le lastre, il segnale che rallenta come un buffer bloccato, il tubo che si spegne, e una caduta sul la del bordone che sta per cominciare */
    shatter() { const t = ac.currentTime + .005;
      bits(0, .16, .045, .30); blip(0, 110, .05, .22, 0, 'square', .08); blip(.052, 73.4, .06, .18, 0, 'square', .10);
      for (let i = 0; i < 90; i++) { const at = Math.pow(R(), 1.6) * 1.5; blip(at, 1400 + R() * 5000, .002 + R() * .004, .06 * (1 - at * .5), R() * 1.8 - .9, 'triangle'); if (i % 4 === 0) bits(at, 1.1 + R() * 1.2, .006, .12 * (1 - at * .5), R() * 1.8 - .9); }
      for (let i = 0; i < 11; i++) bits(.10 + i * .05, [.5, .5, .25, 1, .18][i % 5], .022, .17 * (1 - i / 13), i % 2 ? .8 : -.8);
      for (let i = 0, at = .62, g = .05; i < 11; i++, at += g, g *= 1.2) { bits(at, .5 * Math.pow(.84, i), .018 + i * .004, .15 * (1 - i / 14), i % 2 ? .6 : -.6); blip(at, 587.3 * Math.pow(.84, i), .010, .06 * (1 - i / 13), i % 2 ? -.5 : .5); }
      for (let i = 0; i < 16; i++) { const at = i < 7 ? R() * .03 : .1 + Math.pow(R(), 1.3) * 1.1, hz = 1900 + R() * 5600, d = .12 + R() * .5, o = ac.createOscillator(), g = ac.createGain(), s = ac.createStereoPanner(); o.frequency.value = hz; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.075 * (1 - at * .5), t + at + .002); g.gain.exponentialRampToValueAtTime(.0003, t + at + d); s.pan.value = R() * 1.8 - .9; o.connect(g).connect(s).connect(master); o.start(t + at); o.stop(t + at + d + .02); }   /* le lastre che suonano */
      buzz(0, 1.5, .42, 110, 3600, 480, 0, 46);
      const fall = (f0, f1, v, at, d, type) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + d); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + .02); g.gain.setValueAtTime(v, t + at + d * .35); g.gain.exponentialRampToValueAtTime(.0005, t + at + d); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + d + .02); };
      fall(6200, 90, .035, .02, 1.3, 'triangle'); fall(220, 55, .42, 0, 2.6, 'sine'); },
    mend(T) { for (let i = 0, n = 6 + T * 14 | 0; i < n; i++) blip(T * i / n, 1500 + 2600 * i / n + R() * 500, .003, .030, R() * 1.2 - .6, 'triangle'); buzz(0, T + .1, .05, 110, 900, 2600, 0, 12); blip(T, 880, .010, .035); },
    rebuild(T) { for (let i = 0; i < 40; i++) { const u = Math.sqrt(R()); blip(T * u, 1400 + R() * 4000, .003, .04 * u, R() * 1.4 - .7, 'triangle'); } buzz(0, T, .10, 110, 700, 3000, 0, 14); blip(T, 587.3, .016, .06); blip(T + .03, 880, .016, .06); }
  });
  /* bordone: la e mi, coppie appena scordate che battono piano, un soffio che gira. sotto ogni accordo di "i love you" resta consonante */
  let dr = null;
  function droneOn(T = 5) { if (!on || !live || dr) return; init(); const t = ac.currentTime, g = ac.createGain(), lp = ac.createBiquadFilter(), N = []; lp.type = 'lowpass'; lp.frequency.value = 170; lp.Q.value = 1.1; lp.frequency.setTargetAtTime(430, t, T); g.gain.value = 0; g.gain.setTargetAtTime(.30, t, T * .45); lp.connect(g).connect(master);
    const lfo = (f, k, dst) => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f; a.gain.value = k; o.connect(a).connect(dst); o.start(t); N.push(o); }; lfo(.047, 130, lp.frequency);
    for (const [f, v, ty, p] of [[55, .34, 'sine', 0], [55.21, .20, 'sawtooth', -.5], [54.86, .20, 'sawtooth', .5], [82.5, .17, 'sawtooth', .3], [82.27, .15, 'triangle', -.3], [110.3, .16, 'sawtooth', -.7], [109.8, .16, 'sawtooth', .7], [164.9, .09, 'sawtooth', .2], [220.4, .05, 'sawtooth', -.2]]) { const o = ac.createOscillator(), a = ac.createGain(), s = ac.createStereoPanner(); o.type = ty; o.frequency.value = f; a.gain.value = v; s.pan.value = p; lfo(.03 + R() * .07, v * .55, a.gain); lfo(.05 + R() * .1, f * .0016, o.frequency); o.connect(a).connect(s).connect(lp); o.start(t); N.push(o); }
    { const b = ac.createBufferSource(), d = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), c = d.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = R() * 2 - 1; b.buffer = d; b.loop = true; const f = ac.createBiquadFilter(), a = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 5; a.gain.value = .045; lfo(.031, 260, f.frequency); lfo(.073, .03, a.gain); b.connect(f).connect(a).connect(g); b.start(t); N.push(b); }
    dr = { g, lp, N }; }
  const droneTone = (f, v, T) => { if (dr) { const t = ac.currentTime; dr.lp.frequency.setTargetAtTime(f, t, T); dr.g.gain.setTargetAtTime(v, t, T); } };
  function droneOff(T = 1.2) { if (!dr) return; const d = dr, t = ac.currentTime; dr = null; d.g.gain.cancelScheduledValues(t); d.g.gain.setTargetAtTime(0, t, T / 4); for (const n of d.N) n.stop(t + T + .3); setTimeout(() => d.g.disconnect(), (T + .5) * 1000); }

  /* la voce che scrive: le stesse tre del sito, portate qui così come sono */
  let love = null, loveStep = 0;
  const env = (n, v, at, d, t) => { n.gain.setValueAtTime(.0001, t); n.gain.exponentialRampToValueAtTime(v, t + at); n.gain.exponentialRampToValueAtTime(.0001, t + d); };
  const CH = [[220, 261.63, 329.63], [174.61, 220, 349.23], [261.63, 329.63, 392], [196, 246.94, 392], [220, 261.63, 329.63], [164.81, 196, 329.63], [174.61, 220, 349.23], [196, 246.94, 392], [220, 293.66, 329.63], [261.63, 329.63, 392]];
  const voice = {
    soft(cp, u, ask) { if (cp <= 32 || R() > .78) return; const t = ac.currentTime, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = R() < .5 ? 'sine' : 'triangle'; const b = (180 + (cp % 90) * 2.2 + R() * 140) * (ask ? 1 + Math.max(0, u - .7) * .75 : 1), d = .05 + R() * .06; o.frequency.setValueAtTime(b, t); o.frequency.exponentialRampToValueAtTime(b * (.55 + R() * .35), t + .08); f.type = 'lowpass'; f.frequency.value = 1600 + R() * 700; f.Q.value = 1.4; env(g, .22, .006, d, t); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + d + .02); },
    mono(cp) { if (cp <= 32 || R() > .82) return; const t = ac.currentTime, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), b = 168 + R() * 6; o.type = 'triangle'; o.frequency.setValueAtTime(b, t); o.frequency.exponentialRampToValueAtTime(b * .95, t + .08); f.type = 'lowpass'; f.frequency.value = 1300; env(g, .34, .006, .06, t); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + .08); },
    love(ch, first) {
      const t = ac.currentTime; if (first) { loveStep = 0; if (love) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = love; g.gain.value = .5; s.connect(g).connect(master); s.start(t); } }
      const C = CH[Math.min(loveStep++, 9)]; C.forEach((hz, i) => { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = hz * (1 + (i - 1) * .003); f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(2200, t); f.frequency.exponentialRampToValueAtTime(600, t + 1.6); env(g, .24 - i * .038, .02, 1.7, t); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + 1.8); });
      { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = C[2] * 4 + (R() - .5) * 6; env(g, .07, .1, 1.2, t); o.connect(g).connect(master); o.start(t); o.stop(t + 1.3); }
      if (ch === ' ') return; { const n = ac.sampleRate * .9 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let k = 0; k < n; k++) d[k] = (R() * 2 - 1) * (1 - k / n); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1800 + R() * 800; f.Q.value = 2.5; env(g, .056, .05, .85, t); s.connect(f).connect(g).connect(master); s.start(t); }
      if (R() > .7) return; const o = ac.createOscillator(), m = ac.createGain(), hz = 140 + (ch.charCodeAt(0) % 10) * 6 + R() * 28, d = .09 + R() * .12; o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, t); o.frequency.linearRampToValueAtTime(hz * (.85 + R() * .3), t + .12); for (const [F, k] of [[700, 1], [1220, .65], [2600, .28]]) { const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = F; f.Q.value = 8; g.gain.value = k; o.connect(f).connect(g).connect(m); } env(m, .55, .012, d, t); m.connect(master); o.start(t); o.stop(t + d + .02); }
  };
  /* tasti a membrana, campioni e fanfara del controller: quelli del sito */
  const keys = {}, tone = (ty, f, at, v, d, rise = .01) => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = ty; if (f.length) { o.frequency.setValueAtTime(f[0], t); o.frequency.linearRampToValueAtTime(f[1], t + f[2]); } else o.frequency.value = f; env(g, v, rise, d, t); o.connect(g).connect(master); o.start(t); o.stop(t + d + .02); };
  Object.assign(voice, {
    press(k) { tone('sine', [135, 78, .04], 0, .40, .068, .006); tone('triangle', [1100, 520, .014], 0, .09, .022, .002); if (keys[k]) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = keys[k]; g.gain.value = .42; s.connect(g).connect(master); s.start(); } },
    lift() { tone('sine', [155, 95, .024], 0, .20, .038, .004); },
    jingle() { [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone('square', f, i * .11, .22, .18)); [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(i ? 'sine' : 'triangle', f, .6, .22 - i * .025, 1.6, .04)); }
  });
  const padLoad = (u, L) => { if (!on) return; init(); for (const k of L) if (!keys[k]) fetch(u + k + '.wav').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { keys[k] = b; }).catch(() => {}); };
  const say = (k, ...a) => { if (on && live && ac && ac.state === 'running') voice[k](...a); };
  const loveLoad = u => { if (love || !on) return; init(); fetch(u).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { love = b; }).catch(() => {}); };
  return {
    droneOn, droneOff, droneTone, say, loveLoad, padLoad,
    duck: false,   /* mentre suona un brano l'interfaccia sta zitta */
    get on() { return on; },
    set(v) { on = v; if (on && live) init(); if (master) master.gain.setTargetAtTime(on ? LEVEL : 0, ac.currentTime, .02); },
    prepare() { if (on) init(); },
    /* pronto = l'audio scorre davvero: l'intro aspetta questo, così suono e immagine partono insieme */
    async ready() { this.unlock(); if (!on) return; const t = ac.currentTime, end = performance.now() + 1500; while (performance.now() < end && !(ac.state === 'running' && ac.currentTime > t)) await new Promise(r => setTimeout(r, 12)); },
    unlock() { live = true; if (!on) return; init(); if (ac.state !== 'running') ac.resume(); },
    play(m, what, ...a) { if (!on || !live || this.duck && /^(tick|ui|back|row|face|jolt|burst|drip|spawn|fine|scan|crack|mend)$/.test(what)) return; if (what === 'tick') { const n = performance.now(); if (n - lastTick < 45) return; lastTick = n; } init(); const go = () => (V[m][what] ? V[m] : V[0])[what](...a); if (ac.state === 'running') go(); else ac.resume().then(go, () => {}); }
  };
})();
