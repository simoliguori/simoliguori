/* La testa: nuvola di punti scolpita dalla profondità delle foto (scan-1.js capelli presi dalle foto, scan-2.js viso della seconda iterazione con capelli a ciocche, scan-3.js la seconda iterazione com'era), caricata quando si apre about.
   Per un modello 3D vero basta passare a GLX.setHead gli stessi due array:
   pos = [x, y, z, scuro 0..1 (negativo = capello che non copre)] e aux = [nx, ny, nz, casuale 0..1], occhi in (±0.3, 0, 0.7). */
const SCANS = {}, scanFile = k => k > 3 ? `prova/scan-${k}.js?v=2` : `scan-${k}.js?v=6`;   /* dalla 4 in su sono teste di prova, temporanee: stanno tutte in prova/ e nell'elenco HEAD di ui.js */
function scanHead(which, done, fail) {
  const go = () => {
    const b = Uint8Array.from(atob(SCANS[which]), c => c.charCodeAt(0)), n = b.length / 9, q = new Uint16Array(b.buffer, 0, n * 3), pos = new Float32Array(n * 4), aux = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) pos[i * 4 + k] = q[k * n + i] / 65535 * 3.4 - 1.7;
      { const v = b[n * 8 + i]; pos[i * 4 + 3] = (v >> 1) / 127 * (v & 1 ? -1 : 1); }   /* bit 0: capello che non copre */
      let x = b[n * 6 + i] / 127.5 - 1, y = b[n * 7 + i] / 127.5 - 1; const z = 1 - Math.abs(x) - Math.abs(y);
      if (z < 0) { const X = x; x = (1 - Math.abs(y)) * (X < 0 ? -1 : 1); y = (1 - Math.abs(X)) * (y < 0 ? -1 : 1); }
      const l = Math.hypot(x, y, z) || 1; aux[i * 4] = x / l; aux[i * 4 + 1] = y / l; aux[i * 4 + 2] = z / l; aux[i * 4 + 3] = Math.random();
    }
    done(pos, aux);
  };
  if (SCANS[which]) return go();
  const s = document.createElement('script'); s.src = scanFile(which); s.onload = go; s.onerror = fail; document.head.append(s);
}
