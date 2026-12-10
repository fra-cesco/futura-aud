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
| Materiale | 6 categorie, filtro per materia, ordinamento, valutazione a stelle, caricamento fittizio |
| Gruppi | Tab *Unisciti* (filtri per corso, partecipanti, aula, data, ora) e *Crea* (aule libere/occupate in tempo reale simulato) |
| Eventi | *In campus* ed *Extra UNI* con categorie e pulsante "Partecipo" |
| Community | Chat private/di gruppo/eventi, bacheca anonima (permanente, temporanea 24 h, istantanea), social |
| Sfide | Trivia, Vero/Falso, Risposta multipla (3–5 opzioni), Flashcards, classifica amici, tornei per materia, duelli |
| Profilo | Dati personali, ruolo con badge, spunte per gli sconti, distintivi, logout, **Reset dati demo** |
| Piani e prezzi | Dal Profilo: Free, Mensile, Semestrale (-15%), Annuale (-35%) con sconto calcolato dalle spunte |

## Dati e salvataggio
- Tutti i dati sono **fittizi**.
- Lo stato (profilo, iscrizioni, punti, distintivi, post, materiali, chat) è salvato nel `localStorage`
  del browser con la chiave **`futura_aud_v1`**.
- Se il `localStorage` non è disponibile (es. alcune modalità private), l'app funziona lo stesso ma senza salvare.

### Come resettare i dati demo
- **Dall'app:** Profilo → **Reset dati demo** → conferma. Torni alla schermata di accesso, con tutto azzerato.
- **A mano:** strumenti per sviluppatori del browser → Application/Archiviazione → Local Storage → elimina la chiave `futura_aud_v1`.

## Cosa è simulato
- Login: nessuna autenticazione reale, viene controllato solo il dominio dell'e-mail.
- Disponibilità delle aule: pseudo-casuale, aggiornata ogni 20 secondi mentre la schermata Gruppi è aperta.
- Scadenze della bacheca: calcolate dai timestamp quando la bacheca viene mostrata (nessun timer in background).
  - Permanente: visibile da lunedì a venerdì della settimana di pubblicazione, poi in archivio.
  - Temporaneo: scompare dopo 24 ore.
  - Istantaneo: viene cancellato appena lo si apre.
- Classifica, tornei, attività degli amici e punteggio dell'avversario nei duelli.
- Caricamento materiali: il file non viene inviato da nessuna parte.
- Scelta del piano: nessun pagamento.

## Da definire ⚠️
- **Prezzi dei piani**: nell'app compare il segnaposto `€X`.
- **Percentuali degli sconti** per studenti in corso, ISEE < €35.000 e CFU.
- **Regola CFU da verificare**: nella pagina di specifica compare come "CFU >3/7 tot disponibili".
  Nel prototipo è interpretata come "ha acquisito più di 3/7 dei CFU previsti", ma va confermata con l'associazione.
- **Dominio istituzionale reale**: sostituire `ISTITUTIONAL_DOMAIN` in `js/data.js` (oggi `studenti.esempio.it`).
- Funzioni incluse nei piani a pagamento.

## Struttura
```
futura-aud/
├── index.html        shell dell'app e navigazione
├── css/styles.css    design system (variabili in :root), componenti, responsive
├── js/data.js        dataset fittizi e costanti
├── js/store.js       persistenza localStorage + helper di dominio
├── js/ui.js          helper UI (toast, modali, tab, coriandoli, punti/distintivi)
├── js/router.js      navigazione via hash, senza ricaricare la pagina
├── js/views/         una schermata per file
├── js/app.js         bootstrap
└── CLAUDE.md         convenzioni del progetto
```
