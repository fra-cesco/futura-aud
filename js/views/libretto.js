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

  /**
   * Opzioni del menu esito. Per le idoneità (isPass): "Idoneo" (P), "Non idoneo" (N) e, se c'è, il voto.
   * passState: true = idoneo, false = non idoneo, undefined = da sostenere.
   */
  const gradeOptions = (v, isPass, passState) => {
    const cur = v && v.g ? (v.lode ? '30L' : String(v.g)) : passState === true ? 'P' : passState === false ? 'N' : '';
    const sel = (x) => (cur === x ? 'selected' : '');
    const opts = [`<option value="">${isPass ? '— da sostenere' : '—'}</option>`];
    if (isPass) {
      opts.push(`<option value="P" ${sel('P')}>✅ Idoneo</option>`, `<option value="N" ${sel('N')}>❌ Non idoneo</option>`);
      opts.push('<optgroup label="Idoneo con voto">');
    }
    for (let g = 18; g <= 30; g++) opts.push(`<option value="${g}" ${sel(String(g))}>${g}</option>`);
    opts.push(`<option value="30L" ${sel('30L')}>30 e lode</option>`);
    if (isPass) opts.push('</optgroup>');
    return opts.join('');
  };
  const parseGrade = (val) => (!val || val === 'P' || val === 'N' ? null : val === '30L' ? { g: 30, lode: true } : { g: Number(val), lode: false });

  /** Salva l'esito di un esame/idoneità (valore del menu) e allinea tutti i menu con lo stesso esame nella pagina. */
  function applyResult(name, val) {
    const v = parseGrade(val);
    FA.store.update(() => {
      const { grades, passed } = FA.model.careerFor();
      if (v) grades[name] = v; else delete grades[name];
      if (val === 'P' || v) passed[name] = true; else if (val === 'N') passed[name] = false; else delete passed[name];
    });
    document.querySelectorAll('select[data-exam]').forEach((s) => { if (s.dataset.exam === name && s.value !== val) s.value = val; });
    if (v) FA.ui.awardOnce('grade:' + FA.model.path().course.code + ':' + name, 2, { silent: true });
    if (val === 'P') FA.ui.toast('Idoneità superata ✅', 'success');
  }

  /** Aggiunge un esame a una voce "Scelta libera" del piano. Restituisce un messaggio d'errore o ''. */
  function addElective(key, rawName, cfu) {
    const name = String(rawName || '').trim().replace(/\s+/g, ' ');
    if (!name) return 'Scrivi il nome dell\'esame.';
    if (!(cfu >= 1 && cfu <= 30)) return 'I CFU devono essere tra 1 e 30.';
    if (FA.model.planSubjects().some((s) => s.toLowerCase() === name.toLowerCase())) return 'Questo esame è già nel tuo piano.';
    FA.store.update((s) => {
      s.profile.electives = s.profile.electives || {};
      s.profile.electives[key] = (s.profile.electives[key] || []).concat({ id: 'el' + Date.now(), name, cfu });
    });
    FA.ui.toast('Esame a scelta aggiunto al piano ✅', 'success');
    return '';
  }

  /** Cosa vedono gli altri, in base alla visibilità scelta. */
  function publicPreview(st) {
    const vis = career().visibility;
    if (vis === 'private') return '<span class="badge">🔒 Voti privati</span>';
    return `<span class="badge badge-teal">🎓 Media ${fmt(st.weighted, 2)} · ${st.exams} esami</span> <span class="xsmall muted">(${vis === 'friends' ? 'solo amici' : 'tutti'})</span>`;
  }

  function render(container) {
    const c = career();
    const { grades, passed } = FA.model.careerFor();
    const { year, course } = FA.model.path();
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
      if (e.kind === 'slot') {
        if (e.filled >= e.cfu) return '';
        const id = 'lb-' + e.key.replace(/[^a-z0-9]/gi, '-');
        return `
        <li class="plan-row plan-choice">
          <div class="row row-between"><strong>Scelta libera</strong> <span class="badge badge-orange">mancano ${e.cfu - e.filled} CFU</span></div>
          <div class="slot-form" data-lb-slot="${esc(e.key)}">
            <div class="field"><label for="${id}-name">Aggiungi un esame a scelta</label>
              <input class="input" id="${id}-name" list="${id}-list" maxlength="80" placeholder="Scrivi o scegli dai consigliati" autocomplete="off">
              <datalist id="${id}-list">${course.electives.map((x) => `<option value="${esc(x)}">`).join('')}</datalist></div>
            <div class="field slot-cfu"><label for="${id}-cfu">CFU</label>
              <input class="input" id="${id}-cfu" type="number" min="1" max="30" value="${Math.min(e.cfu - e.filled, 12)}"></div>
            <button type="button" class="btn btn-sm btn-primary" data-lb-add>Aggiungi</button>
            <p class="error" role="alert" data-lb-err></p>
          </div></li>`;
      }
      return `
        <li class="plan-row plan-choice">
          <label class="label" for="lb-ch-${esc(e.key).replace(/[^a-z0-9]/gi, '-')}">${esc(e.choose)} · ${e.cfu} CFU</label>
          <select class="select" id="lb-ch-${esc(e.key).replace(/[^a-z0-9]/gi, '-')}" data-lb-choice="${esc(e.key)}">
            <option value="">— scegli l'insegnamento —</option>
            ${e.options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
          </select></li>`;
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
        Per le idoneità scegli “Idoneo” o “Non idoneo”; se hai anche un voto, sceglilo: entra nelle medie e nella simulazione come gli esami.
        Qui puoi anche scegliere gli insegnamenti opzionali e aggiungere gli esami a scelta libera.</p>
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
      applyResult(sel.dataset.exam, sel.value);
      update(container);
    }));

    // Insegnamenti opzionali e scelte libere direttamente dal libretto: cambiano il piano, quindi si ridisegna tutto
    const planChanged = (focusSel) => {
      if (FA.libretto.onPlanChange) FA.libretto.onPlanChange(); else render(container);
      const el = focusSel && document.querySelector(focusSel);
      if (el) el.focus();
    };
    container.querySelectorAll('[data-lb-choice]').forEach((sel) => sel.addEventListener('change', () => {
      if (!sel.value) return;
      const key = sel.dataset.lbChoice;
      const picked = sel.value;
      FA.store.update((s) => { s.profile.planChoices[key] = picked; });
      FA.ui.toast('Insegnamento scelto ✅ ora puoi inserire il voto', 'success');
      planChanged(`#grades-card select[data-exam="${CSS.escape(picked)}"]`);
    }));
    const addFromLibretto = (box) => {
      const key = box.dataset.lbSlot;
      const err = addElective(key, box.querySelector('input[list]').value, parseInt(box.querySelector('input[type=number]').value, 10));
      if (err) { box.querySelector('[data-lb-err]').textContent = err; box.querySelector('input[list]').focus(); return; }
      const added = FA.model.slotExams(key).slice(-1)[0];
      planChanged(`#grades-card select[data-exam="${CSS.escape(added.name)}"]`);
    };
    container.querySelectorAll('[data-lb-slot]').forEach((box) => {
      box.querySelector('[data-lb-add]').addEventListener('click', () => addFromLibretto(box));
      box.querySelectorAll('input').forEach((inp) => inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addFromLibretto(box); }
      }));
    });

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

  /** Ricalcola i numeri del libretto dopo una modifica fatta altrove (es. esito di un'idoneità dal piano). */
  function refresh() {
    const c = document.querySelector('#grades-card');
    if (c && c.querySelector('#grades-stats')) update(c);
  }

  // onPlanChange: lo imposta il Profilo per ridisegnare piano + libretto quando il piano cambia
  return { render, headBadge, refresh, gradeOptions, applyResult, addElective, onPlanChange: null };
})();
