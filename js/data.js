/* =========================================================
   Futura AUD — dataset fittizi e costanti.
   Tutti i nomi e i contenuti sono inventati: nessun dato reale.
   ========================================================= */
window.FA = window.FA || {};

(function (FA) {
  'use strict';

  /** Restituisce una data ISO (YYYY-MM-DD) spostata di `n` giorni da oggi, in ora locale. */
  function dayOffset(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    const pad = (x) => String(x).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  const D = (FA.data = {});
  D.dayOffset = dayOffset;

  /* ---------- Costanti ---------- */
  // Segnaposto: sostituire con il dominio istituzionale reale dell'ateneo.
  D.ISTITUTIONAL_DOMAIN = 'studenti.esempio.it';
  D.STORAGE_KEY = 'futura_aud_v1';
  D.POINTS_PER_LEVEL = 100;
  D.PRICE_PLACEHOLDER = '€X';

  /* ---------- Ruoli utente ---------- */
  D.ROLES = [
    { id: 'studente', label: 'Studente', icon: '🎓', color: 'badge', desc: 'Tutti gli utenti.' },
    { id: 'studente_plus', label: 'Studente+', icon: '⭐', color: 'badge-yellow', desc: 'Condivide materiale didattico o contribuisce agli eventi.' },
    { id: 'associato', label: 'Associato', icon: '🤝', color: 'badge-teal', desc: 'Ha espresso preferenze per una o più associazioni studentesche.' },
    { id: 'referente', label: 'Referente', icon: '📣', color: 'badge-orange', desc: 'Referente di un\'associazione studentesca.' },
    { id: 'rappresentante', label: 'Rappresentante', icon: '🏛️', color: 'badge-pink', desc: 'Rappresentante negli organi di dipartimento.' },
    { id: 'associazione', label: 'Associazione studentesca', icon: '🐜', color: 'badge-solid', desc: 'Account condiviso da referenti e rappresentanti dell\'associazione.' }
  ];

  /* ---------- Corso di laurea fittizio ---------- */
  D.COURSE = {
    department: 'Dipartimento di Informatica',
    degree: 'Informatica (L-31)',
    curriculum: 'Sviluppo software',
    studyPlan: 'Piano statutario 2025/26'
  };

  D.SUBJECTS = [
    'Analisi Matematica I',
    'Programmazione I',
    'Algoritmi e Strutture Dati',
    'Basi di Dati',
    'Architettura degli Elaboratori',
    'Matematica Discreta',
    'Reti di Calcolatori',
    'Statistica'
  ];

  D.INTERESTS = ['Tecnologia', 'Sport', 'Musica', 'Cultura', 'Gaming', 'Carriera', 'Associazionismo', 'Cinema', 'Viaggi'];

  /* ---------- Materiale didattico ---------- */
  D.MATERIAL_CATEGORIES = [
    { id: 'sbobine', label: 'Sbobine', icon: '🎧' },
    { id: 'appunti', label: 'Appunti', icon: '📝' },
    { id: 'riassunti', label: 'Riassunti', icon: '📄' },
    { id: 'dispense', label: 'Dispense', icon: '📘' },
    { id: 'esercizi', label: 'Esercizi', icon: '✏️' },
    { id: 'prove', label: 'Prove d\'esame', icon: '🧪' }
  ];

  // avg = media stelle, count = numero recensioni verificate, days = giorni fa
  D.MATERIALS = [
    { id: 'm1', category: 'sbobine', title: 'Lezioni 1–6: limiti e continuità', subject: 'Analisi Matematica I', author: 'Chiara M.', avg: 4.7, count: 38, days: 40 },
    { id: 'm2', category: 'sbobine', title: 'SQL avanzato: JOIN e subquery', subject: 'Basi di Dati', author: 'Davide P.', avg: 4.4, count: 21, days: 12 },
    { id: 'm3', category: 'sbobine', title: 'Puntatori e gestione della memoria in C', subject: 'Programmazione I', author: 'Sara D.', avg: 4.1, count: 15, days: 5 },
    { id: 'm4', category: 'appunti', title: 'Appunti completi del corso', subject: 'Algoritmi e Strutture Dati', author: 'Luca B.', avg: 4.8, count: 52, days: 60 },
    { id: 'm5', category: 'appunti', title: 'Logica, insiemi e relazioni', subject: 'Matematica Discreta', author: 'Elena V.', avg: 4.2, count: 19, days: 25 },
    { id: 'm6', category: 'appunti', title: 'Livello di rete e indirizzamento IP', subject: 'Reti di Calcolatori', author: 'Marco R.', avg: 3.9, count: 11, days: 3 },
    { id: 'm7', category: 'riassunti', title: 'Tutta Architettura in 20 pagine', subject: 'Architettura degli Elaboratori', author: 'Chiara M.', avg: 4.6, count: 44, days: 30 },
    { id: 'm8', category: 'riassunti', title: 'Statistica descrittiva in pillole', subject: 'Statistica', author: 'Giorgia L.', avg: 4.3, count: 27, days: 18 },
    { id: 'm9', category: 'riassunti', title: 'Normalizzazione: dalla 1NF alla BCNF', subject: 'Basi di Dati', author: 'Luca B.', avg: 4.5, count: 30, days: 9 },
    { id: 'm10', category: 'dispense', title: 'Dispensa sugli integrali', subject: 'Analisi Matematica I', author: 'Prof. (ufficiale)', avg: 4.0, count: 12, days: 90 },
    { id: 'm11', category: 'dispense', title: 'Grafi, visite e cammini minimi', subject: 'Algoritmi e Strutture Dati', author: 'Tutor del corso', avg: 4.6, count: 25, days: 45 },
    { id: 'm12', category: 'dispense', title: 'TCP e UDP spiegati bene', subject: 'Reti di Calcolatori', author: 'Davide P.', avg: 4.2, count: 9, days: 7 },
    { id: 'm13', category: 'esercizi', title: '100 derivate svolte passo passo', subject: 'Analisi Matematica I', author: 'Elena V.', avg: 4.9, count: 61, days: 50 },
    { id: 'm14', category: 'esercizi', title: 'Esercizi sulla ricorsione', subject: 'Programmazione I', author: 'Marco R.', avg: 4.3, count: 18, days: 14 },
    { id: 'm15', category: 'esercizi', title: 'Probabilità: esercizi con soluzioni', subject: 'Statistica', author: 'Giorgia L.', avg: 4.1, count: 14, days: 2 },
    { id: 'm16', category: 'prove', title: 'Appelli 2022–2025 con soluzioni', subject: 'Basi di Dati', author: 'Sara D.', avg: 4.8, count: 73, days: 20 },
    { id: 'm17', category: 'prove', title: 'Prove intercorso commentate', subject: 'Architettura degli Elaboratori', author: 'Luca B.', avg: 4.4, count: 33, days: 35 },
    { id: 'm18', category: 'prove', title: 'Scritti di Matematica Discreta', subject: 'Matematica Discreta', author: 'Chiara M.', avg: 4.0, count: 16, days: 11 }
  ];

  /* ---------- Aule (busyRate = probabilità simulata di essere occupata) ---------- */
  D.ROOMS = [
    { id: 'p1', name: 'Aula P1', building: 'Edificio F', seats: 60, busyRate: 0.55 },
    { id: 'p3', name: 'Aula P3', building: 'Edificio F', seats: 40, busyRate: 0.35 },
    { id: 'p4', name: 'Aula P4', building: 'Edificio F', seats: 30, busyRate: 0.45 },
    { id: 'bib', name: 'Sala studio Biblioteca', building: 'Biblioteca', seats: 80, busyRate: 0.25 },
    { id: 'lab2', name: 'Laboratorio 2', building: 'Edificio L', seats: 24, busyRate: 0.6 },
    { id: 'f8', name: 'Aula F8', building: 'Edificio F', seats: 50, busyRate: 0.3 }
  ];

  /* ---------- Gruppi studio di esempio ---------- */
  D.GROUPS = [
    { id: 'g1', subject: 'Algoritmi e Strutture Dati', min: 3, max: 6, members: 4, roomId: 'bib', date: dayOffset(1), time: '15:00', host: 'Luca B.' },
    { id: 'g2', subject: 'Basi di Dati', min: 2, max: 5, members: 5, roomId: 'p3', date: dayOffset(2), time: '10:30', host: 'Sara D.' },
    { id: 'g3', subject: 'Analisi Matematica I', min: 4, max: 12, members: 7, roomId: 'p1', date: dayOffset(3), time: '14:00', host: 'Elena V.' },
    { id: 'g4', subject: 'Reti di Calcolatori', min: 2, max: 4, members: 2, roomId: 'lab2', date: dayOffset(4), time: '17:00', host: 'Marco R.' },
    { id: 'g5', subject: 'Statistica', min: 3, max: 8, members: 3, roomId: 'f8', date: dayOffset(6), time: '09:30', host: 'Giorgia L.' },
    { id: 'g6', subject: 'Programmazione I', min: 2, max: 10, members: 6, roomId: 'p4', date: dayOffset(8), time: '16:30', host: 'Davide P.' }
  ];

  /* ---------- Eventi ---------- */
  D.EVENT_CATEGORIES = {
    campus: ['Webinar', 'Seminario', 'Conferenze', 'Sport', 'Workshop', 'Career day', 'Eventi delle associazioni', 'Orientamento', 'Laboratori'],
    extra: ['Serate', 'Meet&Greet', 'Sport', 'Concerti', 'Aperitivi', 'Cultura', 'Gaming']
  };

  D.EVENTS = [
    { id: 'e1', section: 'campus', category: 'Webinar', title: 'Come si prepara un esame orale (senza panico)', date: dayOffset(2), time: '18:00', place: 'Online', tags: ['Carriera'] },
    { id: 'e2', section: 'campus', category: 'Seminario', title: 'Intelligenza artificiale e basi di dati', date: dayOffset(5), time: '11:00', place: 'Aula Magna', tags: ['Basi di Dati', 'Tecnologia'] },
    { id: 'e3', section: 'campus', category: 'Conferenze', title: 'Reti 5G: cosa cambia davvero', date: dayOffset(9), time: '15:00', place: 'Aula P1', tags: ['Reti di Calcolatori', 'Tecnologia'] },
    { id: 'e4', section: 'campus', category: 'Sport', title: 'Torneo di calcetto interdipartimentale', date: dayOffset(4), time: '16:00', place: 'Campo sportivo', tags: ['Sport'] },
    { id: 'e5', section: 'campus', category: 'Workshop', title: 'Git e GitHub da zero', date: dayOffset(3), time: '14:30', place: 'Laboratorio 2', tags: ['Programmazione I', 'Tecnologia'] },
    { id: 'e6', section: 'campus', category: 'Career day', title: 'Career day Informatica & Ingegneria', date: dayOffset(12), time: '09:30', place: 'Edificio F, atrio', tags: ['Carriera'] },
    { id: 'e7', section: 'campus', category: 'Eventi delle associazioni', title: 'Assemblea aperta Futura 🐜', date: dayOffset(6), time: '13:00', place: 'Aula F8', tags: ['Associazionismo'] },
    { id: 'e8', section: 'campus', category: 'Orientamento', title: 'Scegliere il curriculum del terzo anno', date: dayOffset(10), time: '12:00', place: 'Aula P3', tags: ['Carriera'] },
    { id: 'e9', section: 'campus', category: 'Laboratori', title: 'Lab di algoritmi: sfide di coding', date: dayOffset(7), time: '15:30', place: 'Laboratorio 2', tags: ['Algoritmi e Strutture Dati', 'Gaming'] },
    { id: 'e10', section: 'extra', category: 'Serate', title: 'Serata di benvenuto matricole', date: dayOffset(3), time: '21:30', place: 'Centro città', tags: ['Musica'] },
    { id: 'e11', section: 'extra', category: 'Meet&Greet', title: 'Meet&Greet con ex studenti', date: dayOffset(8), time: '19:00', place: 'Caffè letterario', tags: ['Carriera'] },
    { id: 'e12', section: 'extra', category: 'Sport', title: 'Corsa al tramonto sul lungomare', date: dayOffset(5), time: '18:30', place: 'Lungomare', tags: ['Sport'] },
    { id: 'e13', section: 'extra', category: 'Concerti', title: 'Live band universitarie', date: dayOffset(11), time: '21:00', place: 'Arena estiva', tags: ['Musica'] },
    { id: 'e14', section: 'extra', category: 'Aperitivi', title: 'Aperitivo di fine sessione', date: dayOffset(14), time: '19:30', place: 'Piazza centrale', tags: ['Viaggi', 'Musica'] },
    { id: 'e15', section: 'extra', category: 'Cultura', title: 'Visita guidata al museo archeologico', date: dayOffset(9), time: '10:00', place: 'Museo civico', tags: ['Cultura'] },
    { id: 'e16', section: 'extra', category: 'Gaming', title: 'LAN party e torneo di videogiochi', date: dayOffset(6), time: '20:00', place: 'Sala giochi convenzionata', tags: ['Gaming'] }
  ];

  /* ---------- Chat di esempio (min = minuti fa) ---------- */
  D.CHAT_THREADS = [
    { id: 'c1', type: 'private', name: 'Luca B.', avatar: 'LB', messages: [
      { from: 'Luca B.', text: 'Ciao! Domani vieni al gruppo di Algoritmi?', min: 95 },
      { from: 'me', text: 'Sì, alle 15 in biblioteca giusto?', min: 90 },
      { from: 'Luca B.', text: 'Esatto, porto gli esercizi sui grafi 💪', min: 88 }
    ] },
    { id: 'c2', type: 'private', name: 'Sara D.', avatar: 'SD', messages: [
      { from: 'Sara D.', text: 'Hai visto che hanno caricato gli appelli di Basi di Dati?', min: 300 }
    ] },
    { id: 'c3', type: 'group', name: 'Gruppo ASD — appello di gennaio', avatar: '👥', messages: [
      { from: 'Elena V.', text: 'Qualcuno ha capito Dijkstra con l\'heap?', min: 240 },
      { from: 'Marco R.', text: 'Domani lo rifacciamo alla lavagna!', min: 230 }
    ] },
    { id: 'c4', type: 'group', name: 'Matricole Informatica 25/26', avatar: '🎓', messages: [
      { from: 'Giorgia L.', text: 'Benvenuti a tutti! Qui ci scambiamo info sui corsi 🐜', min: 2000 },
      { from: 'Davide P.', text: 'Qualcuno sa se Analisi ha l\'intercorso?', min: 1500 }
    ] },
    { id: 'c5', type: 'event', name: 'Workshop Git e GitHub', avatar: '📍', messages: [
      { from: 'Staff Futura', text: 'Portate il portatile carico, grazie!', min: 600 }
    ] }
  ];

  /* ---------- Bacheca anonima di esempio (h = ore fa) ---------- */
  D.BOARD_SEED = [
    { id: 'p1', type: 'permanent', text: 'A chi ha lasciato una borraccia viola in Aula P3 stamattina: è alla portineria dell\'Edificio F 💜', h: 2 },
    { id: 'p2', type: 'temporary', text: 'Oggi distributori del secondo piano fuori servizio, attrezzatevi ☕', h: 3 },
    { id: 'p3', type: 'instant', text: 'Al ragazzo con la felpa gialla in biblioteca: grazie per il caricabatterie, mi hai salvato la giornata!', h: 1 },
    { id: 'p4', type: 'permanent', text: 'Cerco compagni per il progetto di Programmazione: scrivete in chat!', h: 24 * 8 },
    { id: 'p5', type: 'temporary', text: 'Lezione di Reti spostata in Aula P1 (solo per ieri).', h: 30 }
  ];

  /* ---------- Domande delle sfide ---------- */
  D.QUESTIONS = {
    trivia: [
      { subject: 'Analisi Matematica I', q: 'Qual è la derivata di sin(x)?', options: ['cos(x)', '−cos(x)', '−sin(x)', 'tan(x)'], answer: 0 },
      { subject: 'Algoritmi e Strutture Dati', q: 'Qual è la complessità di Quicksort nel caso peggiore?', options: ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'], answer: 1 },
      { subject: 'Basi di Dati', q: 'Quale comando SQL elimina righe da una tabella?', options: ['DROP', 'REMOVE', 'DELETE', 'ERASE'], answer: 2 },
      { subject: 'Reti di Calcolatori', q: 'Su quale livello ISO/OSI opera il protocollo IP?', options: ['Trasporto', 'Rete', 'Collegamento', 'Applicazione'], answer: 1 },
      { subject: 'Architettura degli Elaboratori', q: 'Quanti bit ci sono in un byte?', options: ['4', '8', '16', '32'], answer: 1 },
      { subject: 'Statistica', q: 'Qual è la mediana di 2, 3, 7, 9, 10?', options: ['3', '6,2', '7', '9'], answer: 2 },
      { subject: 'Programmazione I', q: 'In C, quale operatore restituisce l\'indirizzo di una variabile?', options: ['*', '&', '->', '#'], answer: 1 },
      { subject: 'Matematica Discreta', q: 'Quanti sottoinsiemi ha un insieme di 4 elementi?', options: ['8', '12', '16', '24'], answer: 2 },
      { subject: 'Analisi Matematica I', q: 'Quanto vale il limite di sin(x)/x per x → 0?', options: ['0', '1', '∞', 'Non esiste'], answer: 1 },
      { subject: 'Algoritmi e Strutture Dati', q: 'Quale struttura dati segue la politica LIFO?', options: ['Coda', 'Pila', 'Heap', 'Albero binario'], answer: 1 }
    ],
    truefalse: [
      { subject: 'Algoritmi e Strutture Dati', q: 'La ricerca binaria richiede un array ordinato.', answer: true },
      { subject: 'Basi di Dati', q: 'Una chiave primaria può contenere valori NULL.', answer: false },
      { subject: 'Reti di Calcolatori', q: 'TCP garantisce la consegna ordinata dei dati.', answer: true },
      { subject: 'Statistica', q: 'La media è sempre uguale alla mediana.', answer: false },
      { subject: 'Analisi Matematica I', q: 'Una funzione derivabile in un punto è anche continua in quel punto.', answer: true },
      { subject: 'Matematica Discreta', q: 'Il numero 1 è un numero primo.', answer: false },
      { subject: 'Programmazione I', q: 'In C gli indici degli array partono da 1.', answer: false },
      { subject: 'Architettura degli Elaboratori', q: 'La RAM è una memoria volatile.', answer: true }
    ],
    multiple: [
      { subject: 'Programmazione I', q: 'Quale di questi NON è un linguaggio di programmazione?', options: ['Python', 'HTML', 'Java'], answer: 1 },
      { subject: 'Reti di Calcolatori', q: 'Quale porta usa di default HTTPS?', options: ['80', '443', '21'], answer: 1 },
      { subject: 'Basi di Dati', q: 'Quale forma normale elimina le dipendenze transitive?', options: ['1NF', '2NF', '3NF', 'Nessuna'], answer: 2 },
      { subject: 'Algoritmi e Strutture Dati', q: 'Quale algoritmo trova i cammini minimi con pesi non negativi?', options: ['DFS', 'Dijkstra', 'Kruskal', 'Prim'], answer: 1 },
      { subject: 'Architettura degli Elaboratori', q: 'Quale componente esegue le istruzioni di un programma?', options: ['RAM', 'CPU', 'Disco', 'Bus'], answer: 1 },
      { subject: 'Statistica', q: 'Quale di questi è un indice di dispersione?', options: ['Media', 'Moda', 'Mediana', 'Varianza', 'Frequenza'], answer: 3 },
      { subject: 'Analisi Matematica I', q: 'Quanto vale l\'integrale di 2x tra 0 e 3?', options: ['3', '6', '9', '12', '18'], answer: 2 },
      { subject: 'Matematica Discreta', q: 'Quanti archi ha un albero con 10 nodi?', options: ['8', '9', '10', '11', '45'], answer: 1 }
    ],
    flashcards: [
      { subject: 'Programmazione I', term: 'Ricorsione', def: 'Funzione che chiama sé stessa' },
      { subject: 'Basi di Dati', term: 'Chiave esterna', def: 'Attributo che riferisce la chiave di un\'altra tabella' },
      { subject: 'Analisi Matematica I', term: 'Derivata', def: 'Tasso di variazione istantaneo di una funzione' },
      { subject: 'Algoritmi e Strutture Dati', term: 'Pila', def: 'Struttura dati LIFO' },
      { subject: 'Statistica', term: 'Varianza', def: 'Media dei quadrati degli scarti dalla media' },
      { subject: 'Reti di Calcolatori', term: 'Indirizzo IP', def: 'Identificativo di un host in rete' },
      { subject: 'Architettura degli Elaboratori', term: 'Cache', def: 'Memoria piccola e veloce vicina alla CPU' },
      { subject: 'Matematica Discreta', term: 'Grafo', def: 'Insieme di nodi collegati da archi' },
      { subject: 'Programmazione I', term: 'Compilatore', def: 'Traduce il sorgente in codice macchina' },
      { subject: 'Statistica', term: 'Moda', def: 'Valore più frequente in un insieme di dati' }
    ]
  };

  /* ---------- Distintivi ---------- */
  D.BADGES = [
    { id: 'first_correct', icon: '🐣', name: 'Primi passi', desc: 'Prima risposta corretta' },
    { id: 'quiz_done', icon: '🎯', name: 'Sfida completata', desc: 'Completa una sfida' },
    { id: 'perfect', icon: '💯', name: 'Perfetto!', desc: 'Tutte giuste in una sfida' },
    { id: 'flash_master', icon: '⚡', name: 'Memoria d\'acciaio', desc: 'Completa le flashcard' },
    { id: 'duel_win', icon: '⚔️', name: 'Duellante', desc: 'Vinci una sfida contro un amico' },
    { id: 'points_100', icon: '💎', name: 'Cento punti', desc: 'Raggiungi 100 punti' },
    { id: 'level_3', icon: '🚀', name: 'Livello 3', desc: 'Raggiungi il livello 3' },
    { id: 'uploader', icon: '📤', name: 'Generoso', desc: 'Condividi un materiale' },
    { id: 'reviewer', icon: '⭐', name: 'Critico', desc: 'Valuta un materiale' },
    { id: 'team_player', icon: '🤝', name: 'Gioco di squadra', desc: 'Crea o unisciti a un gruppo' },
    { id: 'social', icon: '🎉', name: 'Animale sociale', desc: 'Partecipa a un evento' },
    { id: 'voice', icon: '📌', name: 'Voce anonima', desc: 'Pubblica in bacheca' }
  ];

  /* ---------- Amici e tornei (simulati) ---------- */
  D.FRIENDS = [
    { id: 'f1', name: 'Chiara M.', points: 420, avatar: 'CM' },
    { id: 'f2', name: 'Luca B.', points: 340, avatar: 'LB' },
    { id: 'f3', name: 'Sara D.', points: 275, avatar: 'SD' },
    { id: 'f4', name: 'Marco R.', points: 190, avatar: 'MR' },
    { id: 'f5', name: 'Davide P.', points: 120, avatar: 'DP' },
    { id: 'f6', name: 'Elena V.', points: 65, avatar: 'EV' }
  ];

  D.TOURNAMENTS = [
    { id: 't1', subject: 'Algoritmi e Strutture Dati', endsInDays: 3, participants: 48, top: ['Chiara M.', 'Luca B.', 'Marco R.'] },
    { id: 't2', subject: 'Basi di Dati', endsInDays: 5, participants: 36, top: ['Sara D.', 'Davide P.', 'Chiara M.'] },
    { id: 't3', subject: 'Analisi Matematica I', endsInDays: 6, participants: 71, top: ['Elena V.', 'Luca B.', 'Giorgia L.'] },
    { id: 't4', subject: 'Reti di Calcolatori', endsInDays: 9, participants: 22, top: ['Marco R.', 'Sara D.', 'Davide P.'] }
  ];

  D.FRIEND_ACTIVITY = [
    { who: 'Chiara M.', what: 'ha fatto 5/5 nel Trivia di Algoritmi', h: 1 },
    { who: 'Luca B.', what: 'ha sbloccato il distintivo ⚔️ Duellante', h: 3 },
    { who: 'Sara D.', what: 'si è iscritta al torneo di Basi di Dati', h: 6 },
    { who: 'Marco R.', what: 'ha raggiunto il livello 2', h: 20 }
  ];

  /* ---------- Piani e sconti ---------- */
  D.PLANS = [
    { id: 'free', name: 'Free', period: '', discount: 0, features: ['Profilo e community', 'Gruppi studio ed eventi', 'Sfide giornaliere'] },
    { id: 'monthly', name: 'Mensile', period: '/mese', discount: 0, features: ['Tutto il piano Free', 'Funzioni premium (da definire)'] },
    { id: 'semester', name: 'Semestrale', period: '/semestre', discount: 15, features: ['Tutto il piano Mensile', 'Risparmi il 15%'] },
    { id: 'annual', name: 'Annuale', period: '/anno', discount: 35, features: ['Tutto il piano Mensile', 'Risparmi il 35%'] }
  ];

  D.DISCOUNTS = [
    { id: 'inCorso', label: 'Sono in corso', short: 'In corso' },
    { id: 'isee', label: 'Ho un ISEE inferiore a €35.000', short: 'ISEE < €35.000' },
    { id: 'cfu', label: 'Ho acquisito più di 3/7 dei CFU previsti', short: 'CFU > 3/7' }
  ];
})(window.FA);
