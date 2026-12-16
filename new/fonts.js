/* Font: MS Gothic. c'è solo su Windows e non si può distribuire: altrove arriva BIZ UDGothic (libero, stesse larghezze).
   il serpente e il logo si riscrivono con lo stesso font appena è pronto */
{
  const win = /Windows/.test(navigator.userAgent), n = win ? 'MS Gothic' : 'BIZ UDGothic', go = async () => { try { await Promise.all([400, 700].map(w => document.fonts.load(`${w} 12px "${n}"`, 'aàri·@#'))); } catch (e) {} self.FACE = n; if (GLX) GLX.size(); };
  self.FONTS = win ? go() : new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.onload = () => go().then(ok); l.onerror = ok; l.href = 'https://fonts.googleapis.com/css2?family=BIZ+UDGothic:wght@400;700&display=swap'; document.head.append(l); });
}
