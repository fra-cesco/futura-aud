# Studio: GoodNotes e Notability
Architettura e modo d'uso, per progettare la **modifica integrata dei file** di Futura AUD.
Aggiornato all'11/12/2026. Le parti marcate *(proposta)* sono idee per noi, non fatti sulle due app.

## 1. Come si usano

| | GoodNotes 6 | Notability |
|---|---|---|
| Idea di base | Quaderni digitali "carta e penna": copertine, carte (righe, quadretti, planner), molti strumenti di penna | Appunti di lezione: scrittura a mano + **registrazione audio sincronizzata** |
| Organizzazione | Cartelle → quaderni → pagine; preferiti | Materie/divisori → note |
| Scrittura | Penna, stilografica, evidenziatore, forme, gomma; lazo (a mano libera o rettangolare, anche col gesto "cerchia per selezionare") per spostare/ridimensionare | Penna, evidenziatore, gomma, lazo; testo digitato, immagini, foto |
| PDF | Importa PDF e ci scrive sopra (il PDF fa da sfondo della pagina) | Importa PDF e li annota |
| Ricerca | OCR della scrittura a mano: cerca in manoscritto, testo, PDF, titoli | Riconoscimento della scrittura, conversione di formule |
| Audio | Registrazione con "Note Replay" (riascolto legato a quello che scrivevi) | Il suo punto forte: in riproduzione evidenzia ciò che scrivevi in quel momento; tocchi una parola e senti cosa si diceva lì; trascrizione con testo cercabile |
| Studio | Study Sets / flashcard, strumenti AI (correzione della scrittura, riassunti) | Trascrizioni e riassunti AI |
| Collaborazione | Collaborazione in tempo reale | Condivisione delle note |
| Piattaforme | iPad, iPhone, Mac, **Android, Windows, Web** | iPad, iPhone, Mac, Web |
| Prezzo (indicativo) | Gratis limitato; Essential ~12 $/anno; Pro ~36 $/anno; AI a parte | Gratis limitato; abbonamento Lite/Plus ~15–20 $/anno |

## 2. Architettura di GoodNotes (fonti tecniche ufficiali)
- **Un solo motore, in Swift**, nato su iPad. Per Web, Android e Windows non l'hanno riscritto: hanno **compilato lo Swift in WebAssembly**.
  Condivisi: motore di disegno, modello del documento, riconoscimento della scrittura, indicizzazione e ricerca, sincronizzazione,
  risoluzione dei conflitti, view model di strumenti e gesti.
- **Rendering proprio**: Metal su iOS, **WebGL** sul web. La vista del documento è un **canvas a schermo intero**, non elementi DOM
  (troppo lenti sui dispositivi economici). Obiettivo: oltre 60 fotogrammi al secondo mentre si scrive, tratto identico su ogni piattaforma.
- **Interfaccia separata per piattaforma**: sul web React + TypeScript per menu e pannelli; Swift/Wasm solo per l'area di disegno.
  Tutto ciò che è I/O (rete, database, file) sta dietro interfacce, con un'implementazione per piattaforma.
- **Dati e sync**: modifiche unite con **CRDT** (più persone/dispositivi senza conflitti); offline sul web con **IndexedDB**.
- **Prestazioni**: lavori pesanti (riconoscimento, indicizzazione) in **Web Worker**; col senno di poi consigliano anche OffscreenCanvas.
- **Distribuzione**: una **PWA**; su Android come Trusted Web Activity, su Windows via Microsoft Store (PWABuilder).
  Il binario Wasm pesa ~40–50 MB (12 MB compresso), messo in cache dal service worker.
- **Testo**: su iOS era RTF; per il web hanno scritto un convertitore RTF ↔ HTML e stanno passando a un modello di testo proprio.
- **Tempi**: 6 mesi per una prima versione web di sola lettura, poi ~9 mesi per le prime funzioni di modifica.
- **Formato file** (.goodnotes): proprietario e non documentato; dai tentativi della community risulta un archivio con struttura in
  protobuf e i tratti in una cartella `notes/`, mai decodificato del tutto.

## 3. Architettura di Notability
Poche fonti tecniche ufficiali. Il formato è noto grazie a un reverse engineering (Julia Evans, 2018):
- Un file `.note` è uno **ZIP** con: `Session.plist` (il disegno), `metadata.plist`, `Recordings/library.plist` (audio),
  cartelle `Assets/` e `Images/`, miniature PNG.
