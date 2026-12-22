# Easter egg (FEEDBACK)

Opera audiovisiva audio-reattiva, diversa a ogni avvio. Tutto il codice è in `/egg/index.html` (HTML, CSS e JS in un file). Questa cartella contiene solo i media: `track.mp3`, `tts.mp3`, `img/img01..87.jpg` e `build_images.py`. Usa anche file di `/assets/audio/` e `/assets/img/`.

## Provare
```bash
python -m http.server 8080   # dalla ROOT del repo, poi http://localhost:8080/egg/
```
Mai da `file://`: i percorsi sono assoluti e i browser bloccano pixel e audio. Serve un clic per sbloccare l'audio. Le anteprime headless non animano: verifica in un browser vero e su telefono.

## Come funziona
- **Audio**: `setupAudio` → sintesi granulare di `track.mp3` (`scheduleGrains`, `playGrain`) + majin + voce TTS. Se il brano non si decodifica entro 2,5 s parte `startFallback`.
- **Tensione**: `readAudio` misura il volume reale, `updateTension` lo trasforma in accumulo e rilascio. Regola voluta: poche immagini in accumulo, frenesia al rilascio.
- **Immagine**: la scena si disegna in 2D su un canvas nascosto, poi `buildMosh` applica il datamosh in WebGL. Se WebGL manca resta il 2D.
- **Avvio**: caricamento → prompt dopo 5 s → clic → riser di 5 s (`RISER_S`) → drop (`startDrop`).
- **Tasti**: Spazio pausa, H nasconde l'interfaccia.

## Dove mettere mano
| Cosa | Dove |
|---|---|
| Durezza del chroma-key | `KEY_D0`, `KEY_D1`, `buildChannels` |
| Lunghezza della scia | `decayFG` |
| Datamosh | shader in `buildMosh` |
| Immagini sovrapposte | `maxOverlap` in `updateTension` |
| Densità e salti dei grani | `scheduleGrains` |
| Simmetrie dello sfondo | `KALEIDO` |
| Strobo | blocco `strobeOn` in `render` |

## Immagini e audio
- Aggiungere una foto: salvala come `img/img88.jpg` e porta `N_IMG` a 88.
- Rigenerarle tutte: `cd assets/egg && python build_images.py /percorso/sorgente`, poi aggiorna `N_IMG`.
- Comprimi sempre prima del commit: foto ≤1280px, JPEG qualità 72; musica MP3 128k stereo, voce 48k mono.

## Trappole
- **Nodi Web Audio**: aggiungili a `audioKeep`, altrimenti vengono eliminati e l'audio si spegne.
- **iOS**: ogni `<audio>` va sbloccato dentro il gesto dell'utente (`unlockMedia`).
- **Prestazioni**: `getImageData` è la parte lenta. Risoluzione interna 900px, 560 su mobile (`resize`); `KEY_RES` 720.
- **Fotosensibilità**: lo strobo è sempre attivo e oggi non c'è un comando per spegnerlo.
- Dopo ogni modifica estrai lo `<script>` e controllalo con `node --check`.
