/* =========================================================
   Futura AUD — stato persistente (localStorage) e helper di dominio.
   Ogni accesso a localStorage è protetto da try/catch: se lo storage
   non è disponibile l'app funziona lo stesso, solo senza persistenza.
   ========================================================= */
(function (FA) {
  'use strict';

  const D = FA.data;
  const KEY = D.STORAGE_KEY;
  const HOUR = 3600 * 1000;

  let state = null;
  let persistent = true;

  /** Stato iniziale della demo. */
  function defaults() {
    const now = Date.now();
    return {
      version: 1,
      user: null, // { email, loggedAt }
      profile: {
        firstName: '',
        lastName: '',
        age: 21,
        bio: 'Al secondo anno di Economia e Management. Mi piacciono i numeri, il calcetto e i giochi da tavolo.',
        subjects: ['Ragioneria generale e applicata', 'Economia e gestione delle imprese', 'Statistica'],
        interests: ['Carriera', 'Gaming', 'Sport'],
        // Percorso di studi DISA-MIS (vedi data-disamis.js)
        courseCode: D.DEFAULT_PATH.courseCode,
        curriculumId: D.DEFAULT_PATH.curriculumId,
        year: D.DEFAULT_PATH.year,
        planChoices: {}, // { "SA125|geopolitica|1|5": "Lingua e linguistica inglese I" }
        role: 'studente',
        discounts: { inCorso: true, isee: false, cfu: false }
      },
      plan: 'free',
      points: 0,
      badges: [],        // [{ id, at }]
      awarded: [],       // chiavi di premi già assegnati (evita punti doppi)
      joinedGroups: [],  // id dei gruppi a cui l'utente partecipa
      createdGroups: [], // gruppi creati dall'utente
      events: [],        // id degli eventi con "Partecipo"
      uploads: [],       // materiali caricati dall'utente
      ratings: {},       // { materialId: stelle date dall'utente }
      posts: D.BOARD_SEED.map((p) => ({ id: p.id, type: p.type, text: p.text, createdAt: now - p.h * HOUR, mine: false })),
      chats: {},         // { threadId: [{ from:'me', text, at }] }
      stats: { answered: 0, correct: 0, quizzes: 0, duels: 0, duelsWon: 0 }
    };
  }

  function read() {
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      persistent = false;
      return null;
    }
  }

  function write() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      persistent = false;
    }
  }

  function load() {
    const base = defaults();
    const saved = read();
    if (saved && saved.version === base.version) {
      state = Object.assign(base, saved, {
        profile: Object.assign(base.profile, saved.profile || {}),
        stats: Object.assign(base.stats, saved.stats || {})
      });
      state.profile.discounts = Object.assign({ inCorso: false, isee: false, cfu: false }, state.profile.discounts || {});
      // Profili salvati prima dei piani DISA-MIS: percorso di default e materie riallineate
      // (base.profile è stato fuso con quello salvato: i valori di default si rileggono da defaults())
      const fresh = defaults().profile;
      const savedCode = saved.profile && saved.profile.courseCode;
      if (!D.COURSES.some((c) => c.code === savedCode)) {
        Object.assign(state.profile, { courseCode: fresh.courseCode, curriculumId: fresh.curriculumId, year: fresh.year });
      }
      ['department', 'degree', 'curriculum', 'studyPlan'].forEach((k) => delete state.profile[k]);
      state.profile.planChoices = state.profile.planChoices || {};
      const known = FA.model.allSubjects();
      state.profile.subjects = (state.profile.subjects || []).filter((s) => known.includes(s));
      if (!state.profile.subjects.length) state.profile.subjects = fresh.subjects.slice();
    } else {
      state = base;
    }
    return state;
  }

  FA.store = {
    load,
    get state() { return state || load(); },
    save: write,
    /** Applica una modifica allo stato e salva. */
    update(fn) { fn(this.state); write(); },
    /** Cancella i dati salvati e torna allo stato iniziale. */
    reset() {
      try { window.localStorage.removeItem(KEY); } catch (err) { persistent = false; }
      state = defaults();
    },
    isPersistent: () => persistent
  };

  /* ---------- Helper di dominio ---------- */
  const todayIso = () => D.dayOffset(0);

  FA.model = {
    room(id) { return D.ROOMS.find((r) => r.id === id); },

    /* ---------- Percorso di studi (DISA-MIS) ---------- */
    course(code) { return D.COURSES.find((c) => c.code === code) || D.COURSES[0]; },

    /** Corso e curriculum del profilo, con fallback validi. */
    path() {
      const p = FA.store.state.profile;
      const course = FA.model.course(p.courseCode);
      const curriculum = course.curricula.find((c) => c.id === p.curriculumId) || course.curricula[0];
      const year = Math.min(Math.max(1, p.year || 1), course.years);
      return { course, curriculum, year };
    },

    /** Chiave di un gruppo a scelta nel piano (per salvare l'opzione scelta). */
    choiceKey(course, curriculum, year, index) { return [course.code, curriculum.id, year, index].join('|'); },

    /** Esami (non attività) del piano del profilo, in ordine di anno; include le opzioni scelte. */
    planSubjects() {
      const { course, curriculum } = FA.model.path();
      const choices = FA.store.state.profile.planChoices || {};
      const out = [];
      curriculum.plan.forEach((items, y) => items.forEach((it, i) => {
        if (Array.isArray(it)) { if (it[2] !== 'x') out.push(it[0]); return; }
        const picked = choices[FA.model.choiceKey(course, curriculum, y + 1, i)];
        if (picked) out.push(picked);
      }));
      return out.filter((s, i) => out.indexOf(s) === i);
    },

    /** Materie per filtri e selettori: quelle del piano + quelle dei contenuti demo. */
    allSubjects() {
      const plan = FA.model.planSubjects();
      return plan.concat(D.SUBJECTS.filter((s) => !plan.includes(s)));
    },

    /** Gruppi di esempio + creati dall'utente, con conteggio membri aggiornato. */
    groups() {
      const s = FA.store.state;
      const seed = D.GROUPS.map((g) => {
        const joined = s.joinedGroups.includes(g.id);
        return Object.assign({}, g, { joined, mine: false, members: g.members + (joined ? 1 : 0) });
      });
      const mine = s.createdGroups.map((g) => Object.assign({}, g, { joined: true, mine: true, members: 1 }));
      return seed.concat(mine)
        .filter((g) => g.date >= todayIso())
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    },

    /** Materiali di esempio + caricati, con la valutazione dell'utente inclusa nella media. */
    materials() {
      const s = FA.store.state;
      return D.MATERIALS.concat(s.uploads).map((m) => {
        const mine = s.ratings[m.id];
        const count = m.count + (mine ? 1 : 0);
        const avg = count ? (m.avg * m.count + (mine || 0)) / count : 0;
        return Object.assign({}, m, { count, avg, myRating: mine || 0 });
      });
    },

    events() {
      const s = FA.store.state;
      return D.EVENTS
        .filter((e) => e.date >= todayIso())
        .map((e) => Object.assign({}, e, { going: s.events.includes(e.id) }))
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    },

    roleOf(id) { return D.ROLES.find((r) => r.id === id) || D.ROLES[0]; },

    activeDiscounts() {
      const d = FA.store.state.profile.discounts;
      return D.DISCOUNTS.filter((x) => d[x.id]);
    },

    displayName() {
      const p = FA.store.state.profile;
      return (p.firstName + ' ' + p.lastName).trim() || 'Studente';
    },

    initials() {
      const p = FA.store.state.profile;
      return ((p.firstName[0] || '') + (p.lastName[0] || '')).toUpperCase() || '🐜';
    }
  };
})(window.FA);
