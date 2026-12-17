/* Font: MS Gothic. c'è solo su Windows e non si può distribuire: altrove arriva DotGothic16 (libero, OFL): stesso scheletro a pixel, nitido a 16px, la misura dei telefoni.
   il serpente e il logo si riscrivono con lo stesso font appena è pronto */
{
  const win = /Windows/.test(navigator.userAgent), n = win ? 'MS Gothic' : 'DotGothic16';
  if (!win) { document.documentElement.style.setProperty('--face', n); document.documentElement.classList.add('dot'); }
  self.FONTS = (async () => { try { await Promise.all([400, 700].map(w => document.fonts.load(`${w} 12px "${n}"`, 'aàri·@#'))); } catch (e) {} self.FACE = n; if (GLX) GLX.size(); })();
}
