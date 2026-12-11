# Futura AUD — prototipo

## Scopo
Prototipo cliccabile dell'app di **Futura AUD**, l'associazione studentesca Futura, per studenti universitari italiani:
materiale didattico valutato, gruppi studio con aule in tempo reale, eventi, community (chat, bacheca anonima, social),
sfide con punti/livelli/distintivi, piani e prezzi. È un sito statico: si apre `index.html` nel browser, senza build né server.

## Stack
- HTML, CSS e JavaScript vanilla. Nessun framework, nessuna dipendenza npm, nessun bundler.
- Niente ES modules (non funzionano da `file://`): ogni file è uno script classico che si registra sul namespace globale `window.FA`.
- Ordine di caricamento (in `index.html`): `data.js` → `data-disamis.js` → `data-aule.js` → `store.js` → `ui.js` → `views/*.js` → `router.js` → `app.js`.
- Unica risorsa esterna consentita: il font Google (Nunito). Nessun'altra chiamata di rete.

## Struttura
- `js/data.js` — dataset fittizi e costanti (`FA.data`). I contenuti demo usano materie di Economia e Management (L-18).
- `js/data-disamis.js` — piani di studio **reali** del DISA-MIS (UNISA), a.a. 2026/27, trascritti dai PDF ufficiali
  (`FA.data.COURSES`). Non inventare insegnamenti o CFU: aggiornare solo dai PDF su corsi.unisa.it.
  Voce d'anno: `['Nome', CFU]` esame, `['Nome', CFU, 'x']` attività non d'esame, `{ choose, cfu, options }` gruppo a scelta.
  Helper in `FA.model`: `path()`, `planSubjects()`, `allSubjects()`.
- `js/data-aule.js` — **generato** da `tools/fetch-aule.ps1` (Agenda Web UNISA, `rooms_call.php`): `FA.liveRooms`
  con `rooms` e `days[YYYY-MM-DD][codiceAula] = [[daMin, aMin, tipo, titolo]]`. Non modificarlo a mano.
  Lo rigenera la GitHub Action `.github/workflows/pages.yml` (ogni 30 min nei feriali), che pubblica anche il sito
  (Pages con sorgente "GitHub Actions"). Non salvare mai nomi/e-mail di docenti o prenotanti.
  Helper in `FA.model`: `isLive()`, `rooms()`, `room(id)`, `buildings()`, `roomStatus(id, data, ora, durata)`.
  Senza dati validi l'app usa `D.ROOMS` con disponibilità simulata.
- `js/views/libretto.js` — sezione "Libretto e media" del Profilo (`FA.libretto.render(container)`): voti, medie,
  idoneità, simulazione del voto di laurea, privacy. Stato in `state.career` (`grades` e `passed` per codice corso,
  `visibility` 'private' | 'friends' | 'all', `hideNumbers`, `sim`). Gli esami a scelta libera stanno in
  `state.profile.electives[choiceKey]`. Voci del libretto da `FA.model.planExams()` (kind: exam / choose / slot / pass);
  attività 'x' classificate da `activityKind()` (Scelta libera → slot, Prova finale → esclusa, il resto → idoneità).
  Le idoneità con voto (`grades`) contano nelle medie come gli esami; `passed[nome]` true = idoneo (solo CFU),
  false = non idoneo. Esiti e scelte passano da `FA.libretto.applyResult()` / `addElective()`, usati da piano e libretto;
  `FA.libretto.onPlanChange` (impostato dal Profilo) ridisegna piano e libretto quando il piano cambia.
- In `index.html` i file CSS/JS hanno `?v=AAAAMMGG…`: aggiornare la versione a ogni rilascio, così i browser non usano la cache vecchia.
  Calcoli in `FA.model.careerStats()` e `graduationGrade()`. Privacy: di default privato; agli altri si mostrano al massimo media ponderata e n. esami,
  mai i singoli voti. Non inventare i punti della commissione: restano impostati dall'utente.
- `js/store.js` — stato persistente (`FA.store`) e helper di dominio (`FA.model`).
- `js/ui.js` — helper di interfaccia (`FA.ui`): escape, toast, modali, tab, coriandoli, punti e distintivi.
- `js/router.js` — router basato sull'hash (`#/home`, `#/sfide/trivia`, …).
- `js/views/<nome>.js` — una funzione per schermata: `FA.views.<nome> = (root, params) => cleanup?`.
- `js/app.js` — bootstrap.

## Convenzioni di codice
- **Nomi nel codice in inglese** (variabili, funzioni, id, classi CSS, chiavi dello stato).
- **Testi dell'interfaccia in italiano**, tono giovane, diretto e amichevole.
- Ogni testo inserito dall'utente passa da `FA.ui.esc()` prima di finire in `innerHTML`.
- Colori, raggi, ombre e font solo tramite le variabili CSS in `:root` (`css/styles.css`). Contrasto minimo WCAG AA.
- Accessibilità: target touch ≥ 44px, `aria-label` sui controlli con sola icona, navigazione da tastiera, rispetto di `prefers-reduced-motion`.
- Ogni lista ha uno stato vuoto gentile (`.empty`).
- Una view che avvia timer o listener globali restituisce una funzione di cleanup: il router la chiama al cambio schermata.
- La bacheca anonima simula le scadenze **solo con i timestamp**, calcolati al render: nessun timer in background.

## Costanti importanti
- Chiave di storage localStorage: **`futura_aud_v1`** (`FA.data.STORAGE_KEY`).
- Dominio istituzionale per l'accesso: **`ISTITUTIONAL_DOMAIN = 'studenti.esempio.it'`** in `js/data.js` (segnaposto, da sostituire col dominio reale).
- Tutte le letture/scritture di localStorage sono in `try/catch`: senza storage l'app funziona lo stesso, senza persistenza.

## Versione ufficiale (decisione dell'utente)
- Al lancio ufficiale **Sfide e Gruppi partono vuoti**: niente gruppi di esempio, amici, classifica, tornei, duelli
  o attività degli amici preinseriti (`D.GROUPS`, `D.FRIENDS`, `D.TOURNAMENTS`, `D.FRIEND_ACTIVITY` sono solo demo).
  Ogni lista deve avere il suo stato vuoto.

## Da definire (non inventare)
- Prezzi dei piani: segnaposto visibile `€X`.
- Percentuali degli sconti per studenti in corso / ISEE / CFU.
- Regola CFU "più di 3/7 dei CFU previsti": da verificare con l'associazione.
- Punti della commissione di laurea e requisiti per la lode dei corsi DISA-MIS (non pubblicati sui siti dei corsi).
