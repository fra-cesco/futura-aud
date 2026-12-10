/* Sfide: Trivia, Vero/Falso, Risposta multipla, Flashcards, classifica, tornei, duelli. */
window.FA.views = window.FA.views || {};

FA.views.sfide = function (root, params) {
  'use strict';
  const { esc, shuffle, levelInfo, emptyState } = FA.ui;
  const D = FA.data;
  const Q = D.QUESTIONS;

  const MODES = {
    trivia: { label: 'Trivia', icon: '🧠', css: 'mode-trivia', desc: 'Domande su materie casuali del tuo corso.', points: 10 },
    truefalse: { label: 'Vero/Falso', icon: '✅', css: 'mode-tf', desc: 'Due opzioni, una sola giusta.', points: 5 },
    multiple: { label: 'Risposta multipla', icon: '🔢', css: 'mode-multi', desc: 'Da 3 a 5 opzioni già pronte.', points: 10 },
    flashcards: { label: 'Flashcards', icon: '⚡', css: 'mode-flash', desc: 'Attiva la memoria: abbina termine e definizione.', points: 5 }
  };

  /* ---------- Schermata principale ---------- */
  function renderHub() {
    const s = FA.store.state;
    const lv = levelInfo(s.points);
    const me = { name: 'Tu', points: s.points, me: true };
    const board = D.FRIENDS.map((f) => ({ name: f.name, points: f.points })).concat(me).sort((a, b) => b.points - a.points);

    root.innerHTML = `
      ${FA.ui.pageHeader('Sfide', 'Allena la memoria, guadagna punti e sblocca distintivi.')}

      <section class="card card-purple">
        <div class="row row-between"><strong>Livello ${lv.level}</strong><span>${s.points} punti</span></div>
        <div class="progress" style="margin-top:8px" role="progressbar" aria-label="Avanzamento livello" aria-valuemin="0" aria-valuemax="${lv.per}" aria-valuenow="${lv.progress}"><span style="width:${(lv.progress / lv.per) * 100}%"></span></div>
        <p class="small" style="margin:8px 0 0">Risposte corrette: ${s.stats.correct}/${s.stats.answered} · Sfide completate: ${s.stats.quizzes} · Duelli vinti: ${s.stats.duelsWon}</p>
      </section>

      <section class="section" aria-labelledby="modes-title">
        <h2 id="modes-title">Scegli una modalità</h2>
        <div class="grid grid-2">
          ${Object.keys(MODES).map((k) => { const m = MODES[k]; return `
            <button type="button" class="card card-hover mode-card ${m.css}" data-mode="${k}">
              <span class="mode-icon" aria-hidden="true">${m.icon}</span>
              <strong style="font-size:var(--fs-lg)">${m.label}</strong>
              <span class="muted small" style="display:block">${m.desc}</span>
              <span class="badge badge-yellow" style="margin-top:8px">+${m.points} punti a risposta</span>
            </button>`; }).join('')}
        </div>
      </section>

      <div class="grid grid-2 section">
        <section class="card" aria-labelledby="duel-title">
          <h2 id="duel-title">⚔️ Sfida un amico</h2>
          <p class="muted small">Un Trivia da 5 domande: vince chi ne indovina di più.</p>
          <ul class="list">${D.FRIENDS.map((f) => `
            <li class="row row-between"><span class="row"><span class="avatar avatar-sm" aria-hidden="true">${esc(f.avatar)}</span>${esc(f.name)}</span>
              <button type="button" class="btn btn-sm btn-orange" data-duel="${f.id}" aria-label="Sfida ${esc(f.name)}">Sfida</button></li>`).join('')}</ul>
        </section>

        <section class="card" aria-labelledby="lb-title">
          <h2 id="lb-title">🏆 Classifica amici</h2>
          <ol class="list leaderboard">${board.map((r, i) => `
            <li class="${r.me ? 'me' : ''}"><span class="pos">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>${esc(r.name)}<span class="pts">${r.points} pt</span></li>`).join('')}</ol>
        </section>
      </div>

      <section class="section" aria-labelledby="tour-title">
        <h2 id="tour-title">🎓 Tornei per materia</h2>
        ${D.TOURNAMENTS.length ? `<ul class="list grid grid-2">${D.TOURNAMENTS.map((t) => `
          <li class="item">
            <span class="item-icon" aria-hidden="true" style="background:var(--c-yellow-soft)">🏅</span>
            <div class="item-body">
              <p class="item-title">${esc(t.subject)}</p>
              <div class="item-meta"><span>Termina tra ${t.endsInDays} giorni</span><span>${t.participants} iscritti</span></div>
              <p class="small muted">Podio: ${t.top.map(esc).join(', ')}</p>
              <button type="button" class="btn btn-sm btn-primary" data-tour="${t.id}">Partecipa</button>
            </div>
          </li>`).join('')}</ul>` : emptyState('🏅', 'Nessun torneo attivo in questo momento.')}
      </section>`;

    root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => start(b.dataset.mode)));
    root.querySelectorAll('[data-duel]').forEach((b) => b.addEventListener('click', () => start('trivia', { friend: D.FRIENDS.find((f) => f.id === b.dataset.duel) })));
    root.querySelectorAll('[data-tour]').forEach((b) => b.addEventListener('click', () => start('trivia', { tournament: D.TOURNAMENTS.find((t) => t.id === b.dataset.tour) })));
  }

  /* ---------- Avvio sessione ---------- */
  function start(mode, opts) {
    const o = opts || {};
    if (mode === 'flashcards') { runFlashcards(); return; }
    let pool;
    if (o.tournament) {
      // Domande della materia del torneo (trivia + risposta multipla)
      pool = Q.trivia.concat(Q.multiple).filter((q) => q.subject === o.tournament.subject);
    } else pool = Q[mode];
    const questions = shuffle(pool).slice(0, mode === 'truefalse' ? 6 : 5).map((q) => {
      if (mode === 'truefalse') return { subject: q.subject, q: q.q, options: ['Vero', 'Falso'], answer: q.answer ? 0 : 1 };
      return q;
    });
    runQuiz({ mode, questions, index: 0, correct: 0, earned: 0, friend: o.friend, tournament: o.tournament });
  }

  /* ---------- Quiz (Trivia, Vero/Falso, Multipla) ---------- */
  function runQuiz(session) {
    const m = MODES[session.mode];
    const q = session.questions[session.index];
    const total = session.questions.length;
    const title = session.friend ? `⚔️ Sfida contro ${esc(session.friend.name)}`
      : session.tournament ? `🏅 Torneo: ${esc(session.tournament.subject)}` : `${m.icon} ${m.label}`;

    root.innerHTML = `
      ${FA.ui.pageHeader(title, '', '<button type="button" class="btn btn-ghost btn-sm" id="quit">Esci</button>')}
      <section class="card">
        <div class="row row-between small muted"><span>Domanda ${session.index + 1} di ${total}</span><span>${esc(q.subject)}</span></div>
        <div class="progress progress-light" style="margin-top:8px" role="progressbar" aria-label="Avanzamento sfida" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${session.index}"><span style="width:${(session.index / total) * 100}%"></span></div>
        <p class="quiz-q" id="question">${esc(q.q)}</p>
        <div class="options" role="group" aria-labelledby="question">
          ${q.options.map((opt, i) => `<button type="button" class="option" data-opt="${i}">${String.fromCharCode(65 + i)}. ${esc(opt)}</button>`).join('')}
        </div>
        <p class="feedback" id="feedback" aria-live="assertive"></p>
        <div class="row" style="justify-content:flex-end"><button type="button" class="btn btn-primary" id="next" hidden>${session.index + 1 < total ? 'Avanti →' : 'Vedi risultato'}</button></div>
      </section>`;

    root.querySelector('h1').focus();
    root.querySelector('#quit').addEventListener('click', confirmQuit);

    const opts = root.querySelectorAll('[data-opt]');
    opts.forEach((b) => b.addEventListener('click', () => {
      const pick = Number(b.dataset.opt);
      const ok = pick === q.answer;
      opts.forEach((x) => {
        x.disabled = true;
        if (Number(x.dataset.opt) === q.answer) x.classList.add('correct');
      });
      if (!ok) b.classList.add('wrong');

      FA.store.update((s) => { s.stats.answered++; if (ok) s.stats.correct++; });
      const fb = root.querySelector('#feedback');
      if (ok) {
        session.correct++;
        session.earned += m.points;
        FA.ui.award(m.points, { silent: true });
        FA.ui.unlockBadge('first_correct');
        fb.className = 'feedback ok';
        fb.innerHTML = 'Giusto! <span class="points-pop">+' + m.points + ' punti</span>';
      } else {
        fb.className = 'feedback ko';
        fb.textContent = 'Non proprio: la risposta giusta era “' + q.options[q.answer] + '”.';
      }
      const next = root.querySelector('#next');
      next.hidden = false;
      next.focus();
      next.addEventListener('click', () => {
        session.index++;
        if (session.index < total) runQuiz(session); else finish(session);
      });
    }));
  }

  function confirmQuit() {
    FA.ui.confirm('Uscire dalla sfida?', 'I punti già guadagnati restano tuoi, ma la sfida non verrà completata.', 'Esci', () => {
      FA.router.go('sfide');
    });
  }

  /* ---------- Risultato ---------- */
  function finish(session) {
    const total = session.questions.length;
    const perfect = session.correct === total;
    let duelHtml = '';

    FA.store.update((s) => { s.stats.quizzes++; });
    FA.ui.unlockBadge('quiz_done');
    if (perfect) FA.ui.unlockBadge('perfect');

    if (session.friend) {
      // Punteggio simulato dell'amico
      const opp = Math.floor(Math.random() * (total + 1));
      const won = session.correct > opp;
      const tie = session.correct === opp;
      FA.store.update((s) => { s.stats.duels++; if (won) s.stats.duelsWon++; });
      if (won) { FA.ui.unlockBadge('duel_win'); FA.ui.award(15, { reason: 'duello vinto' }); }
      duelHtml = `<p class="notice ${won ? 'notice-info' : ''}" style="justify-content:center"><span>
        ${esc(session.friend.name)} ha fatto ${opp}/${total}. ${won ? 'Hai vinto il duello! ⚔️ +15 punti bonus' : tie ? 'Pareggio! Rivincita?' : 'Stavolta vince ' + esc(session.friend.name) + '… chiedi la rivincita! 😉'}</span></p>`;
    }

    FA.ui.confetti();
    renderResult(`${session.correct}/${total} risposte giuste`, `Hai guadagnato <strong>${session.earned} punti</strong>.`, perfect, duelHtml,
      () => start(session.mode, { friend: session.friend, tournament: session.tournament }));
  }

  function renderResult(headline, sub, perfect, extra, again) {
    const lv = levelInfo(FA.store.state.points);
    root.innerHTML = `
      ${FA.ui.pageHeader('Sfida completata! 🎉')}
      <section class="card" style="text-align:center">
        <span class="mascot" aria-hidden="true">🐜</span>
        <h2>${headline}</h2>
        <p>${sub}${perfect ? ' Tutte giuste: sei una formica da record! 💯' : ''}</p>
        ${extra || ''}
        <p class="muted small">Livello ${lv.level} · ${FA.store.state.points} punti totali · ancora ${lv.toNext} al prossimo livello</p>
        <div class="row" style="justify-content:center">
          <button type="button" class="btn btn-primary" id="again">Gioca ancora</button>
          <button type="button" class="btn btn-ghost" id="back">Torna alle sfide</button>
        </div>
      </section>`;
    root.querySelector('h1').focus();
    root.querySelector('#again').addEventListener('click', again);
    root.querySelector('#back').addEventListener('click', () => FA.router.go('sfide'));
  }

  /* ---------- Flashcards: abbina termine e definizione ---------- */
  function runFlashcards() {
    const cards = shuffle(Q.flashcards).slice(0, 5).map((c, i) => Object.assign({ key: 'k' + i }, c));
    const terms = shuffle(cards);
    const defs = shuffle(cards);
    const matched = new Set();
    let selTerm = null, selDef = null, earned = 0, mistakes = 0;
    const pts = MODES.flashcards.points;

    root.innerHTML = `
      ${FA.ui.pageHeader('⚡ Flashcards', 'Seleziona un termine e poi la sua definizione.', '<button type="button" class="btn btn-ghost btn-sm" id="quit">Esci</button>')}
      <section class="card">
        <div class="match-cols">
          <div><h2 class="small muted" id="t-col">Termini</h2><div class="options" role="group" aria-labelledby="t-col">
            ${terms.map((c) => `<button type="button" class="option" data-term="${c.key}" aria-pressed="false">${esc(c.term)}</button>`).join('')}</div></div>
          <div><h2 class="small muted" id="d-col">Definizioni</h2><div class="options" role="group" aria-labelledby="d-col">
            ${defs.map((c) => `<button type="button" class="option" data-def="${c.key}" aria-pressed="false">${esc(c.def)}</button>`).join('')}</div></div>
        </div>
        <p class="feedback" id="feedback" aria-live="assertive"></p>
      </section>`;
    root.querySelector('h1').focus();
    root.querySelector('#quit').addEventListener('click', confirmQuit);

    const fb = root.querySelector('#feedback');

    function select(kind, btn) {
      const attr = kind === 'term' ? 'data-term' : 'data-def';
      root.querySelectorAll('[' + attr + ']').forEach((x) => {
        const on = x === btn;
        x.classList.toggle('selected', on);
        x.setAttribute('aria-pressed', String(on));
      });
      if (kind === 'term') selTerm = btn.dataset.term; else selDef = btn.dataset.def;
      if (selTerm && selDef) check();
    }

    function check() {
      const tBtn = root.querySelector('[data-term="' + selTerm + '"]');
      const dBtn = root.querySelector('[data-def="' + selDef + '"]');
      if (selTerm === selDef) {
        matched.add(selTerm);
        [tBtn, dBtn].forEach((b) => { b.classList.remove('selected'); b.classList.add('matched'); b.disabled = true; b.setAttribute('aria-pressed', 'false'); });
        earned += pts;
        FA.ui.award(pts, { silent: true });
        FA.store.update((s) => { s.stats.answered++; s.stats.correct++; });
        FA.ui.unlockBadge('first_correct');
        fb.className = 'feedback ok';
        fb.innerHTML = 'Coppia giusta! <span class="points-pop">+' + pts + '</span>';
      } else {
        mistakes++;
        FA.store.update((s) => { s.stats.answered++; });
        [tBtn, dBtn].forEach((b) => {
          b.classList.remove('selected', 'shake'); void b.offsetWidth; b.classList.add('shake');
          b.setAttribute('aria-pressed', 'false');
        });
        fb.className = 'feedback ko';
        fb.textContent = 'Non sono una coppia, riprova!';
      }
      selTerm = selDef = null;
      if (matched.size === cards.length) {
        FA.store.update((s) => { s.stats.quizzes++; });
        FA.ui.unlockBadge('quiz_done');
        FA.ui.unlockBadge('flash_master');
        if (!mistakes) FA.ui.unlockBadge('perfect');
        FA.ui.confetti();
        // Mostra il risultato solo se l'utente è ancora sulla schermata delle flashcards
        setTimeout(() => root.querySelector('.match-cols') && renderResult('Tutte le coppie abbinate!', `Hai guadagnato <strong>${earned} punti</strong> con ${mistakes} error${mistakes === 1 ? 'e' : 'i'}.`, !mistakes, '', runFlashcards), 600);
      }
    }

    root.querySelectorAll('[data-term]').forEach((b) => b.addEventListener('click', () => select('term', b)));
    root.querySelectorAll('[data-def]').forEach((b) => b.addEventListener('click', () => select('def', b)));
  }

  // Avvio diretto da link (es. #/sfide/trivia dalla Community)
  if (params[0] && MODES[params[0]]) start(params[0]);
  else renderHub();
};
