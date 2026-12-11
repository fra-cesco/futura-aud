/* Libretto (nel Profilo): voti degli esami, media semplice e ponderata, simulazione del voto di laurea, privacy. */
window.FA = window.FA || {};

FA.libretto = (function () {
  'use strict';

  const VIS = {
    private: { icon: '🔒', label: 'Solo io', badge: 'Privato', hint: 'Nessun altro vede voti e medie: nel tuo profilo pubblico compare solo “Voti privati”.' },
    friends: { icon: '👥', label: 'I miei amici', badge: 'Visibile agli amici', hint: 'Gli amici vedono media ponderata ed esami sostenuti, mai i singoli voti.' },
    all: { icon: '🌍', label: 'Tutti gli studenti', badge: 'Pubblico', hint: 'Tutti gli studenti vedono media ponderata ed esami sostenuti, mai i singoli voti.' }
  };
  let revealed = false; // "Mostra" temporaneo quando i numeri sono nascosti (non viene salvato)

  const esc = (s) => FA.ui.esc(s);
  const fmt = (n, d) => (n == null ? '—' : n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d }));
  const career = () => FA.store.state.career;
  const hidden = () => career().hideNumbers && !revealed;
  const num = (text) => (hidden() ? '<span class="masked" aria-label="nascosto">••</span>' : text);

  /** withPass: per le idoneità c'è anche "Superata senza voto" (valore 'P'). */
  const gradeOptions = (v, withPass, isPassed) => {
    const cur = v && v.g ? (v.lode ? '30L' : String(v.g)) : isPassed ? 'P' : '';
    const opts = ['<option value="">—</option>'];
    if (withPass) opts.push(`<option value="P" ${cur === 'P' ? 'selected' : ''}>Superata senza voto</option>`);
    for (let g = 18; g <= 30; g++) opts.push(`<option value="${g}" ${cur === String(g) ? 'selected' : ''}>${g}</option>`);
    opts.push(`<option value="30L" ${cur === '30L' ? 'selected' : ''}>30 e lode</option>`);
    return opts.join('');
  };
  const parseGrade = (val) => (!val ? null : val === '30L' ? { g: 30, lode: true } : { g: Number(val), lode: false });

  /** Cosa vedono gli altri, in base alla visibilità scelta. */
  function publicPreview(st) {
    const vis = career().visibility;
    if (vis === 'private') return '<span class="badge">🔒 Voti privati</span>';
    return `<span class="badge badge-teal">🎓 Media ${fmt(st.weighted, 2)} · ${st.exams} esami</span> <span class="xsmall muted">(${vis === 'friends' ? 'solo amici' : 'tutti'})</span>`;
  }

  function render(container) {
    const c = career();
    const { grades, passed } = FA.model.careerFor();
    const { year } = FA.model.path();
    const exams = FA.model.planExams();
    const byYear = {};
    exams.forEach((e) => { (byYear[e.year] = byYear[e.year] || []).push(e); });

    const rowHtml = (e) => {
      if (e.kind === 'exam') return `
        <li class="plan-row grade-row">
          <span>${esc(e.name)} <span class="badge badge-teal">${e.cfu} CFU</span>${e.elective ? ' <span class="badge badge-orange">a scelta</span>' : ''}</span>
          <select class="select grade-select" data-exam="${esc(e.name)}" aria-label="Voto di ${esc(e.name)}">${gradeOptions(grades[e.name])}</select>
        </li>`;
      if (e.kind === 'pass') return `
        <li class="plan-row grade-row">
          <span>${esc(e.name)} <span class="badge">${e.cfu} CFU</span> <span class="xsmall muted">idoneità</span></span>
          <select class="select grade-select" data-exam="${esc(e.name)}" aria-label="Esito di ${esc(e.name)}">${gradeOptions(grades[e.name], true, passed[e.name])}</select>
        </li>`;
      if (e.kind === 'slot') return e.filled >= e.cfu ? '' : `
        <li class="plan-row is-activity"><span>Scelta libera: mancano ${e.cfu - e.filled} CFU di esami a scelta<br>
          <span class="xsmall">Inseriscili nel piano di studi qui sopra, alla voce “Scelta libera”.</span></span></li>`;
      return `
        <li class="plan-row is-activity"><span>${esc(e.choose)} · ${e.cfu} CFU<br><span class="xsmall">Scegli l'insegnamento nel piano di studi qui sopra per inserire il voto.</span></span></li>`;
    };

    container.innerHTML = `
      <div class="card-title"><h2 id="grades-title">Libretto e media</h2>
        <span class="badge" id="vis-badge">${VIS[c.visibility].icon} ${VIS[c.visibility].badge}</span></div>

      <div class="privacy-box" role="group" aria-labelledby="privacy-title">
        <p class="label-strong" id="privacy-title">🔐 Privacy dei voti</p>
        <div class="form-grid">
          <div class="field"><label for="grades-vis">Chi può vedere voti e medie</label>
            <select class="select" id="grades-vis" aria-describedby="vis-hint">
              ${Object.keys(VIS).map((k) => `<option value="${k}" ${c.visibility === k ? 'selected' : ''}>${VIS[k].icon} ${VIS[k].label}</option>`).join('')}
            </select></div>
          <div class="field"><span class="label">Su questo schermo</span>
            <label class="check"><input type="checkbox" id="grades-hide" ${c.hideNumbers ? 'checked' : ''}>Nascondi voti e medie</label></div>
        </div>
        <p class="hint" id="vis-hint">${VIS[c.visibility].hint} I voti restano salvati solo su questo dispositivo.</p>
        <p class="small" style="margin:6px 0 0">Gli altri vedono: <span id="public-preview"></span></p>
      </div>

      <div class="row row-between" style="margin-top:14px">
        <h3 style="margin:0">Le tue medie</h3>
        <button type="button" class="btn btn-sm btn-ghost" id="grades-reveal" ${c.hideNumbers ? '' : 'hidden'}>${revealed ? '🙈 Nascondi' : '👁 Mostra'}</button>
      </div>
      <div class="stat-row grades-stats" id="grades-stats" aria-live="polite"></div>

      <h3>Esami e idoneità</h3>
      <p class="hint">Scegli il voto dal menu: si salva da solo. La lode conta come 30.
        Le idoneità con voto entrano nelle medie e nella simulazione come gli esami; con “Superata senza voto” contano solo i CFU.
        Gli esami a scelta libera si aggiungono nel piano di studi qui sopra.</p>
      ${Object.keys(byYear).map((y) => `
        <details class="plan-year" ${Number(y) <= year ? 'open' : ''}>
          <summary><strong>${y}° anno</strong> <span class="badge" data-year-count="${y}"></span></summary>
          <ul class="plan-list">${byYear[y].map(rowHtml).join('')}</ul>
        </details>`).join('')}

      <h3>Simula il voto di laurea</h3>
      <div class="sim-box">
        <div class="field" id="sim-expected-field">
          <label for="sim-expected">Voto medio che pensi di prendere negli esami mancanti: <strong id="sim-expected-val">${c.sim.expected}</strong></label>
          <input type="range" id="sim-expected" min="18" max="30" step="1" value="${c.sim.expected}">
        </div>
        <div class="field">
          <label for="sim-points">Punti assegnati dalla commissione alla prova finale: <strong id="sim-points-val">${c.sim.points}</strong></label>
          <input type="range" id="sim-points" min="0" max="11" step="1" value="${c.sim.points}">
        </div>
        <div class="sim-result" id="sim-result" aria-live="polite"></div>
        <p class="hint">Simulazione indicativa. Il punteggio di partenza segue la regola UNISA: media ponderata × 11 ÷ 3,
          arrotondata all'intero più vicino. Quanti punti può dare la commissione e quando si può avere la lode
          dipende dal regolamento del tuo corso: verificalo con la segreteria didattica del DISA-MIS.</p>
      </div>`;

    bind(container);
    update(container);
  }

  /** Aggiorna numeri, anteprima e simulazione senza ridisegnare (il focus resta dov'è). */
  function update(container) {
    const c = career();
    const st = FA.model.careerStats(c.sim.expected);
    const sim = FA.model.graduationGrade(st.cfuMissing ? st.projectedBase : st.base, c.sim.points);
    const { grades } = FA.model.careerFor();

    container.querySelector('#grades-stats').innerHTML = `
      <div class="stat"><strong>${num(fmt(st.arith, 2))}</strong><span class="small">media semplice</span></div>
      <div class="stat"><strong>${num(fmt(st.weighted, 2))}</strong><span class="small">media ponderata</span></div>
      <div class="stat"><strong>${num(st.base == null ? '—' : Math.round(st.base))}</strong><span class="small">partenza /110</span></div>
      <div class="stat"><strong>${num(st.cfuEarned + '/' + st.cfuTotal)}</strong><span class="small">CFU acquisiti</span></div>
      <div class="stat"><strong>${num(st.exams + '/' + st.examsTotal)}</strong><span class="small">esami e idoneità con voto</span></div>
      <div class="stat"><strong>${num(st.passes + '/' + st.passesTotal)}</strong><span class="small">idoneità superate</span></div>
      <div class="stat"><strong>${num(st.lodi)}</strong><span class="small">lodi</span></div>`;

    container.querySelectorAll('[data-year-count]').forEach((el) => {
      const box = el.closest('details');
      const sel = [...box.querySelectorAll('.grade-select')];
      const done = sel.filter((s) => s.value).length;
      el.textContent = `${done}/${sel.length} completati`;
    });
    container.querySelectorAll('.grade-select').forEach((s) => {
      s.classList.toggle('masked-select', hidden() && !!grades[s.dataset.exam]);
    });

    container.querySelector('#public-preview').innerHTML = publicPreview(st);
    const head = document.querySelector('#grades-head');
    if (head) head.innerHTML = headBadge();
    container.querySelector('#sim-expected-field').hidden = !st.cfuMissing;

    const res = container.querySelector('#sim-result');
    if (!sim) {
      res.innerHTML = '<p class="muted small" style="margin:0">Inserisci almeno un voto per vedere la simulazione.</p>';
    } else {
      const avg = st.cfuMissing ? st.projected : st.weighted;
      res.innerHTML = `
        <p style="margin:0">${st.cfuMissing ? `Con ${c.sim.expected} di media nei ${st.cfuMissing} CFU che mancano, la` : 'La'}
          media ponderata ${st.cfuMissing ? 'prevista ' : ''}è <strong>${num(fmt(avg, 2))}</strong>
          → partenza <strong>${num(sim.start)}/110</strong> + ${c.sim.points} punti</p>
        <p class="sim-grade">${num(sim.final)}<span>/110</span>${!hidden() && sim.lodePossible ? ' <span class="badge badge-success">lode possibile</span>' : ''}</p>
        <p class="small muted" style="margin:0">${hidden() ? 'Numeri nascosti.' : sim.toMax <= 0
          ? 'Arrivi a 110 già con il punteggio di partenza!'
          : sim.toMax <= 11 ? `Per arrivare a 110 servono almeno ${sim.toMax} punti dalla commissione.`
            : `Per arrivare a 110 servirebbero ${sim.toMax} punti: più di quelli che si possono simulare. ${st.cfuMissing ? 'Prova ad alzare il voto previsto negli esami mancanti.' : ''}`}${!hidden() && sim.sum > 110 ? ` (somma ${sim.sum}: il voto massimo resta 110)` : ''}</p>`;
    }
  }

  function bind(container) {
    const save = (fn) => { FA.store.update((s) => fn(s.career)); update(container); };

    container.querySelectorAll('.grade-select').forEach((sel) => sel.addEventListener('change', () => {
      const isPass = sel.value === 'P'; // idoneità superata senza voto
      const v = isPass ? null : parseGrade(sel.value);
      FA.model.careerFor(); // crea le strutture del corso se mancano
      save(() => {
        const { grades, passed } = FA.model.careerFor();
        if (v) grades[sel.dataset.exam] = v; else delete grades[sel.dataset.exam];
        if (isPass) passed[sel.dataset.exam] = true; else delete passed[sel.dataset.exam];
      });
      if (isPass) FA.ui.toast('Idoneità superata ✅', 'success');
      if (v) FA.ui.awardOnce('grade:' + FA.model.path().course.code + ':' + sel.dataset.exam, 2, { silent: true });
    }));

    container.querySelector('#grades-vis').addEventListener('change', (e) => {
      const vis = e.target.value;
      save((c) => { c.visibility = vis; });
      container.querySelector('#vis-badge').textContent = `${VIS[vis].icon} ${VIS[vis].badge}`;
      container.querySelector('#vis-hint').textContent = `${VIS[vis].hint} I voti restano salvati solo su questo dispositivo.`;
      FA.ui.toast(vis === 'private' ? 'Voti privati 🔒' : 'Visibilità aggiornata: ' + VIS[vis].label);
    });

    container.querySelector('#grades-hide').addEventListener('change', (e) => {
      revealed = false;
      save((c) => { c.hideNumbers = e.target.checked; });
      const btn = container.querySelector('#grades-reveal');
      btn.hidden = !e.target.checked; btn.textContent = '👁 Mostra';
    });
    container.querySelector('#grades-reveal').addEventListener('click', (e) => {
      revealed = !revealed;
      e.target.textContent = revealed ? '🙈 Nascondi' : '👁 Mostra';
      update(container);
    });

    const bindRange = (id, key) => container.querySelector('#' + id).addEventListener('input', (e) => {
      container.querySelector('#' + id + '-val').textContent = e.target.value;
      save((c) => { c.sim[key] = Number(e.target.value); });
    });
    bindRange('sim-expected', 'expected');
    bindRange('sim-points', 'points');
  }

  /** Riassunto per la testata del profilo (rispetta la privacy sullo schermo). */
  function headBadge() {
    const st = FA.model.careerStats(career().sim.expected);
    if (!st.exams) return '';
    return `<span class="badge badge-teal">🎓 Media ${career().hideNumbers ? '••' : fmt(st.weighted, 2)}</span>`;
  }

  return { render, headBadge };
})();
