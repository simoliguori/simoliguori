/* La testa: nuvola di punti scolpita dalla profondità delle foto, in testa.js, caricata quando si apre about. le altre versioni stanno nell'archivio delle grafiche, non nel sito.
   Per un modello 3D vero basta passare a GLX.setHead gli stessi due array:
   pos = [x, y, z, scuro 0..1 (negativo = capello che non copre)] e aux = [nx, ny, nz, casuale 0..1], occhi in (±0.3, 0, 0.7). */
const HEADF = { clean: 'testa.js?v=1', a: 'prova/testa-a.js?v=1', b: 'prova/testa-b.js?v=1' };   /* a e b sono in prova: un po' di zigrinato dietro. scelta una, resta solo testa.js */
let PRE = null;   /* quella arrivata col caricamento */
function scanHead(k, done, fail) {
  const go = () => {
    const b = Uint8Array.from(atob(self.TESTA), c => c.charCodeAt(0)), n = b.length / 9, q = new Uint16Array(b.buffer, 0, n * 3), pos = new Float32Array(n * 4), aux = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) pos[i * 4 + k] = q[k * n + i] / 65535 * 3.4 - 1.7;
      { const v = b[n * 8 + i]; pos[i * 4 + 3] = (v >> 1) / 127 * (v & 1 ? -1 : 1); }   /* bit 0: capello che non copre */
      let x = b[n * 6 + i] / 127.5 - 1, y = b[n * 7 + i] / 127.5 - 1; const z = 1 - Math.abs(x) - Math.abs(y);
      if (z < 0) { const X = x; x = (1 - Math.abs(y)) * (X < 0 ? -1 : 1); y = (1 - Math.abs(X)) * (y < 0 ? -1 : 1); }
      const l = Math.hypot(x, y, z) || 1; aux[i * 4] = x / l; aux[i * 4 + 1] = y / l; aux[i * 4 + 2] = z / l; aux[i * 4 + 3] = Math.random();
    }
    done(pos, aux);
  };
  if (PRE && PRE.k === k) { self.TESTA = PRE.s; PRE = null; return go(); }
  const s = document.createElement('script'); s.src = HEADF[k]; s.onload = go; s.onerror = fail; document.head.append(s);
}
