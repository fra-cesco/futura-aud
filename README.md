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
| Profilo | Dati personali, **percorso di studi DISA-MIS** (corso, curriculum, anno, piano completo), ruolo con badge, spunte per gli sconti, distintivi, logout, **Reset dati demo** |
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

- Il piano mostra insegnamenti e CFU anno per anno; nei gruppi "a scelta" (es. lingue, insegnamento opzionale) si seleziona l'opzione.
- Le **materie preferite** si scelgono tra gli esami del proprio piano e guidano i consigli in Home; i filtri di Materiale e Gruppi propongono per prime le materie del piano.
- Fonte: i PDF "Piano degli studi a.a. 2026/2027" su [corsi.unisa.it](https://www.disa.unisa.it/didattica/offerta-formativa), trascritti in `js/data-disamis.js`. Per ogni curriculum la somma dei CFU torna (180 triennali, 120 magistrali).
- Non sono inclusi i corsi "ad esaurimento". Quando esce il piano del nuovo anno accademico, va aggiornato `js/data-disamis.js`.

## Dati e salvataggio
- Tutti i dati sono **fittizi**, tranne i piani di studio DISA-MIS (vedi sopra).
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
├── js/data-disamis.js piani di studio DISA-MIS a.a. 2026/27 (dati reali)
├── js/store.js       persistenza localStorage + helper di dominio
├── js/ui.js          helper UI (toast, modali, tab, coriandoli, punti/distintivi)
├── js/router.js      navigazione via hash, senza ricaricare la pagina
├── js/views/         una schermata per file
├── js/app.js         bootstrap
└── CLAUDE.md         convenzioni del progetto
```
