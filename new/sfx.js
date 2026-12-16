/* Suoni: segnali digitali sintetizzati, una voce per logo. Acceso di base, parte dopo il primo gesto. */
const SFX = (() => {
  let ac = null, out, master, bit, on = false, live = false, lastTick = 0;
  function init() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); master = ac.createGain();
    const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), lim = ac.createDynamicsCompressor(); hp.type = 'highpass'; hp.frequency.value = 240; lp.type = 'lowpass'; lp.frequency.value = 6800; lp.Q.value = .5; lim.threshold.value = -16; lim.ratio.value = 12; lim.attack.value = .001; lim.release.value = .06;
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
      build(T) {                                                                         /* il campo di caratteri cambia 14 volte al secondo: un impulso a ogni cambio, più fitto quando è più pieno */
        const N = T * 14 | 0; for (let i = 0; i < N; i++) { const u = i / N, amb = Math.min(1, u / .1) * (1 - Math.max(0, Math.min(1, (u - .4) / .55))); if (R() < .35 + amb * .6) bits(i / 14, .7 + R() * .9, .005, .03 + amb * .035, R() * 1.4 - .7); if (R() < amb * .4) blip(i / 14 + .035, D[2 + R() * 4 | 0], .006, .025, R() * 1.4 - .7); }
        [.06, .30, .44, .56, .76, .95].forEach((x, i) => { const at = T * (x * .46 + .40), p = x * 1.2 - .6; bits(at, 1.1, .006, .08, p); blip(at + .008, D[1 + i % 4], .014, .05, p); });   /* m, i, ·, r, à, i */
      },
      sat() { for (let i = 0; i < 7; i++) { bits(i * .062, [1.2, .9, 1.5, 1.0][i % 4], .008, .09 - i * .010, i % 2 ? .5 : -.5); blip(i * .062, D[4 - i % 3], .007, .055 - i * .006, i % 2 ? -.4 : .4); } },
      jolt(n) { for (let i = 0; i < n; i++) bits(i * .07, [1.2, .85, 1.5, 1.0][i % 4], .007, .07, [-.7, .7, -.4, .2][i % 4]); },
      burst(k) { blip(0, 587.3, .010, .07 * k); blip(.024, 440, .012, .06 * k); },
      drip() { for (let i = 0; i < 5; i++) blip(.05 * i + .012 * i * i, 587.3, .006, .05, i * .2 - .4); },
      ui() { blip(0, 587.3, .012, .055); blip(.026, 880, .012, .055); },
      tick() { blip(0, 1174.7, .007, .06); },
      back() { blip(0, 880, .012, .055); blip(.026, 587.3, .012, .055); },                /* uscire è ui al contrario */
      /* trasloco: 18 ondate come nello shader. un bit quando partono, una nota quando si posano */
      move(T) { for (let w = 0; w < 18; w++) { const a = T * w / 17 * .5; bits(a, 1.1, .004, .05, .2); bits(a + T * .46, .9, .005, .05, -.5); if (w % 3 === 0) blip(a + T * .46, D[w / 3 | 0], .014, .04, -.5); } blip(T, 587.3, .014, .06, -.4); blip(T + .026, 880, .014, .05, -.4); },
      /* una riga che nasce: un granello, e una nota che scende insieme alla lista. l'ultima si posa */
      row(u, i, end) { bits(0, 1.5 - u * .5, .004, .034, i % 2 ? .35 : -.35); if (i % 2 === 0 || end) blip(.004, D[5 - Math.round(u * 3)], end ? .011 : .005, end ? .042 : .026, i % 4 ? .25 : -.25); },
      /* la faccia si forma, una volta sola: granelli sparsi ai lati che si infittiscono, si stringono al centro e si posano */
      face(T) { for (let i = 0; i < 64; i++) { const u = Math.pow(R(), .8), w = 1 - u; bits(T * u * .94, 1 + R() * .6 + u * .3, .003, .018 + .030 * Math.sin(Math.PI * Math.min(1, u * 1.1)), (R() * 2 - 1) * (w * .9 + .06)); if (i % 5 === 0) blip(T * u * .94, D[2 + (u * 3.9 | 0)], .004, .022, (R() * 2 - 1) * w * .8); } blip(T * .96, 880, .010, .045); blip(T * .96 + .026, 1174.7, .012, .045); },
      /* visore: la testina salta traccia */
      scan(T, k = 1, up = 1) { for (let i = 0; i < 6; i++) bits(T * i / 7, up > 0 ? .8 + i * .12 : 1.4 - i * .12, .006, .07 * k, i % 2 ? .4 : -.4); blip(T * .9, up > 0 ? 880 : 440, .018, .06 * k); },
      /* la foto nasce: caratteri sparsi, poi la riga scende e aggancia */
      spawn(T) { for (let i = 0; i < 9; i++) bits(R() * T * .34, .6 + R() * .9, .005, .05, R() * 1.4 - .7); for (let i = 0; i < 12; i++) bits(T * (.26 + i / 12 * .52), 1.3 - i * .075, .006, .06, i % 2 ? .35 : -.35); blip(T * .80, 587.3, .012, .055); blip(T * .80 + .026, 880, .012, .05); },
      fine(T) { for (let i = 0; i < 16; i++) bits(T * i / 16, .8 + i * .05, .004, .045, i / 8 - 1); blip(T, 1174.7, .022, .06); }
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
  return {
    duck: false,   /* mentre suona un brano l'interfaccia sta zitta */
    get on() { return on; },
    set(v) { on = v; if (on && live) init(); if (master) master.gain.setTargetAtTime(on ? LEVEL : 0, ac.currentTime, .02); },
    prepare() { if (on) init(); },
    /* pronto = l'audio scorre davvero: l'intro aspetta questo, così suono e immagine partono insieme */
    async ready() { this.unlock(); if (!on) return; const t = ac.currentTime, end = performance.now() + 1500; while (performance.now() < end && !(ac.state === 'running' && ac.currentTime > t)) await new Promise(r => setTimeout(r, 12)); },
    unlock() { live = true; if (!on) return; init(); if (ac.state !== 'running') ac.resume(); },
    play(m, what, ...a) { if (!on || !live || this.duck && /^(tick|ui|back|row|face|jolt|burst|drip|spawn|fine|scan)$/.test(what)) return; if (what === 'tick') { const n = performance.now(); if (n - lastTick < 45) return; lastTick = n; } init(); const go = () => (V[m][what] ? V[m] : V[0])[what](...a); if (ac.state === 'running') go(); else ac.resume().then(go, () => {}); }
  };
})();
