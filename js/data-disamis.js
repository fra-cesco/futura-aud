/* =========================================================
   Futura AUD — piani di studio del DISA-MIS (Università di Salerno).
   Fonte: "Piano degli studi a.a. 2026/2027" pubblicati su corsi.unisa.it
   (https://corsi.unisa.it/uploads/rescue/__piano-studi-cds/2026/<CODICE>.pdf).
   Denominazioni e CFU trascritti dai PDF ufficiali; i nomi scritti in
   maiuscolo nei PDF sono riportati con iniziale maiuscola.

   Formato di ogni anno: elenco di voci
     ['Nome insegnamento', CFU]           esame
     ['Nome attività', CFU, 'x']          attività non d'esame (lingua, tirocinio, prova finale, scelta libera…)
     { choose: 'regola', cfu, options }   gruppo a scelta
   ========================================================= */
(function (FA) {
  'use strict';

  const D = FA.data;

  D.DEPARTMENT = {
    short: 'DISA-MIS',
    university: 'Università degli Studi di Salerno',
    academicYear: '2026/2027',
    sourceUrl: 'https://www.disa.unisa.it/didattica/offerta-formativa'
  };

  const pdf = (code) => 'https://corsi.unisa.it/uploads/rescue/__piano-studi-cds/2026/' + code + '.pdf';

  /* ---------- Blocchi ripetuti ---------- */
  const L18_YEAR1 = [
    ['Economia aziendale', 12], ['Matematica', 10], ['Microeconomia', 8], ['Macroeconomia', 8],
    ['Diritto privato', 10], ['Prova di lingua inglese', 5, 'x']
  ];
  const LANG_I = (cfu) => ({ choose: 'Una lingua straniera a scelta tra', cfu, options: [
    'Lingua, cultura e istituzioni dei paesi di lingua spagnola I',
    'Lingua, cultura e istituzioni dei paesi di lingua francese I',
    'Lingua e linguistica inglese I'] });
  const LANG_II = (cfu) => ({ choose: 'Una lingua straniera a scelta tra', cfu, options: [
    'Lingua, cultura e istituzioni dei paesi di lingua spagnola II',
    'Lingua, cultura e istituzioni dei paesi di lingua francese II',
    'Lingua e linguistica inglese II'] });
  const LANG_LM = { choose: 'Una lingua straniera a scelta tra', cfu: 12, options: [
    'Lingua, cultura e istituzioni dei paesi di lingua spagnola magistrale',
    'Lingua, cultura e istituzioni dei paesi di lingua francese magistrale',
    'Lingua e linguistica inglese magistrale'] };
  const LANG_LM_LAB = { choose: 'Una lingua straniera a scelta tra', cfu: 12, options: [
    'Lingua, cultura e istituzioni dei paesi di lingua spagnola magistrale con lab.',
    'Lingua, cultura e istituzioni dei paesi di lingua francese magistrale con lab.',
    'Lingua e linguistica inglese magistrale con lab.'] };

  D.COURSES = [
    /* ===================== L-18 ===================== */
    {
      code: 'SA127', name: 'Economia e Management', cls: 'L-18', level: 'Laurea triennale', years: 3, cfu: 180,
      site: 'https://corsi.unisa.it/economia-e-management', planUrl: pdf('SA127'),
      curricula: [
        { id: 'management', name: 'Management', plan: [
          L18_YEAR1,
          [['Gestione e controllo della qualità', 10], ['Ragioneria generale e applicata', 10], ['Economia e gestione delle imprese', 12],
            ['Statistica', 9], ['Organizzazione aziendale', 10], ['Prova di Informatica', 3, 'x'],
            ['Altre conoscenze utili per l\'inserimento nel mondo del lavoro', 3, 'x'], ['Scelta libera', 5, 'x']],
          [['Creazione d\'impresa', 10], ['Bilanci d\'impresa', 12], ['Finanza aziendale', 8], ['Diritto commerciale', 12],
            ['Marketing', 10], ['Scelta libera', 10, 'x'], ['Prova finale', 3, 'x']]
        ] },
        { id: 'management-informatica', name: 'Management e informatica', plan: [
          L18_YEAR1,
          [['Programmazione dei computer', 12], ['Ragioneria generale e applicata', 6], ['Economia e gestione delle imprese', 12],
            ['Matematica e statistica', 10], ['Algoritmi e strutture dati', 12], ['Management digitale', 8],
            ['Altre conoscenze utili per l\'inserimento nel mondo del lavoro', 3, 'x'], ['Scelta libera', 5, 'x']],
          [['Service management', 5], ['Diritto della technology innovation', 5], ['Diritto commerciale', 8], ['Basi di dati', 12],
            ['Inferenza statistica', 6], ['Progettazione del software', 10], ['Scelta libera', 10, 'x'], ['Prova finale', 3, 'x']]
        ] },
        { id: 'afc', name: 'Amministrazione, finanza e controllo', plan: [
          L18_YEAR1,
          [['Ragioneria generale e applicata', 12], ['Economia e gestione delle imprese', 12],
            ['Progettazione organizzativa e contabilità direzionale', 12], ['Statistica', 9], ['Diritto tributario', 5],
            ['Prova di Informatica', 3, 'x'], ['Altre conoscenze utili per l\'inserimento nel mondo del lavoro', 3, 'x'], ['Scelta libera', 5, 'x']],
          [['Bilancio e principi contabili', 12], ['Business planning', 10], ['Corporate banking', 10],
            ['Analisi e valutazione d\'azienda', 9], ['Diritto commerciale', 12], ['Scelta libera', 10, 'x'], ['Prova finale', 3, 'x']]
        ] },
        { id: 'sostenibilita', name: 'Management e sostenibilità', plan: [
          L18_YEAR1,
          [['Economia e gestione delle imprese', 12], ['Management del cambiamento', 6], ['Contabilità e bilancio', 12],
            ['Environmental sustainability', 10], ['Statistica', 9], ['Organizzazione e analisi dei processi aziendali', 10],
            ['Prova di Informatica', 3, 'x'], ['Altre conoscenze utili per l\'inserimento nel mondo del lavoro', 3, 'x'], ['Scelta libera', 5, 'x']],
          [['Marketing', 10], ['Diritto per il marketing', 5], ['Diritto commerciale', 10], ['Rating ESG e investimenti sostenibili', 9],
            ['Sistemi di pianificazione e controllo', 10], ['Scelta libera', 10, 'x'], ['Prova finale', 3, 'x']]
        ] }
      ],
      electivesNote: 'Scelta libera: al 2° anno almeno 5 CFU, al 3° anno almeno 10 CFU (o 5+5), tra gli insegnamenti da almeno 5 CFU attivati in Ateneo.',
      electives: ['Cross cultural competence', 'Diritto dei contratti del turismo', 'Gestione e visualizzazione dei dati',
        'Programmazione avanzata', 'Public sector accounting', 'Strategic relationship management']
    },

    /* ===================== L-36 ===================== */
    {
      code: 'SA125', name: 'Studi Diplomatici, Internazionali e sulla Sicurezza Globale', cls: 'L-36', level: 'Laurea triennale', years: 3, cfu: 180,
      site: 'https://corsi.unisa.it/studi-diplomatici-internazionali-e-sulla-sicurezza-globale', planUrl: pdf('SA125'),
      curricula: [
        { id: 'global-security', name: 'Studi Diplomatici e Strategie per la Global Security', plan: [
          [['Storia contemporanea e delle relazioni internazionali', 12], ['Filosofia politica', 12], ['Metodi e tecniche di matematica', 9],
            ['Diritto privato dell\'intelligenza artificiale', 9], ['Storia delle dottrine politiche e dell\'organizzazione dello Stato', 9],
            ['Fondamenti di informatica e programmazione', 9], ['Introduzione e applicazione di generative AI', 6], LANG_I(6)],
          [['Statistica', 9], ['Algoritmi, dati e sistemi informativi', 6], ['Istituzioni di diritto pubblico', 9], ['Politiche digitali', 9],
            ['Teoria della società digitale', 12], ['Scelta libera', 12, 'x'], LANG_I(6)],
          [['Economia internazionale', 12], ['Istituzioni di diritto internazionale', 6], ['Quantum computing e next generation business systems', 6],
            ['Tecniche di programmazione per la sicurezza dei sistemi', 6], ['Tecniche di base per la cybersecurity e cyberintelligence', 6],
            ['Stage e tirocini', 6, 'x'], ['Prova finale', 3, 'x']]
        ] },
        { id: 'geopolitica', name: 'Geopolitica per la Sicurezza del Mediterraneo', plan: [
          [['Storia contemporanea', 9], ['Filosofia politica', 12], ['Diritto privato italiano e transnazionale', 12], ['Scienza politica', 9],
            ['Sociologia dei processi culturali ed internet studies', 9], LANG_I(6)],
          [['Statistica', 9], ['Istituzioni di diritto pubblico', 9], ['Storia delle relazioni internazionali', 6], ['Teoria della società digitale', 12],
            ['Lingua, istituzioni e cultura araba', 9], ['Scelta libera', 12, 'x'], LANG_I(6), LANG_II(6)],
          [['Istituzioni di diritto internazionale', 6], ['Economia internazionale', 12], ['Storia dell\'Europa e del Mediterraneo', 6],
            ['Storia, strategie e gestione delle risorse dei paesi del Mediterraneo', 6], ['Lingua, cultura e istituzioni della Cina', 9],
            LANG_II(6), ['Stage e tirocini', 6, 'x'], ['Prova finale', 3, 'x']]
        ] }
      ],
      electivesNote: 'Propedeuticità: le lingue di livello II richiedono il superamento del livello I.',
      electives: ['Complementi di matematica per la sicurezza', 'Comunicazione crossmediale', 'Criminologia e tecniche investigative',
        'Sociologia dell\'immaginario tecnologico']
    },

    /* ===================== LM-77 ===================== */
    {
      code: 'SA221', name: 'Consulenza e Management Aziendale', cls: 'LM-77', level: 'Laurea magistrale', years: 2, cfu: 120,
      site: 'https://corsi.unisa.it/consulenza-e-management-aziendale', planUrl: pdf('SA221'),
      curricula: [
        { id: 'cpi', name: 'Consulenza Professionale per l\'impresa (CPI)', plan: [
          [['Strumenti quantitativi per l\'azienda', 6], ['Tecniche di analisi dei costi', 6], ['Diritto della crisi e dell\'insolvenza', 12],
            ['Business strategies', 12], ['Ragioneria professionale', 12], ['Prova di lingua inglese', 6, 'x'], ['Scelta libera', 10, 'x']],
          [['Economia dei tributi', 12], ['Diritto tributario d\'impresa', 9], ['Audit e revisione legale', 12], ['Laboratorio di leadership', 6],
            ['Laboratorio di progetti di finanza sostenibile', 3, 'x'], ['Prova finale', 14, 'x']]
        ] },
        { id: 'ms', name: 'Management Strategico (MS)', plan: [
          [['Economia dell\'innovazione', 12], ['Strategic management', 12], ['Statistica e data analysis', 6],
            ['Programmazione e controllo delle imprese', 12], ['Innovation management', 6], ['Prova di lingua inglese', 6, 'x'], ['Scelta libera', 10, 'x']],
          [['Responsabilità sociale delle imprese', 6], ['Diritto del governo societario', 6], ['Marketing and international business', 12],
            ['Start up e impresa innovativa', 6], ['Laboratorio di management', 6], ['Laboratorio di decision support system', 6, 'x'], ['Prova finale', 14, 'x']]
        ] },
        { id: 'mi', name: 'Management e Innovazione (MI)', plan: [
          [['Marketing e valorizzazione del territorio', 6], ['Economia dell\'innovazione', 12], ['Cost and management accounting', 12],
            ['Innovation lab', 6], ['Financial markets innovation', 6], ['Organizational change management', 6], ['Prova di lingua inglese', 6, 'x']],
          [['Responsabilità sociale', 12], ['Regolazione, concorrenza e innovazione', 12], ['Statistica e data analysis', 6], ['Imprenditorialità', 6],
            ['Laboratorio di gestione ricerca e sviluppo', 6, 'x'], ['Scelta libera', 10, 'x'], ['Prova finale', 14, 'x']]
        ] },
        { id: 'mia', name: 'Management e Intelligenza Artificiale (MIA)', plan: [
          [['Corporate intelligence', 12], ['Revisione aziendale & intelligenza artificiale', 12], ['Diritto del corptech', 6],
            ['Business intelligence e sistemi informativi', 6], ['Applicazioni dell\'intelligenza artificiale', 6], ['Scelta libera', 10, 'x'],
            ['Prova di lingua inglese', 6, 'x']],
          [['Statistica e data analysis', 6], ['Economia dell\'intelligenza artificiale', 12], ['Finanza aziendale corso avanzato', 6],
            ['Imprenditorialità e responsabilità sociale', 12], ['Laboratorio di intelligenza artificiale', 6],
            ['Team working e leadership', 6, 'x'], ['Prova finale', 14, 'x']]
        ] }
      ],
      electivesNote: 'Il corso non prevede propedeuticità tra gli insegnamenti.',
      electives: ['Giustizia penale delle società', 'Etica d\'impresa', 'Global management', 'Knowledge and risk management',
        'Laboratorio di comportamento organizzativo e soft skills', 'Smart cities per la transizione energetica',
        'Family business governance', 'Strategie entrepreneurship']
    },

    /* ===================== LM Data ===================== */
    {
      code: 'SA228', name: 'Data Science e Gestione dell\'Innovazione', cls: 'LM-Data', level: 'Laurea magistrale', years: 2, cfu: 120,
      site: 'https://corsi.unisa.it/data-science-e-gestione-dell-innovazione-lm-data', planUrl: pdf('SA228'),
      curricula: [
        { id: 'dsai', name: 'Data Science and Artificial Intelligence', plan: [
          [['Artificial Intelligence and Machine Learning', 9], ['Business Information Systems', 9], ['Data Analysis and Statistical Modeling', 9],
            ['Quality Management, Leadership and Decision Making', 12], ['Project Feasibility and Management', 9],
            ['Programming for Data Science', 6], ['Prova di lingua inglese', 6, 'x']],
          [['Massive Data Mining', 9], ['Information Systems for Big Data', 6], ['Optimization Techniques for Data Science and Cybersecurity', 6],
            ['Generative AI and Applications', 6],
            { choose: 'Un insegnamento a scelta tra', cfu: 6, options: ['Blockchain', 'Cross Cultural Management', 'Smart Cities and Smart Grids'] },
            ['Scelta libera', 12, 'x'], ['Prova finale', 15, 'x']]
        ] },
        { id: 'cyber', name: 'Cyber Risk Management for Advanced Defence Strategies', plan: [
          [['Data Analysis and Statistical Modeling', 9], ['Project Management Fundamentals', 6], ['Cyber Warfare', 9],
            ['International Law, Cybersecurity and Artificial Intelligence', 6], ['Information Disorder and Global Security', 12],
            ['Programming for Data Science', 6], ['Fundamentals of Quantum Computing', 9], ['Prova di lingua inglese', 6, 'x']],
          [['Massive Data Mining', 9], ['Leadership and Decision Making', 6], ['Information Systems for Intelligence Analysis', 9],
            ['Optimization Techniques for Data Science and Cybersecurity', 6], ['Scelta libera', 12, 'x'], ['Prova finale', 15, 'x']]
        ] }
      ],
      electivesNote: '',
      electives: ['Mathematics for Quantum Computing']
    },

    /* ===================== LM-52 ===================== */
    {
      code: 'SA225', name: 'Global Studies and EU', cls: 'LM-52', level: 'Laurea magistrale', years: 2, cfu: 120,
      site: 'https://corsi.unisa.it/global-studies-and-eu', planUrl: pdf('SA225'),
      curricula: [
        { id: 'ipsg', name: 'International Politics and Security Governance', plan: [
          [['Diplomatic and consular law', 6], ['Relazioni internazionali', 9], ['Studi euro-mediterranei e dell\'Asia orientale – Cattedra Anna Lindh', 9],
            ['Internet governance', 6], ['Cooperative agents for conflicts resolution', 9], ['Sustainability and forensic accounting', 6], LANG_LM],
          [['Teorie e politiche del diritto civile globale', 6], ['Theories of war and international security', 6], ['Cyber warfare', 6],
            ['Scelta libera', 12, 'x'], LANG_LM_LAB, ['Stages e tirocini', 6, 'x'], ['Prova finale', 15, 'x']]
        ] },
        { id: 'peus', name: 'Policies for European Union Strategies', plan: [
          [['Diplomatic and consular law', 6], ['Relazioni internazionali', 9], ['Studi euro-mediterranei e dell\'Asia orientale – Cattedra Anna Lindh', 9],
            ['Global governance and artificial intelligence and disinformation', 6], ['Security, sovereignity and global (dis)order', 6], LANG_LM],
          [['Teorie e politiche del diritto civile globale', 6], ['History of modern and contemporary empires', 6], ['Sociologia dell\'Europa', 6],
            ['Geopolitica digitale', 9], ['Scelta libera', 12, 'x'], LANG_LM_LAB, ['Stages e tirocini', 6, 'x'], ['Prova finale', 15, 'x']]
        ] }
      ],
      electivesNote: 'Il corso non prevede propedeuticità tra gli insegnamenti.',
      electives: ['Climate change litigation']
    }
  ];
})(window.FA);
