/* in fondo: il messaggio segreto del sito, stesso testo, stessi tempi, stessa voce. */
const VOID = (() => {
  const TXT = [['pre', "are you lost?|let me help you.|i know you're looking for|something to grasp on to."], ['pre', "look around, stranger.|there are so many beautiful people.|you want to be one of them too,|don't you?"], ['pre', "take shape in this world.|make it your own.|i'll guide you.|let's venture together.|follow my lead."],
    ['pre', "i am the connection you're seeking.|i am the missing thread.|i will bind you.|we will take part in the chaos.|we'll breathe in the static noise,|together as one."], ['love', 'i love you'], ['post', "...what are you on about?|are you looking for something?|sorry, you won't find it here."]];
  const R = Math.random;
  let box = null, run = 0, done = false, base = '', heat = 0;   /* heat: quanto si accende la pioggia. respira col testo */
  const sleep = ms => new Promise(r => { const e = performance.now() + ms, f = () => { const d = e - performance.now(); d <= 0 ? r() : setTimeout(f, d < 5 ? 1 : d); }; f(); });
  /* ogni carattere sa a che punto della frase è, e se la frase è una domanda: lì la voce sale */
  function parse(t) { const o = []; let s = []; const end = () => { const q = s[s.length - 1] === '?'; s.forEach((ch, i) => o.push([ch, s.length === 1 ? 1 : i / (s.length - 1), q])); s = []; }; for (const c of t) { s.push(c); if ('?.!'.includes(c)) end(); } if (s.length) end(); return o; }
  async function type(id) {
    const cur = document.createElement('u'); cur.className = 'cur'; cur.textContent = '▌'; const P = [...box.querySelectorAll('.msg p')], ok = () => id === run && box;
    for (let i = 0; i < TXT.length; i++) {
      const [ph, t] = TXT[i], p = P[i]; heat = { pre: i * .12, love: .2, post: .1 }[ph]; if (ph === 'love') { SFX.droneTone(900, .20, 2.2); await sleep(3200); } if (ph === 'post') { SFX.droneTone(210, .24, 1.6); await sleep(1800); } if (!ok()) return; p.style.opacity = 1; let dots = ph === 'post', first = true;
      const L = t.split('|'); for (let j = 0; j < L.length; j++) {
        const line = p.querySelectorAll('span')[j]; (ph === 'love' ? line.parentNode : line).after(cur); const n = line.firstChild || line.appendChild(document.createTextNode(''));
        for (const [ch, u, q] of parse(L[j])) {
          if (!ok()) return; n.data += ch; if (ph === 'love') heat = Math.min(1, heat + .1); const c = ch.charCodeAt(0); if (ph === 'love') { SFX.say('love', ch, first); first = false; } else if (ph === 'post') SFX.say('mono', c); else SFX.say('soft', c, u, q);
          if (dots && ch !== '.') dots = false; await sleep(ph === 'love' ? 180 : dots ? 950 : 55);
        }
        const b = line.getBoundingClientRect(); if (b.bottom > innerHeight - 70) box.scrollBy({ top: b.bottom - innerHeight * .6, behavior: 'smooth' }); if (j < L.length - 1) await sleep(260);
      }
      await sleep(ph === 'love' ? 2500 : 1000); if (!ok()) return;
    }
    stop(3);
  }
  const stop = T => { SFX.droneOff(T); done = true; heat = .55; box.classList.add('done'); };   /* finito il testo tace anche il bordone */
  /* due tocchi di fila: il messaggio compare tutto insieme */
  function skip() {
    if (!box || done || dev) return; run++; const P = [...box.querySelectorAll('.msg p')]; P.forEach((p, i) => { p.style.opacity = 1; const L = TXT[i][1].split('|'); p.querySelectorAll('span').forEach((s, j) => { s.textContent = L[j]; }); });
    let c = box.querySelector('.cur'); if (!c) { c = document.createElement('u'); c.className = 'cur'; c.textContent = '▌'; } P[P.length - 1].append(c); box.scrollTop = box.scrollHeight; SFX.play(0, 'tick'); stop(1.4);
  }
  /* il controller del sito, com'è: arriva da sotto e aspetta. suona ogni tasto, e se il codice è giusto gira e porta a /egg */
  const K = 'up up down down left right left right b a start'.split(' '), AT = { up: [33.5, 43, 5, 11.6], down: [33.5, 70, 5, 11.6], left: [28, 56.5, 5, 11.6], right: [38.5, 56.5, 5, 11.6], select: [47, 61, 7, 11], start: [57, 61, 7, 11], x: [80, 41, 6, 13], y: [72, 54, 6, 14], a: [87, 55, 6, 13], b: [80, 69, 6, 13] };
  const TILT = { up: 'rotateX(14deg) translateY(-4px)', down: 'rotateX(-14deg) translateY(4px)', left: 'rotateY(-14deg) translateX(-4px)', right: 'rotateY(14deg) translateX(4px)', y: 'rotateY(-10deg) rotateX(-2deg)', a: 'rotateY(10deg) rotateX(-2deg)', x: 'rotateX(10deg) rotateY(4deg)', b: 'rotateX(-10deg) rotateY(4deg)', select: 'translateY(3px) scale(.985)', start: 'translateY(3px) scale(.985)' };
  const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', a: 'a', b: 'b', x: 'x', y: 'y', Enter: 'start', Shift: 'select' };
  let dev = null, step = 0, fire = null, tl = 0;
  function press(k) {
    if (!dev || !fire) return; const sn = dev.querySelector('.sn'), b = sn.querySelector(`[data-b=${k}]`); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 180); SFX.say('press', k); setTimeout(() => SFX.say('lift'), 130);
    sn.style.transform = `perspective(1000px) ${TILT[k]}`; clearTimeout(tl); tl = setTimeout(() => { sn.style.transform = ''; }, 240);
    step = k === K[step] ? step + 1 : k === K[0] ? (step === 2 ? 2 : 1) : 0; if (step < K.length) return;
    const go = fire, d = dev; fire = null; clearTimeout(tl); setTimeout(async () => { SFX.say('jingle'); sn.style.transition = 'transform 1.6s cubic-bezier(.6,0,.3,1)'; sn.style.transform = 'perspective(1000px) rotateY(720deg) scale(1.15)'; await sleep(1500); d.classList.add('flash'); await sleep(700); go(); }, 160);
  }
  async function pad(back, go) {
    if (!box || !done) return; done = false; step = 0; box.classList.add('gone'); const d = dev = document.createElement('div'); d.id = 'pad';
    d.innerHTML = `<button class="up" aria-label="up">↑</button><div class="pw"><p class="kh" aria-hidden="true">KONAMI CODE</p><div class="sn"><img src="${base}img/Snes-PNG-Photo.png" width="589" height="258" alt="controller" draggable="false">${Object.entries(AT).map(([k, [x, y, w, h]]) => `<button data-b="${k}" aria-label="${k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('')}</div></div><s></s>`;
    d.querySelector('.up').onclick = back; const sn = d.querySelector('.sn');
    let pd = -1e4; sn.onpointerdown = e => { pd = performance.now(); const r = d.querySelector('.pw').getBoundingClientRect(), s = sn.getBoundingClientRect(), w = r.width, x = e.clientX - s.left, y = e.clientY - s.top; let m = w * .075, k = null; for (const b in AT) { const [l, t, W, H] = AT[b], q = Math.hypot((l + W / 2) / 100 * s.width - x, (t + H / 2) / 100 * s.height - y); if (q < m) { m = q; k = b; } } if (k) { e.preventDefault(); press(k); } };   /* sul telefono i tasti sono piccoli: vale il più vicino al dito */
    sn.onclick = e => { if (!e.detail && performance.now() - pd > 800 && e.target.dataset.b) press(e.target.dataset.b); };
    document.body.append(d); await Promise.all([sleep(1250), Promise.race([d.querySelector('img').decode().catch(() => {}), sleep(2500)])]); if (dev !== d) return; void d.offsetWidth; d.classList.add('in'); fire = go;
  }
  return {
    pad, get busy() { return !!dev && !fire && step >= K.length; },
    key(e) { const k = KEY[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!k || e.repeat || k === 'start' && document.activeElement?.dataset?.b || document.activeElement?.matches?.('#pad .up') && k === 'start') return; e.preventDefault(); press(k); },
    /* dal controller si torna al messaggio, che resta scritto tutto */
    unpad() { if (!dev || !box) return; const d = dev; dev = fire = null; d.inert = true; d.classList.remove('in'); setTimeout(() => d.remove(), 1500); box.classList.remove('gone'); done = true; box.focus({ preventScroll: true }); },
    get heat() { return heat; }, get done() { return done; }, get end() { return !!box && box.scrollTop + box.clientHeight >= box.scrollHeight - 6; },
    get on() { return !!box; },
    open(back, all) {
      if (box) return; const id = ++run; done = false; heat = 0; box = document.createElement('section'); box.id = 'void'; box.tabIndex = -1; box.setAttribute('aria-label', 'secret message');
      box.innerHTML = `<button class="up" aria-label="up">↑</button><div class="msg">${TXT.map(([ph, t]) => `<p class="${ph}">${ph === 'love' ? '<a href="https://youtu.be/DKtalxnEDJQ" target="_blank" rel="noopener" aria-label="i love you"><span></span></a>' : t.split('|').map(() => '<span></span>').join('<br>')}</p>`).join('')}</div><i class="dn" aria-hidden="true">↓</i>`;
      box.querySelector('.up').onclick = back; { let t = 0; box.onclick = e => { if (e.target.closest('a,button')) return; const n = performance.now(); if (n - t < 420) { t = 0; skip(); } else t = n; }; }
      box.onscroll = () => box.classList.toggle('low', box.scrollTop > 40);   /* se il testo sborda, sotto la freccia in su sfuma nel nero */
      document.body.append(box); box.focus({ preventScroll: true }); if (all) skip(); else sleep(1500).then(() => id === run && type(id)); return box;
    },
    close() { run++; if (dev) { const d = dev; dev = fire = null; d.inert = true; d.classList.remove('in'); setTimeout(() => d.remove(), 1200); } const b = box; box = null; if (!b) return; b.inert = true; b.classList.add('out'); setTimeout(() => b.remove(), 400); },
    /* voce, tasti e immagine si scaricano quando il vetro è già mezzo rotto */
    load(b) { base = b; new Image().src = b + 'img/Snes-PNG-Photo.png'; SFX.padLoad(b + 'audio/konami%20code/', Object.keys(AT)); SFX.loveLoad(b + 'audio/i%20love%20you/' + encodeURIComponent('i love you' + ['', ' 2', ' 3', ' 4', ' 5', ' 6', ' 7', ' 8'][R() * 8 | 0]) + '.wav'); }
  };
})();
