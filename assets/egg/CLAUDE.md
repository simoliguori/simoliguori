# Easter egg (/egg)

Tutto il codice è in `/egg/index.html`; qui stanno i media. I percorsi sono assoluti (`/assets/egg/...`): servire dalla radice del repo e aprire http://localhost:8091/egg/
Provare in un browser vero, con un clic: in headless non anima e l'audio resta bloccato.

## Flusso
`boot` → caricamento (4,5-12 s) → 5 s di soli sfondi → prompt → clic → `startDrop`: riser di 5 s, sub kick, poi audio, immagini e manifesto.
Tasti: Spazio pausa, H nasconde l'interfaccia. Lo strobo non ha un interruttore.

## Motore
- `render()` disegna in 2D su canvas nascosti; `buildMosh()` applica il datamosh WebGL a due strati, sfondo forte e immagini leggero. Senza WebGL resta il 2D.
- Il volume reale (`gainEnv`) guida `tension` e `releasePulse` in `updateTension`, e da lì il numero di immagini (`maxOverlap`, max 12, 7 su mobile).
- `qLow` / `qUltra` tolgono effetti sotto 46 / 26 fps.

## Dove mettere mano
- Chroma-key: `KEY_D0/D1`, `KEY_RES`, `buildChannels`
- Datamosh: `pBg` / `pFg` in fondo a `render()`; scia: `decayFG`
- Risoluzione interna: `maxW` in `resize()`
- Grani: `scheduleGrains`, `playGrain`; voce: `ttsGain`, `mangleTTS`
- Suoni del clic: `SFX_URLS`, già decodificati e fuori dal mix (`sfxBus`)

## Insidie
- Tenere i nodi audio in `audioKeep`, altrimenti il GC li elimina: silenzio.
- iOS: ogni `<audio>` va sbloccato dentro il gesto (`unlockMedia`).
- `getImageData` è costoso: passare dalla cache di `buildChannels`.
- Immagine nuova: `img/img<N+1>.jpg`, poi alzare `N_IMG`. `build_images.py` rinumera tutto e usa 1920px q86: adeguarlo a 1280px q72 prima di usarlo.
