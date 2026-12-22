# eccerobot.xyz (mi·rài) — portfolio

Sito statico senza build né dipendenze. GitHub Pages pubblica su eccerobot.xyz (`CNAME`): ciò che arriva online è visibile subito, quindi chiedi conferma prima del push.

## Provare in locale
```bash
python -m http.server 8080   # dalla root, poi http://localhost:8080
```
Usa `localhost` o `127.0.0.1`: `js/ui.js` riconosce solo questi e il dominio vero, altrove cambia i percorsi delle immagini.

## Dove sta cosa
- `index.html` — home: markup e CSS. La logica è in `js/`.
- `js/gl.js` motore WebGL2 · `js/ui.js` menu, colonne e pagine · `js/viewer.js` visore foto · `js/demos.js` player SoundCloud · `js/sfx.js` suoni · `js/void.js` messaggio segreto · `js/guestbook.js` guestbook (Supabase)
- `js/bio.js` testi della bio, inglese e italiano · `js/tracks.js` brani
- `egg/index.html` — easter egg. Prima di toccarlo leggi `assets/egg/CLAUDE.md`.
- `old.html`, `old-old.html`, `egg-old.html` — versioni archiviate, da non aggiornare. `new/` è solo un redirect alla home.

## Trappole
- **Cache**: dopo una modifica a un file in `js/`, alza `?v=N` su tutti gli script di `index.html`. `testa.js` e `paper.js` si caricano dopo e hanno un `?v` proprio, in `js/head.js` e `js/ui.js`.
- **File generati**, da non modificare a mano: `js/assets.js`, `js/shots.js`, `js/paper.js`. `js/testa.js` pesa 3,7 MB: non leggerlo intero.
- **Font**: MS Gothic non si può distribuire. Fuori da Windows si usa DotGothic16, quindi controlla entrambi.
- **Guestbook**: la chiave Supabase nel codice è pubblica. Il workflow giornaliero `supabase-keepalive.yml` evita la sospensione del progetto: non toglierlo.
- Rispetta `prefers-reduced-motion` (variabile `calm`) nelle nuove animazioni.
