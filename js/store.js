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

  /** Voti di esempio: esami del 1° anno del percorso di default (lo studente demo è al 2° anno). */
  function demoGrades() {
    const course = D.COURSES.find((c) => c.code === D.DEFAULT_PATH.courseCode);
    const curr = course && course.curricula.find((c) => c.id === D.DEFAULT_PATH.curriculumId);
    if (!curr) return {};
    const sample = [[27], [24], [30, true], [26], [28], [22], [29], [25]];
    const out = {};
    curr.plan[0].filter((it) => Array.isArray(it) && it[2] !== 'x').forEach((it, i) => {
      const s = sample[i % sample.length];
      out[it[0]] = { g: s[0], lode: !!s[1] };
    });
    return out;
  }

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
        electives: {},   // esami inseriti nelle scelte libere: { "SA127|management|2|7": [{ id, name, cfu }] }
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
      // Libretto: voti per corso { SA127: { 'Nome esame': { g: 28, lode: false } } }, esami extra e privacy
      career: {
        grades: { SA127: demoGrades() },
        passed: {},             // idoneità superate: { SA127: { 'Prova di lingua inglese': true } }
        visibility: 'private',  // 'private' | 'friends' | 'all'
        hideNumbers: false,     // nasconde medie e voti sullo schermo
        sim: { expected: 26, points: 4 }
      },
      stats: { answered: 0, correct: 0, quizzes: 0, duels: 0, duelsWon: 0 }
    };
  }

  /**
   * La prima versione del libretto aveva una lista "Altri esami" per corso (career.extras):
   * quegli esami passano nella prima scelta libera del piano attuale, con il loro voto.
   */
  function migrateExtras(st) {
    const extras = st.career.extras;
    delete st.career.extras;
    if (!extras) return;
    const p = st.profile;
    Object.keys(extras).forEach((code) => {
      const list = extras[code] || [];
      if (!list.length) return;
      const course = D.COURSES.find((c) => c.code === code);
      const curr = course && (course.curricula.find((c) => c.id === p.curriculumId && code === p.courseCode) || course.curricula[0]);
      if (!curr) return;
      let key = null;
      curr.plan.some((items, y) => items.some((it, i) => {
        if (Array.isArray(it) && it[2] === 'x' && /^scelta libera/i.test(it[0])) { key = [code, curr.id, y + 1, i].join('|'); return true; }
        return false;
      }));
      if (!key) return;
      st.career.grades[code] = st.career.grades[code] || {};
      p.electives[key] = (p.electives[key] || []).concat(list.map((x) => ({ id: x.id, name: x.name, cfu: x.cfu })));
      list.forEach((x) => { if (x.g) st.career.grades[code][x.name] = { g: x.g, lode: !!x.lode }; });
    });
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
      // Libretto: i profili salvati prima di questa funzione ricevono quello di default
      state.career = Object.assign(defaults().career, saved.career || {});
      state.career.sim = Object.assign({ expected: 26, points: 4 }, state.career.sim || {});
      state.career.passed = state.career.passed || {};
      state.profile.electives = state.profile.electives || {};
      migrateExtras(state);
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
      if (FA.files) FA.files.clear().catch(() => {}); // anche i file caricati
      state = defaults();
    },
    isPersistent: () => persistent
  };

  /* ---------- Helper di dominio ---------- */
  const todayIso = () => D.dayOffset(0);

  /* ---------- Aule: dati reali UNISA (js/data-aule.js) o simulazione ---------- */
  const toMin = (hhmm) => { const p = String(hhmm || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); };
  const fmtMin = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  let liveCache = null;

  /** Dati reali, se il file generato contiene aule; altrimenti null (→ simulazione). */
  function live() {
    const L = window.FA.liveRooms;
    if (!L || !Array.isArray(L.rooms) || !L.rooms.length) return null;
    if (!liveCache || liveCache.src !== L) {
      liveCache = {
        src: L,
        rooms: L.rooms.map((r) => ({ id: r.id, name: /^(aula|sala|lab)/i.test(r.name) ? r.name : 'Aula ' + r.name, building: L.buildings[r.b] || r.b, buildingCode: r.b, seats: r.seats }))
          .sort((a, b) => a.building.localeCompare(b.building) || a.name.localeCompare(b.name, 'it', { numeric: true }))
      };
    }
    return liveCache;
  }

  /** Simulazione (senza dati reali): stabile per aula, giorno e ora. */
  function simulatedBusy(room, date, time) {
    const seed = (room.id + date + time).split('').reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 100000, 7);
    const x = Math.sin(seed) * 43758.5453;
    return x - Math.floor(x) < (room.busyRate || 0.4);
  }

  FA.model = {
    toMin, fmtMin,

    /** true se le aule vengono dal calendario UNISA. */
    isLive() { return !!live(); },
    liveInfo() { return window.FA.liveRooms || null; },

    rooms() { const L = live(); return L ? L.rooms : D.ROOMS; },

    room(id) {
      return FA.model.rooms().find((r) => r.id === id) || D.ROOMS.find((r) => r.id === id)
        || { id, name: 'Aula non più disponibile', building: '', seats: 0 };
    },

    /** Edifici con aule: [{ code, name }]. */
    buildings() {
      const seen = {};
      return FA.model.rooms().filter((r) => !seen[r.building] && (seen[r.building] = true))
        .map((r) => ({ code: r.buildingCode || r.building, name: r.building }));
    },

    /**
     * Stato di un'aula per un intervallo (data ISO, ora "HH:MM", durata in minuti).
     * → { state: 'free' | 'busy' | 'unknown', event?: [da, a, tipo, titolo], freeUntil?: minuti | null }
     */
    roomStatus(roomId, date, time, duration) {
      const start = toMin(time);
      const end = start + (duration || 120);
      const L = live();
      const room = FA.model.room(roomId);
      if (!L || !room.buildingCode) {
        return simulatedBusy(room, date, time) ? { state: 'busy', event: null } : { state: 'free', freeUntil: null };
      }
      const day = FA.model.liveInfo().days[date];
      if (!day) return { state: 'unknown' };
      const events = (day[roomId] || []).slice().sort((a, b) => a[0] - b[0]);
      const clash = events.find((e) => e[0] < end && e[1] > start);
      if (clash) return { state: 'busy', event: clash };
      const next = events.find((e) => e[0] >= end);
      // Il calendario UNISA copre 08:00–20:00 dei giorni feriali: fuori da lì l'edificio potrebbe essere chiuso
      const wd = new Date(date + 'T12:00:00').getDay();
      const caution = wd === 0 || wd === 6 ? 'weekend' : (start < 480 || end > 1200) ? 'hours' : '';
      return { state: 'free', freeUntil: next ? next[0] : null, caution };
    },

    /** Stato in questo momento (per il filtro "libere ora"). */
    roomStatusNow(roomId) {
      const now = new Date();
      return FA.model.roomStatus(roomId, D.dayOffset(0), fmtMin(now.getHours() * 60 + now.getMinutes()), 1);
    },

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

    /** Esami con voto del piano (incluse opzioni scelte ed esami a scelta libera), in ordine di anno. */
    planSubjects() {
      const out = FA.model.planExams().filter((e) => e.kind === 'exam').map((e) => e.name);
      return out.filter((s, i) => out.indexOf(s) === i);
    },

    /* ---------- Libretto, medie e voto di laurea ---------- */

    /** Tipo di un'attività senza voto del piano: 'slot' (scelta libera), 'final' (prova finale) o 'pass' (idoneità). */
    activityKind(name) {
      if (/^scelta libera/i.test(name)) return 'slot';
      if (/^prova finale/i.test(name)) return 'final';
      return 'pass';
    },

    /** Esami scelti dallo studente per uno spazio "Scelta libera": [{ id, name, cfu }]. */
    slotExams(key) { return (FA.store.state.profile.electives || {})[key] || []; },

    /**
     * Voci del libretto, in ordine di piano:
     *  { kind: 'exam', name, cfu, year, elective? }  esame con voto (anche quelli inseriti nelle scelte libere)
     *  { kind: 'choose', choose, cfu, year }         gruppo a scelta non ancora deciso
     *  { kind: 'slot', key, cfu, filled, year }      spazio di scelta libera (filled = CFU già inseriti)
     *  { kind: 'pass', name, cfu, year }             idoneità (superata / non superata)
     */
    planExams() {
      const { course, curriculum } = FA.model.path();
      const choices = FA.store.state.profile.planChoices || {};
      const out = [];
      curriculum.plan.forEach((items, y) => items.forEach((it, i) => {
        const year = y + 1;
        const key = FA.model.choiceKey(course, curriculum, year, i);
        if (!Array.isArray(it)) {
          const picked = choices[key];
          out.push(picked ? { kind: 'exam', name: picked, cfu: it.cfu, year } : { kind: 'choose', choose: it.choose, options: it.options, key, cfu: it.cfu, year });
        } else if (it[2] !== 'x') {
          out.push({ kind: 'exam', name: it[0], cfu: it[1], year });
        } else {
          const kind = FA.model.activityKind(it[0]);
          if (kind === 'pass') out.push({ kind, name: it[0], cfu: it[1], year });
          if (kind === 'slot') {
            const chosen = FA.model.slotExams(key);
            chosen.forEach((x) => out.push({ kind: 'exam', name: x.name, cfu: x.cfu, year, elective: true }));
            out.push({ kind: 'slot', key, cfu: it[1], filled: chosen.reduce((n, x) => n + x.cfu, 0), year });
          }
        }
      }));
      return out;
    },

    /** Voti ed esami extra del corso attuale (crea le strutture se mancano). */
    careerFor() {
      const c = FA.store.state.career;
      const code = FA.model.path().course.code;
      c.grades[code] = c.grades[code] || {};
      c.passed = c.passed || {};
      c.passed[code] = c.passed[code] || {};
      return { grades: c.grades[code], passed: c.passed[code] };
    },

    /**
     * Medie del libretto. La lode vale 30 nelle medie.
     * Punteggio di partenza in centodecimi = media ponderata × 11 / 3 (regola generale UNISA).
     * expected: voto ipotetico negli esami mancanti (per la proiezione).
     */
    careerStats(expected) {
      const { grades, passed } = FA.model.careerFor();
      const plan = FA.model.planExams();
      const { curriculum } = FA.model.path();
      const done = [];
      const missing = [];
      let graded = 0;
      plan.forEach((e) => {
        if (e.kind === 'exam') {
          graded++;
          const v = grades[e.name];
          if (v && v.g) done.push({ cfu: e.cfu, g: v.g, lode: v.lode }); else missing.push(e);
        } else if (e.kind === 'choose') { graded++; missing.push(e); }
        else if (e.kind === 'slot' && e.cfu > e.filled) missing.push({ cfu: e.cfu - e.filled }); // CFU a scelta ancora da inserire
        else if (e.kind === 'pass') {
          // idoneità: con voto entra in medie e simulazione come un esame; "superata senza voto" dà solo i CFU
          graded++;
          const v = grades[e.name];
          if (v && v.g) done.push({ cfu: e.cfu, g: v.g, lode: v.lode });
          else if (!passed[e.name]) missing.push(e);
        }
      });
      const passes = plan.filter((e) => e.kind === 'pass');
      const hasGrade = (p) => !!(grades[p.name] && grades[p.name].g);
      const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);
      const cfuDone = sum(done, (x) => x.cfu);
      const cfuMissing = sum(missing, (x) => x.cfu);
      const cfuPassed = sum(passes.filter((p) => passed[p.name] && !hasGrade(p)), (x) => x.cfu);
      const cfuTotal = curriculum.plan.reduce((n, items) => n + items.reduce((m, it) => m + (Array.isArray(it) ? it[1] : it.cfu), 0), 0);
      const arith = done.length ? sum(done, (x) => x.g) / done.length : null;
      const weighted = cfuDone ? sum(done, (x) => x.g * x.cfu) / cfuDone : null;
      const exp = expected || 0;
      const projected = cfuDone + cfuMissing
        ? (sum(done, (x) => x.g * x.cfu) + exp * cfuMissing) / (cfuDone + cfuMissing) : null;
      return {
        exams: done.length, examsTotal: graded, lodi: done.filter((x) => x.lode).length,
        passes: passes.filter((p) => passed[p.name] || hasGrade(p)).length, passesTotal: passes.length,
        cfuDone, cfuMissing, cfuPassed, cfuEarned: cfuDone + cfuPassed, cfuTotal, arith, weighted,
        base: weighted != null ? weighted * 11 / 3 : null,
        projected, projectedBase: projected != null ? projected * 11 / 3 : null
      };
    },

    /**
     * Voto di laurea simulato: punteggio di partenza arrotondato all'intero più vicino (≥ 0,5 per eccesso)
     * + punti della commissione; il voto massimo è 110, la lode è a giudizio della commissione.
     */
    graduationGrade(base, points) {
      if (base == null) return null;
      const start = Math.round(base);
      const sum = start + (points || 0);
      return { start, sum, final: Math.min(110, sum), lodePossible: sum >= 110, toMax: Math.max(0, 110 - start) };
    },

    /** Materie per filtri e selettori: quelle del piano + quelle dei contenuti demo. */
    allSubjects() {
      const plan = FA.model.planSubjects();
      return plan.concat(D.SUBJECTS.filter((s) => !plan.includes(s)));
    },

    /** Gruppi di esempio + creati dall'utente, con conteggio membri aggiornato. */
    groups() {
      const s = FA.store.state;
      const L = live();
      const seed = D.GROUPS.map((g, k) => {
        const joined = s.joinedGroups.includes(g.id);
        // Con i dati reali i gruppi di esempio usano un'aula vera, libera a quell'ora se possibile
        let roomId = g.roomId;
        if (L) {
          const n = L.rooms.length;
          const pick = Array.from({ length: n }, (_, i) => L.rooms[(k * 11 + i) % n])
            .find((r) => r.seats >= g.max && FA.model.roomStatus(r.id, g.date, g.time, 120).state === 'free');
          roomId = (pick || L.rooms[(k * 11) % n]).id;
        }
        return Object.assign({}, g, { roomId, joined, mine: false, members: g.members + (joined ? 1 : 0) });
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
