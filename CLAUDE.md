# eccerobot.xyz (mi·rài)

Sito statico su GitHub Pages: niente build, niente dipendenze. Un push su `main` va online.

## Lavorare
- Server: `python -m http.server 8091` dalla radice, poi http://localhost:8091/
- Prima `git fetch`: su `main` pubblicano più sessioni.
- Simone prova in locale e dà l'ok prima di ogni pubblicazione.
- Sintassi: `node --check js/<file>.js`
- A ogni pubblicazione alzare `?v=N` su tutti gli script in `index.html`. `testa.js` e `paper.js` hanno una versione propria, in `js/head.js` e `js/ui.js`.

## Struttura
- `index.html` + `js/`: la home. `ui.js` menu, colonne e intro, `gl.js` motore WebGL2, `sfx.js` suoni, `void.js` messaggio segreto, `viewer.js` foto, `demos.js` music
- `covers/` `hi/` `ig/` `paper/` `font/`: dati della home. Anteprime delle foto in `assets/img/previews/`
- `old.html` (/old) e `old-old.html`: versioni precedenti. `new/` rimanda solo alla home
- `egg/`: easter egg dal codice Konami. Leggere prima `assets/egg/CLAUDE.md`
- `zalgo/`: pezzo React a sé

## Insidie
- `js/testa.js` pesa 3,7 MB: non aprirlo intero. Anche `assets.js`, `shots.js` e `paper.js` sono generati.
- La tesi sta in `assets/docs/jumping-is-not-a-crime*.html` e in `js/paper.js`: tenerli allineati, in italiano e in inglese.
- `zalgo/index.html` è precompilato da JSX e il sorgente non è nel repo.
- MS Gothic non si può distribuire: fuori da Windows arriva DotGothic16, ridotto ai caratteri usati. Controllare i caratteri nuovi.
- Guestbook su Supabase: la chiave anon è pubblica. Non togliere `supabase-keepalive.yml`, evita la pausa del progetto.

## Regole
- Comprimere prima del commit: immagini ≤1280px JPEG q72 progressive, musica mp3 128k stereo, voce 48k mono. Eccezione: `hi/`, alta risoluzione.
- Non aggiungere effetti, suoni o motivi grafici non chiesti.
