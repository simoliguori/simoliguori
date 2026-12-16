/* Font: si scelgono dalla riga in basso, la scelta resta salvata. ?font=nome apre la pagina già con quello, per mandarlo a qualcuno.
   A parte JetBrains sono nati giapponesi: il latino è largo mezzo carattere, quindi a parità di ingombro va un po' più grande. */
{
  const q = new URLSearchParams(location.search), F = {
    jetbrains: ['JetBrains Mono', 11, 12], dotgothic: ['DotGothic16', 13, 14], kosugi: ['Kosugi', 12.5, 14], mincho: ['BIZ UDMincho', 13, 14], stick: ['Stick', 12.5, 14],
    msgothic: ['MS Gothic', 12, 14, 1]   /* quello vero: c'è solo sui computer Windows, non si può distribuire */
  };
  if (!/Windows/.test(navigator.userAgent)) delete F.msgothic;
  const set = document.querySelector('#set'), box = document.createElement('div'), root = document.documentElement, small = matchMedia('(max-width:760px)'); let now = 'jetbrains', css = null, kept = null;
  try { kept = localStorage.getItem('mirai-font'); } catch (e) {}
  root.classList.add('faces'); box.className = 'fc'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Font');
  /* i font di prova si scaricano solo quando se ne sceglie uno */
  const sheet = () => css || (css = new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.onload = l.onerror = ok; l.href = 'https://fonts.googleapis.com/css2?' + Object.values(F).filter(f => !f[3] && f[0] !== 'JetBrains Mono').map(f => 'family=' + f[0].replace(/ /g, '+')).join('&') + '&display=swap'; document.head.append(l); }));
  const use = async k => {
    now = k; const [n, d, m, own] = F[k]; for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.face === k);
    if (!own && k !== 'jetbrains') await sheet(); try { await Promise.all([400, 700].map(w => document.fonts.load(`${w} 12px "${n}"`, 'aàri·@#'))); } catch (e) {} if (now !== k) return;
    root.style.setProperty('--face', `"${n}"`); root.style.setProperty('--fs', (small.matches ? m : d) + 'px'); self.FACE = n; if (GLX) GLX.size();   /* anche il serpente e il logo si riscrivono con lo stesso font */
  };
  for (const k in F) { const b = document.createElement('button'); b.dataset.face = k; b.textContent = k; b.onclick = () => { use(k); SFX.play(0, 'ui'); try { localStorage.setItem('mirai-font', k); } catch (e) {} if (q.has('font')) history.replaceState(null, '', '?font=' + k); }; box.append(b); }
  set.prepend(box); small.addEventListener('change', () => use(now)); const k = [q.get('font'), kept].find(k => F[k]) || 'jetbrains'; k === 'jetbrains' ? box.firstChild.setAttribute('aria-pressed', true) : use(k);
}
