# Futura AUD — prototipo interattivo 🐜

Prototipo cliccabile dell'app di **Futura AUD**, l'associazione studentesca Futura:
materiale didattico, gruppi studio, eventi, community e sfide per studenti universitari.

## Prova online
👉 **https://fra-cesco.github.io/futura-aud/** — funziona su telefono, tablet e PC.
Ogni dispositivo/browser ha i suoi dati demo, salvati in locale.

## Come aprirlo in locale
1. Scarica il progetto (*Code → Download ZIP* su GitHub) e apri la cartella `futura-aud`.
2. Fai doppio clic su **`index.html`**: si apre nel browser.

Non servono installazioni, build né server. Funziona offline; l'unica risorsa esterna è il font Nunito
(Google Fonts): senza connessione l'app usa il font di sistema.

### Accesso demo
Usa un'e-mail qualsiasi del dominio istituzionale segnaposto, per esempio:

```
giulia.verdi@studenti.esempio.it
```

Non c'è password. Nome e cognome vengono ricavati dall'indirizzo (`nome.cognome@…`).
Con un dominio diverso compare un messaggio d'errore.

## Cosa c'è dentro
| Sezione | Cosa si può fare |
|---|---|
| Home | Punti, livello, distintivi recenti, gruppi ed eventi consigliati in base a materie e interessi |
| Materiale | 6 categorie, filtro per materia, ordinamento, valutazione a stelle, **caricamento dal dispositivo o da Google Drive** e **visualizzazione dei file** |
| Gruppi | Tab *Unisciti* (filtri per corso, partecipanti, edificio/aula libera, data, ora) e *Crea* (aule libere/occupate **dal calendario reale UNISA**) |
| Eventi | *In campus* ed *Extra UNI* con categorie e pulsante "Partecipo" |
| Community | Chat private/di gruppo/eventi, bacheca anonima (permanente, temporanea 24 h, istantanea), social |
| Sfide | Trivia, Vero/Falso, Risposta multipla (3–5 opzioni), Flashcards, classifica amici, tornei per materia, duelli |
| Profilo | Dati personali, **percorso di studi DISA-MIS** (corso, curriculum, anno, piano completo), **libretto con medie e simulazione del voto di laurea**, ruolo con badge, spunte per gli sconti, distintivi, logout, **Reset dati demo** |
| Piani e prezzi | Dal Profilo: Free, Mensile, Semestrale (-15%), Annuale (-35%) con sconto calcolato dalle spunte |

## Piani di studio DISA-MIS (dati reali)
Nel Profilo, alla voce **Percorso di studi**, si sceglie corso, curriculum e anno tra tutti i percorsi del
DISA-MIS dell'Università degli Studi di Salerno, a.a. **2026/2027**:

| Corso | Classe | Curricula |
|---|---|---|
| Economia e Management (SA127) | L-18 | Management · Management e informatica · Amministrazione, finanza e controllo · Management e sostenibilità |
| Studi Diplomatici, Internazionali e sulla Sicurezza Globale (SA125) | L-36 | Studi Diplomatici e Strategie per la Global Security · Geopolitica per la Sicurezza del Mediterraneo |
| Consulenza e Management Aziendale (SA221) | LM-77 | CPI · Management Strategico · Management e Innovazione · Management e Intelligenza Artificiale |
| Data Science e Gestione dell'Innovazione (SA228) | LM-Data | Data Science and Artificial Intelligence · Cyber Risk Management for Advanced Defence Strategies |
| Global Studies and EU (SA225) | LM-52 | International Politics and Security Governance · Policies for European Union Strategies |

