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
        bio: 'Al secondo anno di Informatica. Mi piacciono gli algoritmi, il calcetto e i giochi da tavolo.',
        subjects: ['Algoritmi e Strutture Dati', 'Basi di Dati'],
        interests: ['Tecnologia', 'Gaming', 'Sport'],
        department: D.COURSE.department,
        degree: D.COURSE.degree,
        curriculum: D.COURSE.curriculum,
        studyPlan: D.COURSE.studyPlan,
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
