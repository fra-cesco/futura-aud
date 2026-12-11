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

  /* Selettore di Google Drive (Google Picker): chiavi del progetto Google Cloud dell'associazione.
     Vuote = si usa solo il link di condivisione. apiKey e clientId finiscono comunque nel browser,
     ma vanno limitati al dominio del sito nella console di Google Cloud. */
  D.GOOGLE_DRIVE = { apiKey: '', clientId: '', appId: '' };

  /* ---------- Ruoli utente ---------- */
  D.ROLES = [
    { id: 'studente', label: 'Studente', icon: '🎓', color: 'badge', desc: 'Tutti gli utenti.' },
    { id: 'studente_plus', label: 'Studente+', icon: '⭐', color: 'badge-yellow', desc: 'Condivide materiale didattico o contribuisce agli eventi.' },
    { id: 'associato', label: 'Associato', icon: '🤝', color: 'badge-teal', desc: 'Ha espresso preferenze per una o più associazioni studentesche.' },
    { id: 'referente', label: 'Referente', icon: '📣', color: 'badge-orange', desc: 'Referente di un\'associazione studentesca.' },
    { id: 'rappresentante', label: 'Rappresentante', icon: '🏛️', color: 'badge-pink', desc: 'Rappresentante negli organi di dipartimento.' },
    { id: 'associazione', label: 'Associazione studentesca', icon: '🐜', color: 'badge-solid', desc: 'Account condiviso da referenti e rappresentanti dell\'associazione.' }
  ];

  /* ---------- Percorso di default del profilo demo (vedi data-disamis.js) ---------- */
  D.DEFAULT_PATH = { courseCode: 'SA127', curriculumId: 'management', year: 2 };

  // Materie usate dai contenuti demo (materiale, gruppi, domande): esami di Economia e Management (L-18)
  D.SUBJECTS = [
    'Economia aziendale',
    'Matematica',
    'Microeconomia',
    'Macroeconomia',
    'Diritto privato',
    'Statistica',
    'Ragioneria generale e applicata',
    'Economia e gestione delle imprese',
    'Organizzazione aziendale',
    'Diritto commerciale',
    'Marketing',
    'Finanza aziendale'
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
    { id: 'm1', category: 'sbobine', title: 'Lezioni 1–6: il sistema azienda', subject: 'Economia aziendale', author: 'Chiara M.', avg: 4.7, count: 38, days: 40 },
    { id: 'm2', category: 'sbobine', title: 'Domanda, offerta ed equilibrio di mercato', subject: 'Microeconomia', author: 'Davide P.', avg: 4.4, count: 21, days: 12 },
    { id: 'm3', category: 'sbobine', title: 'Il contratto: elementi essenziali e invalidità', subject: 'Diritto privato', author: 'Sara D.', avg: 4.1, count: 15, days: 5 },
    { id: 'm4', category: 'appunti', title: 'Appunti completi del corso', subject: 'Ragioneria generale e applicata', author: 'Luca B.', avg: 4.8, count: 52, days: 60 },
    { id: 'm5', category: 'appunti', title: 'PIL, inflazione e politica monetaria', subject: 'Macroeconomia', author: 'Elena V.', avg: 4.2, count: 19, days: 25 },
    { id: 'm6', category: 'appunti', title: 'Le società di capitali', subject: 'Diritto commerciale', author: 'Marco R.', avg: 3.9, count: 11, days: 3 },
    { id: 'm7', category: 'riassunti', title: 'Tutto il corso in 20 pagine', subject: 'Economia e gestione delle imprese', author: 'Chiara M.', avg: 4.6, count: 44, days: 30 },
    { id: 'm8', category: 'riassunti', title: 'Statistica descrittiva in pillole', subject: 'Statistica', author: 'Giorgia L.', avg: 4.3, count: 27, days: 18 },
    { id: 'm9', category: 'riassunti', title: 'Marketing mix e segmentazione', subject: 'Marketing', author: 'Luca B.', avg: 4.5, count: 30, days: 9 },
    { id: 'm10', category: 'dispense', title: 'Dispensa su derivate e integrali', subject: 'Matematica', author: 'Materiale del corso', avg: 4.0, count: 12, days: 90 },
    { id: 'm11', category: 'dispense', title: 'Strutture e modelli organizzativi', subject: 'Organizzazione aziendale', author: 'Tutor del corso', avg: 4.6, count: 25, days: 45 },
    { id: 'm12', category: 'dispense', title: 'VAN, TIR e scelte di investimento', subject: 'Finanza aziendale', author: 'Davide P.', avg: 4.2, count: 9, days: 7 },
    { id: 'm13', category: 'esercizi', title: '100 esercizi di matematica svolti passo passo', subject: 'Matematica', author: 'Elena V.', avg: 4.9, count: 61, days: 50 },
    { id: 'm14', category: 'esercizi', title: 'Scritture in partita doppia: esercizi', subject: 'Ragioneria generale e applicata', author: 'Marco R.', avg: 4.3, count: 18, days: 14 },
    { id: 'm15', category: 'esercizi', title: 'Probabilità: esercizi con soluzioni', subject: 'Statistica', author: 'Giorgia L.', avg: 4.1, count: 14, days: 2 },
    { id: 'm16', category: 'prove', title: 'Tracce d\'esame con soluzioni', subject: 'Microeconomia', author: 'Sara D.', avg: 4.8, count: 73, days: 20 },
    { id: 'm17', category: 'prove', title: 'Prove intercorso commentate', subject: 'Economia aziendale', author: 'Luca B.', avg: 4.4, count: 33, days: 35 },
    { id: 'm18', category: 'prove', title: 'Domande frequenti all\'orale', subject: 'Diritto commerciale', author: 'Chiara M.', avg: 4.0, count: 16, days: 11 }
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
    { id: 'g1', subject: 'Ragioneria generale e applicata', min: 3, max: 6, members: 4, roomId: 'bib', date: dayOffset(1), time: '15:00', host: 'Luca B.' },
    { id: 'g2', subject: 'Economia e gestione delle imprese', min: 2, max: 5, members: 5, roomId: 'p3', date: dayOffset(2), time: '10:30', host: 'Sara D.' },
    { id: 'g3', subject: 'Matematica', min: 4, max: 12, members: 7, roomId: 'p1', date: dayOffset(3), time: '14:00', host: 'Elena V.' },
    { id: 'g4', subject: 'Diritto privato', min: 2, max: 4, members: 2, roomId: 'lab2', date: dayOffset(4), time: '17:00', host: 'Marco R.' },
    { id: 'g5', subject: 'Statistica', min: 3, max: 8, members: 3, roomId: 'f8', date: dayOffset(6), time: '09:30', host: 'Giorgia L.' },
    { id: 'g6', subject: 'Microeconomia', min: 2, max: 10, members: 6, roomId: 'p4', date: dayOffset(8), time: '16:30', host: 'Davide P.' }
  ];

  /* ---------- Eventi ---------- */
  D.EVENT_CATEGORIES = {
    campus: ['Webinar', 'Seminario', 'Conferenze', 'Sport', 'Workshop', 'Career day', 'Eventi delle associazioni', 'Orientamento', 'Laboratori'],
    extra: ['Serate', 'Meet&Greet', 'Sport', 'Concerti', 'Aperitivi', 'Cultura', 'Gaming']
  };

  D.EVENTS = [
    { id: 'e1', section: 'campus', category: 'Webinar', title: 'Come si prepara un esame orale (senza panico)', date: dayOffset(2), time: '18:00', place: 'Online', tags: ['Carriera'] },
    { id: 'e2', section: 'campus', category: 'Seminario', title: 'Intelligenza artificiale e strategie d\'impresa', date: dayOffset(5), time: '11:00', place: 'Aula Magna', tags: ['Economia e gestione delle imprese', 'Tecnologia'] },
    { id: 'e3', section: 'campus', category: 'Conferenze', title: 'Finanza sostenibile e rating ESG', date: dayOffset(9), time: '15:00', place: 'Aula P1', tags: ['Finanza aziendale', 'Carriera'] },
    { id: 'e4', section: 'campus', category: 'Sport', title: 'Torneo di calcetto interdipartimentale', date: dayOffset(4), time: '16:00', place: 'Campo sportivo', tags: ['Sport'] },
    { id: 'e5', section: 'campus', category: 'Workshop', title: 'Excel per l\'analisi dei dati aziendali', date: dayOffset(3), time: '14:30', place: 'Laboratorio 2', tags: ['Statistica', 'Tecnologia'] },
    { id: 'e6', section: 'campus', category: 'Career day', title: 'Career day Economia & Management', date: dayOffset(12), time: '09:30', place: 'Edificio F, atrio', tags: ['Carriera'] },
    { id: 'e7', section: 'campus', category: 'Eventi delle associazioni', title: 'Assemblea aperta Futura 🐜', date: dayOffset(6), time: '13:00', place: 'Aula F8', tags: ['Associazionismo'] },
    { id: 'e8', section: 'campus', category: 'Orientamento', title: 'Come scegliere il curriculum giusto', date: dayOffset(10), time: '12:00', place: 'Aula P3', tags: ['Carriera'] },
    { id: 'e9', section: 'campus', category: 'Laboratori', title: 'Business game: simula la tua impresa', date: dayOffset(7), time: '15:30', place: 'Laboratorio 2', tags: ['Economia aziendale', 'Gaming'] },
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
      { from: 'Luca B.', text: 'Ciao! Domani vieni al gruppo di Ragioneria?', min: 95 },
      { from: 'me', text: 'Sì, alle 15 in biblioteca giusto?', min: 90 },
      { from: 'Luca B.', text: 'Esatto, porto gli esercizi sulla partita doppia 💪', min: 88 }
    ] },
    { id: 'c2', type: 'private', name: 'Sara D.', avatar: 'SD', messages: [
      { from: 'Sara D.', text: 'Hai visto che hanno caricato le tracce di Microeconomia?', min: 300 }
    ] },
    { id: 'c3', type: 'group', name: 'Gruppo Ragioneria — appello di gennaio', avatar: '👥', messages: [
      { from: 'Elena V.', text: 'Qualcuno ha capito le scritture di assestamento?', min: 240 },
      { from: 'Marco R.', text: 'Domani le rifacciamo alla lavagna!', min: 230 }
    ] },
    { id: 'c4', type: 'group', name: 'Matricole Economia e Management 26/27', avatar: '🎓', messages: [
      { from: 'Giorgia L.', text: 'Benvenuti a tutti! Qui ci scambiamo info sui corsi 🐜', min: 2000 },
      { from: 'Davide P.', text: 'Qualcuno sa se Matematica ha la prova intercorso?', min: 1500 }
    ] },
    { id: 'c5', type: 'event', name: 'Workshop Excel per l\'analisi dei dati', avatar: '📍', messages: [
      { from: 'Staff Futura', text: 'Portate il portatile carico, grazie!', min: 600 }
    ] }
  ];

  /* ---------- Bacheca anonima di esempio (h = ore fa) ---------- */
  D.BOARD_SEED = [
    { id: 'p1', type: 'permanent', text: 'A chi ha lasciato una borraccia viola in Aula P3 stamattina: è alla portineria dell\'Edificio F 💜', h: 2 },
    { id: 'p2', type: 'temporary', text: 'Oggi distributori del secondo piano fuori servizio, attrezzatevi ☕', h: 3 },
    { id: 'p3', type: 'instant', text: 'Al ragazzo con la felpa gialla in biblioteca: grazie per il caricabatterie, mi hai salvato la giornata!', h: 1 },
    { id: 'p4', type: 'permanent', text: 'Cerco compagni per il project work di Marketing: scrivete in chat!', h: 24 * 8 },
    { id: 'p5', type: 'temporary', text: 'Lezione di Statistica spostata in Aula P1 (solo per ieri).', h: 30 }
  ];

  /* ---------- Domande delle sfide ---------- */
  D.QUESTIONS = {
    trivia: [
      { subject: 'Economia aziendale', q: 'Nello stato patrimoniale, il patrimonio netto è dato da…', options: ['Attività − Passività', 'Ricavi − Costi', 'Attività + Passività', 'Utile − Imposte'], answer: 0 },
      { subject: 'Microeconomia', q: 'In concorrenza perfetta, l\'impresa sceglie la quantità per cui il prezzo è uguale…', options: ['al costo marginale', 'al costo fisso', 'al costo medio fisso', 'al ricavo totale'], answer: 0 },
      { subject: 'Macroeconomia', q: 'Il PIL misura…', options: ['il valore dei beni e servizi finali prodotti in un anno', 'il totale delle esportazioni', 'la ricchezza delle famiglie', 'il debito pubblico'], answer: 0 },
      { subject: 'Matematica', q: 'Qual è la derivata di x²?', options: ['x', '2x', '2', 'x³/3'], answer: 1 },
      { subject: 'Statistica', q: 'Qual è la mediana di 2, 3, 7, 9, 10?', options: ['3', '6,2', '7', '9'], answer: 2 },
      { subject: 'Diritto privato', q: 'A che età si acquista la capacità di agire?', options: ['16 anni', '18 anni', '21 anni', '14 anni'], answer: 1 },
      { subject: 'Marketing', q: 'Le “4P” del marketing mix sono prodotto, prezzo, promozione e…', options: ['persone', 'distribuzione (place)', 'pubblicità', 'profitto'], answer: 1 },
      { subject: 'Ragioneria generale e applicata', q: 'Con il metodo della partita doppia ogni operazione si registra…', options: ['solo in Dare', 'in Dare e in Avere per lo stesso importo', 'solo in Avere', 'solo a fine esercizio'], answer: 1 },
      { subject: 'Diritto commerciale', q: 'Nella S.p.A. delle obbligazioni sociali risponde…', options: ['ogni socio illimitatamente', 'soltanto la società con il suo patrimonio', 'solo il socio di maggioranza', 'lo Stato'], answer: 1 },
      { subject: 'Finanza aziendale', q: 'Il VAN di un progetto si ottiene…', options: ['attualizzando i flussi di cassa futuri e sottraendo l\'investimento iniziale', 'sommando i ricavi previsti', 'dividendo l\'utile per il capitale', 'moltiplicando ROE e ROI'], answer: 0 }
    ],
    truefalse: [
      { subject: 'Microeconomia', q: 'Per un bene normale, se il reddito aumenta la domanda aumenta.', answer: true },
      { subject: 'Macroeconomia', q: 'L\'inflazione è una diminuzione generalizzata dei prezzi.', answer: false },
      { subject: 'Statistica', q: 'La media è sempre uguale alla mediana.', answer: false },
      { subject: 'Matematica', q: 'Una funzione derivabile in un punto è anche continua in quel punto.', answer: true },
      { subject: 'Diritto privato', q: 'Un contratto, per essere valido, richiede sempre la forma scritta.', answer: false },
      { subject: 'Economia aziendale', q: 'L\'ammortamento ripartisce il costo di un bene pluriennale su più esercizi.', answer: true },
      { subject: 'Ragioneria generale e applicata', q: 'Il bilancio d\'esercizio comprende stato patrimoniale, conto economico, rendiconto finanziario e nota integrativa.', answer: true },
      { subject: 'Diritto commerciale', q: 'La S.r.l. è una società di persone.', answer: false }
    ],
    multiple: [
      { subject: 'Economia e gestione delle imprese', q: 'Chi ha proposto il modello delle “cinque forze competitive”?', options: ['Michael Porter', 'Philip Kotler', 'Adam Smith'], answer: 0 },
      { subject: 'Marketing', q: 'La segmentazione del mercato consiste nel…', options: ['dividere il mercato in gruppi di clienti omogenei', 'fissare il prezzo più basso', 'ridurre i costi di produzione'], answer: 0 },
      { subject: 'Macroeconomia', q: 'Chi decide la politica monetaria nell\'area euro?', options: ['Il Governo italiano', 'La Banca centrale europea', 'La Commissione europea', 'Il Parlamento europeo'], answer: 1 },
      { subject: 'Economia aziendale', q: 'Quale di questi è un indice di redditività?', options: ['ROE', 'Indice di liquidità', 'Rapporto di indebitamento', 'Indice di disponibilità'], answer: 0 },
      { subject: 'Diritto privato', q: 'Quale di questi NON è un requisito del contratto secondo l\'art. 1325 c.c.?', options: ['Accordo delle parti', 'Causa', 'Oggetto', 'Prezzo'], answer: 3 },
      { subject: 'Statistica', q: 'Quale di questi è un indice di dispersione?', options: ['Media', 'Moda', 'Mediana', 'Varianza', 'Frequenza'], answer: 3 },
      { subject: 'Matematica', q: 'Quanto vale l\'integrale di 2x tra 0 e 3?', options: ['3', '6', '9', '12', '18'], answer: 2 },
      { subject: 'Microeconomia', q: 'In quale forma di mercato c\'è un solo venditore?', options: ['Concorrenza perfetta', 'Monopolio', 'Oligopolio', 'Concorrenza monopolistica', 'Duopolio'], answer: 1 }
    ],
    flashcards: [
      { subject: 'Economia aziendale', term: 'ROI', def: 'Redditività del capitale investito' },
      { subject: 'Economia aziendale', term: 'Break-even point', def: 'Volume in cui ricavi e costi totali si eguagliano' },
      { subject: 'Microeconomia', term: 'Elasticità della domanda', def: 'Sensibilità della quantità domandata al prezzo' },
      { subject: 'Macroeconomia', term: 'Inflazione', def: 'Aumento generalizzato del livello dei prezzi' },
      { subject: 'Statistica', term: 'Varianza', def: 'Media dei quadrati degli scarti dalla media' },
      { subject: 'Ragioneria generale e applicata', term: 'Patrimonio netto', def: 'Differenza tra attività e passività' },
      { subject: 'Marketing', term: 'Marketing mix', def: 'Prodotto, prezzo, distribuzione e promozione' },
      { subject: 'Matematica', term: 'Derivata', def: 'Tasso di variazione istantaneo di una funzione' },
      { subject: 'Diritto privato', term: 'Capacità di agire', def: 'Idoneità a compiere validamente atti giuridici' },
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
    { id: 't1', subject: 'Economia aziendale', endsInDays: 3, participants: 48, top: ['Chiara M.', 'Luca B.', 'Marco R.'] },
    { id: 't2', subject: 'Microeconomia', endsInDays: 5, participants: 36, top: ['Sara D.', 'Davide P.', 'Chiara M.'] },
    { id: 't3', subject: 'Statistica', endsInDays: 6, participants: 71, top: ['Elena V.', 'Luca B.', 'Giorgia L.'] },
    { id: 't4', subject: 'Diritto privato', endsInDays: 9, participants: 22, top: ['Marco R.', 'Sara D.', 'Davide P.'] }
  ];

  D.FRIEND_ACTIVITY = [
    { who: 'Chiara M.', what: 'ha fatto 5/5 nel Trivia di Economia aziendale', h: 1 },
    { who: 'Luca B.', what: 'ha sbloccato il distintivo ⚔️ Duellante', h: 3 },
    { who: 'Sara D.', what: 'si è iscritta al torneo di Microeconomia', h: 6 },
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