- I tratti sono **array binari compatti**: tutti i punti (x, y) come float 32 bit in un unico blocco, più il numero di punti
  per tratto, lo spessore, il colore RGBA e moltiplicatori di spessore per i tratti a pressione variabile.
- Il PDF importato resta **di sola lettura** sotto le annotazioni.
- Per la sincronia audio–scrittura serve che ogni tratto abbia l'**istante** in cui è stato scritto, rispetto all'inizio della registrazione.

## 4. Cosa ci insegnano (per Futura AUD)
1. **Il file originale non si tocca**: il PDF (o l'immagine) è lo sfondo, le annotazioni sono un livello separato. Si possono annullare,
   condividere a parte, ed esportare "fuse" solo quando serve.
2. **I tratti sono dati, non pixel**: elenco di punti (x, y, pressione, tempo) + strumento, colore, spessore. Pesa poco, si ridisegna
   a qualunque zoom, permette lazo, gomma per tratto, ricerca e riascolto.
3. **Disegno su canvas**, non DOM, con Pointer Events (penna, dito, mouse; pressione della penna; il palmo si ignora usando solo la penna).
4. **Offline prima di tutto**: salvataggio locale (IndexedDB, che già usiamo per i file) e sincronizzazione dopo.
5. **Collaborazione** solo con CRDT: è la scelta di GoodNotes; in JavaScript esistono librerie pronte (es. Yjs, Automerge).
6. **Una PWA basta** per iPad, Android e PC, come fa GoodNotes.
7. Il valore per lo studente sta nell'uso: **audio sincronizzato** (Notability), **ricerca nella scrittura** e **flashcard** (GoodNotes).

## 5. Proposta di percorso per l'editor integrato *(proposta)*
- **Fase 1 – Annotare i PDF e le immagini caricati**: penna, evidenziatore, gomma, annulla/ripeti, zoom; tratti salvati in IndexedDB
  accanto al file; esporta come PDF annotato. Servono due librerie da includere nel progetto (non da CDN): **pdf.js** per mostrare i PDF
  su canvas e **pdf-lib** per esportare. Funziona anche offline.
- **Fase 2 – Quaderni**: pagine bianche/a righe/a quadretti, lazo, testo digitato, immagini, più pagine, miniature.
- **Fase 3 – Audio sincronizzato**: registrazione con MediaRecorder, ogni tratto con il suo istante; riascolto che evidenzia, tocca-e-ascolta.
- **Fase 4 – Condivisione e lavoro di gruppo** (serve un server): sync tra dispositivi e collaborazione nei gruppi studio con CRDT.
- **File di Google Drive**: dall'app si possono solo vedere (anteprima di Google). Per annotarli bisogna scaricarli con l'API di Drive
  (chiavi del progetto Google) e poi trattarli come i file del dispositivo; Documenti/Fogli/Presentazioni Google si modificano su Google.
- **Da decidere**: dove si salvano gli appunti quando si passerà a un server (account, spazio per utente, privacy dei materiali);
  se le annotazioni di un materiale condiviso sono personali o visibili ad altri.

## Fonti
- Swift.org, *Bringing Goodnotes to the web with Swift* — https://swift.org/blog/bringing-goodnotes-to-web-with-swift/
- web.dev, *Goodnotes everywhere* — https://web.dev/case-studies/goodnotes
- Goodnotes blog, *Behind the Scenes: Bringing Goodnotes Cross-Platform* — https://www.goodnotes.com/blog/behind-the-scenes-cross-platform
- Goodnotes blog, *Introducing Goodnotes 6* — https://www.goodnotes.com/blog/introducing-goodnotes-6
- Goodnotes, pagina informativa — https://www.goodnotes.com/for-ai-assistants
- Goodnotes Support, strumento lazo — https://support.goodnotes.com/hc/en-us/articles/7353695644175
- r/RELounge, discussione sul formato GoodNotes 5 — https://pol1.lr.ggtyler.dev/r/RELounge/comments/jvutht/goodnotes_5_files_discussion/lzvse5g
- Julia Evans, *Reverse engineering the Notability file format* — https://jvns.ca/blog/2018/03/31/reverse-engineering-notability-format/
- Notability Help, *Recording and playing audio* — https://intercom.help/notability/en-us/articles/16300122-recording-and-playing-audio
- Notability su App Store — https://apps.apple.com/us/app/id360593530
- Software Advice, prezzi di Notability — https://www.softwareadvice.com/productivity/notability-profile/