- Il piano mostra insegnamenti e CFU anno per anno; nei gruppi "a scelta" (es. lingue, insegnamento opzionale) si seleziona l'opzione; nelle voci "Scelta libera" si aggiungono gli esami scelti, con un contatore dei CFU inseriti.
- Le **materie preferite** si scelgono tra gli esami del proprio piano e guidano i consigli in Home; i filtri di Materiale e Gruppi propongono per prime le materie del piano.
- Fonte: i PDF "Piano degli studi a.a. 2026/2027" su [corsi.unisa.it](https://www.disa.unisa.it/didattica/offerta-formativa), trascritti in `js/data-disamis.js`. Per ogni curriculum la somma dei CFU torna (180 triennali, 120 magistrali).
- Non sono inclusi i corsi "ad esaurimento". Quando esce il piano del nuovo anno accademico, va aggiornato `js/data-disamis.js`.

## File dei materiali e Google Drive
In **Materiale → Carica materiale** si sceglie da dove prendere il file:
- **Dal dispositivo** (fino a 25 MB): nel prototipo il file resta salvato solo in quel browser (IndexedDB), non viene inviato a nessun server.
- **Da Google Drive**: si incolla il link di condivisione (su Drive: *Condividi → Chiunque abbia il link*). Funziona con file
  (PDF, Word, Excel, PowerPoint, immagini…), Documenti, Fogli e Presentazioni Google e cartelle.
  Il pulsante **Scegli da Google Drive** (selettore di Google) compare solo dopo aver inserito le chiavi in `D.GOOGLE_DRIVE`
  (`js/data.js`): servono un progetto Google Cloud dell'associazione con *Google Picker API* attiva, una chiave API e un
  ID client OAuth "Applicazione web" con origine `https://fra-cesco.github.io`. Non ancora provato con chiavi vere.

Con **Apri** si va alla pagina del materiale (`#/materiale/<id>`), che mostra il file: immagini, PDF, testo, audio e video
dal dispositivo; per Drive l'anteprima di Google, con il pulsante *Apri in Google Drive* (dove si modifica, se si hanno i permessi).
Word/Excel/PowerPoint caricati dal dispositivo per ora si scaricano soltanto. I materiali di esempio non hanno file.
Prossimo passo: la **modifica integrata** dei file.

## Libretto, medie e voto di laurea
Nel Profilo, alla voce **Libretto e media**:
- Per ogni esame del piano scelto si inserisce il voto (18–30 o 30 e lode).
- Le **idoneità** del piano (lingua inglese, informatica, altre conoscenze, stage, laboratori senza voto) hanno un menu con *Da sostenere*, *Idoneo*, *Non idoneo* o un voto; si compilano sia nel piano di studi sia nel libretto (restano allineati). Con un voto entrano in medie, CFU e simulazione come gli esami; *Idoneo* dà solo i CFU. Se non sono ancora superate, il simulatore le conta tra i CFU mancanti.
- Gli **insegnamenti opzionali** ("a scelta tra") e gli **esami a scelta libera** si inseriscono sia nel piano di studi sia direttamente nel libretto (nome libero o dai consigliati del corso, con CFU); poi compaiono nel libretto con il voto.
- L'app calcola **media semplice**, **media ponderata** sui CFU (la lode vale 30), **punteggio di partenza** in centodecimi, CFU acquisiti sul totale, esami con voto, idoneità, lodi.
- **Simulazione del voto di laurea**: voto previsto negli esami mancanti + punti della commissione (0–11).
  Partenza = media ponderata × 11 ÷ 3 arrotondata all'intero più vicino (regola generale UNISA); voto = partenza + punti, massimo 110, lode a giudizio della commissione.
  ⚠️ I punti che la commissione può dare e i requisiti per la lode dipendono dal regolamento del corso DISA-MIS: non sono stati trovati pubblicati, vanno verificati con la segreteria didattica.
- **Privacy**: chi può vedere voti e medie (*Solo io* — predefinito —, *I miei amici*, *Tutti gli studenti*). Gli altri vedono al massimo media ponderata e numero di esami, mai i singoli voti; c'è un'anteprima di "cosa vedono gli altri".
  L'opzione *Nascondi voti e medie* copre i numeri sullo schermo (utile in pubblico), con un pulsante *Mostra* temporaneo.
  Nel prototipo i voti restano solo nel `localStorage` del dispositivo.

## Aule libere (dati reali UNISA)
La disponibilità delle aule nella sezione Gruppi viene dalla pagina pubblica
[Occupazione delle aule](https://easycourse.unisa.it/AgendaStudenti/index.php?view=rooms&include=rooms&_lang=it)
dell'Agenda Web UNISA (EasyCourse).

- **Edifici**: B2, C, C2, D1, D2 del Campus di Fisciano (dove si tengono le lezioni dell'area economica). Si cambiano in `tools/fetch-aule.ps1`.
- **Come arriva nell'app**: il server UNISA non permette ai siti esterni di leggere i dati direttamente dal browser.
  Per questo una GitHub Action (`.github/workflows/pages.yml`) esegue `tools/fetch-aule.ps1`
  **ogni 30 minuti nei giorni feriali** (07–21) e a ogni push, genera `js/data-aule.js` con le prenotazioni di oggi
  e dei 9 giorni successivi, e ripubblica il sito.
- **"In tempo reale"**: l'app calcola libera/occupata dall'orario scelto (o dall'ora attuale) e, con la schermata
  Gruppi aperta, ricarica i dati ogni 5 minuti.
- **Privacy**: dagli eventi si tengono solo aula, orario, tipo e titolo della lezione; nomi ed e-mail di docenti e prenotanti vengono scartati.
- **Limiti**: un'aula senza prenotazioni può comunque essere chiusa o occupata informalmente; nel weekend e fuori
  dalla fascia 8–20 l'app lo segnala. Per le date non ancora coperte compare "Calendario non ancora pubblicato".
- **Copia locale**: aprendo `index.html` dal disco si usa l'istantanea di `js/data-aule.js` salvata nel repository
  (si aggiorna con `powershell -File tools/fetch-aule.ps1`). Senza dati l'app torna alla disponibilità simulata.

## Dati e salvataggio
- Tutti i dati sono **fittizi**, tranne i piani di studio DISA-MIS e l'occupazione delle aule (vedi sopra).
- Lo stato (profilo, iscrizioni, punti, distintivi, post, materiali, chat) è salvato nel `localStorage`
  del browser con la chiave **`futura_aud_v1`**.
- Se il `localStorage` non è disponibile (es. alcune modalità private), l'app funziona lo stesso ma senza salvare.

### Come resettare i dati demo
- **Dall'app:** Profilo → **Reset dati demo** → conferma. Torni alla schermata di accesso, con tutto azzerato.
- **A mano:** strumenti per sviluppatori del browser → Application/Archiviazione → Local Storage → elimina la chiave `futura_aud_v1`.

## Cosa è simulato
- Login: nessuna autenticazione reale, viene controllato solo il dominio dell'e-mail.
- Gruppi studio di esempio (le aule invece sono reali: vedi sopra).
- Scadenze della bacheca: calcolate dai timestamp quando la bacheca viene mostrata (nessun timer in background).
  - Permanente: visibile da lunedì a venerdì della settimana di pubblicazione, poi in archivio.
  - Temporaneo: scompare dopo 24 ore.
  - Istantaneo: viene cancellato appena lo si apre.
- Classifica, tornei, attività degli amici e punteggio dell'avversario nei duelli.
- Caricamento materiali: il file resta nel browser che l'ha caricato (gli altri dispositivi vedono il materiale ma non il file); i link di Drive funzionano ovunque.
- Scelta del piano: nessun pagamento.

## Da definire ⚠️
- **Prezzi dei piani**: nell'app compare il segnaposto `€X`.
- **Percentuali degli sconti** per studenti in corso, ISEE < €35.000 e CFU.
- **Regola CFU da verificare**: nella pagina di specifica compare come "CFU >3/7 tot disponibili".
  Nel prototipo è interpretata come "ha acquisito più di 3/7 dei CFU previsti", ma va confermata con l'associazione.
- **Punti della commissione di laurea e regole per la lode** dei corsi DISA-MIS: nel simulatore sono impostati dall'utente (0–11).
- **Dominio istituzionale reale**: sostituire `ISTITUTIONAL_DOMAIN` in `js/data.js` (oggi `studenti.esempio.it`).
- Funzioni incluse nei piani a pagamento.

## Prima del lancio ufficiale ✅
- **Sfide e Gruppi senza nulla di preinserito**: nella versione ufficiale non devono comparire i contenuti demo
  (gruppi studio di esempio, amici, classifica, tornei, duelli, attività degli amici). Si parte da liste vuote,
  con i messaggi di stato vuoto. Nel prototipo restano solo per la demo (`D.GROUPS`, `D.FRIENDS`,
  `D.TOURNAMENTS`, `D.FRIEND_ACTIVITY` in `js/data.js`).
- Nuova **brand identity**.

## Struttura
```
futura-aud/
├── index.html        shell dell'app e navigazione
├── css/styles.css    design system (variabili in :root), componenti, responsive
├── js/data.js        dataset fittizi e costanti
├── js/data-disamis.js piani di studio DISA-MIS a.a. 2026/27 (dati reali)
├── js/data-aule.js   occupazione aule UNISA (generato da tools/fetch-aule.ps1)
├── tools/            script che scarica i dati delle aule
├── .github/workflows pubblicazione su Pages + aggiornamento aule ogni 30 minuti
├── js/store.js       persistenza localStorage + helper di dominio
├── js/ui.js          helper UI (toast, modali, tab, coriandoli, punti/distintivi)
├── js/router.js      navigazione via hash, senza ricaricare la pagina
├── js/views/         una schermata per file
├── js/app.js         bootstrap
└── CLAUDE.md         convenzioni del progetto
```
