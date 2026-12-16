/* Prova dei font: si accende solo aprendo la pagina con ?font, oppure ?font=nome per partire da uno.
   Sono font nati giapponesi: il latino è largo mezzo carattere, quindi a parità di ingombro va un po' più grande di JetBrains. */
{
  const q = new URLSearchParams(location.search), F = {
    jetbrains: ['JetBrains Mono', 11, 12], dotgothic: ['DotGothic16', 13, 14], kosugi: ['Kosugi', 12.5, 14], mincho: ['BIZ UDMincho', 13, 14], stick: ['Stick', 12.5, 14],
    msgothic: ['MS Gothic', 12, 14, 1]   /* quello vero: c'è solo sui computer Windows, non si può distribuire */
  };
  if (q.has('font')) {
    const set = document.querySelector('#set'), box = document.createElement('div'), root = document.documentElement; root.classList.add('faces'); box.className = 'fc'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Font');
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + Object.values(F).filter(f => !f[3] && f[0] !== 'JetBrains Mono').map(f => 'family=' + f[0].replace(/ /g, '+')).join('&') + '&display=swap'; document.head.append(l);
    const small = matchMedia('(max-width:760px)'); let now;
    const use = k => {
      now = k; const [n, d, m] = F[k]; root.style.setProperty('--face', `"${n}"`); root.style.setProperty('--fs', (small.matches ? m : d) + 'px'); self.FACE = n;
      for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.face === k); history.replaceState(null, '', '?font=' + k);
      document.fonts.load(`700 12px "${n}"`, 'aàri·@#').then(() => { if (now === k && GLX) GLX.size(); });   /* anche il serpente e il logo si riscrivono con lo stesso font */
    };
    for (const k in F) { const b = document.createElement('button'); b.dataset.face = k; b.textContent = k; b.onclick = () => { use(k); SFX.play(0, 'ui'); }; box.append(b); }
    set.prepend(box); small.addEventListener('change', () => use(now)); const k = F[q.get('font')] ? q.get('font') : 'dotgothic'; use(k); l.onload = () => use(now);
  }
}
