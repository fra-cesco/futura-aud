/* Profilo: dati personali, ruolo, sconti, distintivi, reset demo. */
window.FA.views = window.FA.views || {};

FA.views.profilo = function (root) {
  'use strict';
  const { esc, levelInfo } = FA.ui;
  const D = FA.data;

  function render() {
    const s = FA.store.state;
    const p = s.profile;
    const role = FA.model.roleOf(p.role);
    const lv = levelInfo(s.points);
    const discounts = FA.model.activeDiscounts();

    const chipChecks = (name, list, selected) => list.map((v, i) => `
      <label class="chip chip-check"><input type="checkbox" name="${name}" value="${esc(v)}" id="${name}-${i}" ${selected.includes(v) ? 'checked' : ''}>${esc(v)}</label>`).join('');

    root.innerHTML = `
      ${FA.ui.pageHeader('Il tuo profilo')}

      <section class="card">
        <div class="profile-head">
          <span class="avatar" aria-hidden="true">${esc(FA.model.initials())}</span>
          <div>
            <h2 style="margin:0">${esc(FA.model.displayName())}</h2>
            <p class="muted small" style="margin:2px 0 6px">${esc(s.user.email)}</p>
            <span class="badge ${role.color}" title="${esc(role.desc)}">${role.icon} ${esc(role.label)}</span>
            <span class="badge badge-yellow">Livello ${lv.level} · ${s.points} punti</span>
            ${discounts.length ? '<span class="badge badge-success">🏷️ Sconto applicabile</span>' : ''}
            <span id="grades-head">${FA.libretto.headBadge()}</span>
            <p class="small" id="path-summary" style="margin:8px 0 0">${pathSummary()}</p>
          </div>
        </div>
      </section>

      <section class="card" id="path-card" aria-labelledby="path-title"></section>

      <section class="card" id="grades-card" aria-labelledby="grades-title"></section>

      <form class="card" id="profile-form" novalidate aria-labelledby="pf-title">
        <h2 id="pf-title">Dati personali</h2>
        <div class="form-grid">
          <div class="field"><label for="firstName">Nome</label><input class="input" id="firstName" name="firstName" value="${esc(p.firstName)}" required autocomplete="given-name"></div>
          <div class="field"><label for="lastName">Cognome</label><input class="input" id="lastName" name="lastName" value="${esc(p.lastName)}" autocomplete="family-name"></div>
          <div class="field"><label for="age">Età</label><input class="input" id="age" name="age" type="number" min="16" max="99" value="${esc(p.age)}"></div>
          <div class="field"><label for="role">Ruolo</label>
            <select class="select" id="role" name="role" aria-describedby="role-hint">
              ${D.ROLES.map((r) => `<option value="${r.id}" ${r.id === p.role ? 'selected' : ''}>${r.icon} ${esc(r.label)}</option>`).join('')}
            </select>
            <p class="hint" id="role-hint">${esc(role.desc)} (Nella demo puoi cambiarlo per vedere i badge.)</p>
          </div>
          <div class="field span-2"><label for="bio">Biografia</label><textarea class="textarea" id="bio" name="bio" maxlength="300">${esc(p.bio)}</textarea></div>
        </div>
        <fieldset><legend>Interessi</legend><div class="chips">${chipChecks('interests', D.INTERESTS, p.interests)}</div></fieldset>
        <p class="error" id="pf-error" role="alert"></p>
        <button class="btn btn-primary" type="submit">Salva profilo</button>
      </form>

      <section class="card" aria-labelledby="disc-title">
        <div class="card-title"><h2 id="disc-title">Sconti</h2><a class="btn btn-sm btn-orange" href="#/piani">Piani e prezzi →</a></div>
        <p class="muted small">Spunta le condizioni che ti riguardano: le usiamo per calcolare lo sconto sui piani.</p>
        ${D.DISCOUNTS.map((d) => `
          <label class="check"><input type="checkbox" data-discount="${d.id}" ${p.discounts[d.id] ? 'checked' : ''}>${esc(d.label)}</label>`).join('')}
      </section>

      <section class="card" aria-labelledby="bdg-title">
        <h2 id="bdg-title">Distintivi (${s.badges.length}/${D.BADGES.length})</h2>
        <div class="badge-grid">
          ${D.BADGES.map((b) => {
            const has = FA.ui.hasBadge(b.id);
            return `<div class="badge-tile ${has ? '' : 'locked'}">
              <span class="b-icon" aria-hidden="true">${b.icon}</span>
              <span class="b-name">${esc(b.name)}</span>
              <span class="xsmall" style="display:block">${has ? 'Sbloccato' : esc(b.desc)}</span>
              <span class="sr-only">${has ? '' : '(bloccato)'}</span>
            </div>`;
          }).join('')}
        </div>
      </section>

      <section class="card" aria-labelledby="acc-title">
        <h2 id="acc-title">Account e demo</h2>
        <p class="muted small">${FA.store.isPersistent() ? 'I dati della demo sono salvati in questo browser.' : 'Il salvataggio non è disponibile in questo browser: i dati valgono solo per questa sessione.'}</p>
        <div class="row">
          <button class="btn btn-ghost" type="button" id="logout">Esci</button>
          <button class="btn btn-danger" type="button" id="reset">Reset dati demo</button>
        </div>
      </section>`;

    bind();
  }

  /* =================== Percorso di studi (DISA-MIS) =================== */

  function pathSummary() {
    const { course, curriculum, year } = FA.model.path();
    return `🎓 <strong>${esc(course.name)}</strong> (${esc(course.cls)}) · ${esc(curriculum.name)} · ${year}° anno`;
  }

  const itemCfu = (it) => (Array.isArray(it) ? it[1] : it.cfu);

  /** Spazio "Scelta libera": esami inseriti dallo studente + modulo per aggiungerne. */
  function slotHtml(course, key, name, cfu) {
    const chosen = FA.model.slotExams(key);
    const filled = chosen.reduce((n, x) => n + x.cfu, 0);
    const id = 'sl-' + key.replace(/[^a-z0-9]/gi, '-');
    const state = filled >= cfu ? `<span class="badge badge-success">${filled}/${cfu} CFU inseriti</span>`
      : `<span class="badge badge-orange">${filled}/${cfu} CFU inseriti</span>`;
    return `<li class="plan-row plan-choice plan-slot">
      <div class="row row-between"><strong>${esc(name)} · ${cfu} CFU</strong> ${state}</div>
      <p class="xsmall muted" style="margin:2px 0 6px">Esami a scelta dello studente: inseriscili qui, poi metti il voto nel libretto.</p>
      ${chosen.length ? `<ul class="slot-list">${chosen.map((x) => `
        <li><span>${esc(x.name)} <span class="badge badge-teal">${x.cfu} CFU</span></span>
          <button type="button" class="btn btn-sm btn-ghost" data-slot-del="${esc(key)}" data-id="${esc(x.id)}" aria-label="Togli ${esc(x.name)} dalle scelte libere">✕</button></li>`).join('')}</ul>` : ''}
      <div class="slot-form" data-slot="${esc(key)}">
        <div class="field"><label for="${id}-name">Esame a scelta</label>
          <input class="input" id="${id}-name" list="${id}-list" maxlength="80" placeholder="Scrivi o scegli dai consigliati" autocomplete="off">
          <datalist id="${id}-list">${course.electives.map((e) => `<option value="${esc(e)}">`).join('')}</datalist></div>
        <div class="field slot-cfu"><label for="${id}-cfu">CFU</label>
          <input class="input" id="${id}-cfu" type="number" min="1" max="30" value="${Math.max(1, Math.min(cfu - filled, 12)) || 6}"></div>
        <button type="button" class="btn btn-sm btn-primary" data-slot-add="${esc(key)}">Aggiungi</button>
        <p class="error" role="alert" data-slot-err></p>
      </div>
    </li>`;
  }

  function yearHtml(course, curriculum, items, y, currentYear, openYears) {
    const yr = y + 1;
    const choices = FA.store.state.profile.planChoices;
    const total = items.reduce((n, it) => n + itemCfu(it), 0);
    const rows = items.map((it, i) => {
      if (Array.isArray(it)) {
        const activity = it[2] === 'x';
        const kind = activity ? FA.model.activityKind(it[0]) : 'exam';
        if (kind === 'slot') return slotHtml(course, FA.model.choiceKey(course, curriculum, yr, i), it[0], it[1]);
        if (kind === 'pass') {
          const { grades, passed } = FA.model.careerFor();
          return `<li class="plan-row grade-row">
          <span>${esc(it[0])} <span class="badge">${it[1]} CFU</span> <span class="xsmall muted">idoneità</span></span>
          <select class="select grade-select" data-exam="${esc(it[0])}" data-plan-pass aria-label="Esito di ${esc(it[0])}">${FA.libretto.gradeOptions(grades[it[0]], true, passed[it[0]])}</select></li>`;
        }
        const tag = kind === 'final' ? 'prova finale' : '';
        return `<li class="plan-row ${activity ? 'is-activity' : ''}">
          <span>${esc(it[0])}${tag ? ` <span class="xsmall muted">(${tag})</span>` : ''}</span>
          <span class="badge ${activity ? '' : 'badge-teal'}">${it[1]} CFU</span></li>`;
      }
      const key = FA.model.choiceKey(course, curriculum, yr, i);
      const picked = choices[key];
      return `<li class="plan-row plan-choice">
        <fieldset>
          <legend>${esc(it.choose)} <span class="badge badge-orange">${it.cfu} CFU</span>${picked ? '' : ' <span class="xsmall muted">— da scegliere</span>'}</legend>
          ${it.options.map((o) => `<label class="check"><input type="radio" name="ch-${esc(key)}" data-choice="${esc(key)}" value="${esc(o)}" ${picked === o ? 'checked' : ''}>${esc(o)}</label>`).join('')}
        </fieldset></li>`;
    }).join('');
    const open = openYears ? openYears.includes(yr) : yr === currentYear;
    return `<details class="plan-year" data-plan-year="${yr}" ${open ? 'open' : ''}>
      <summary><strong>${yr}° anno</strong> <span class="badge">${total} CFU</span>${yr === currentYear ? ' <span class="badge badge-success">Il tuo anno</span>' : ''}</summary>
      <ul class="plan-list">${rows}</ul>
    </details>`;
  }

  /** keepOpen: ridisegnando per una modifica nel piano, gli anni aperti restano aperti. */
  function renderPath(focusId, keepOpen) {
    const card = root.querySelector('#path-card');
    const openYears = keepOpen ? [...card.querySelectorAll('details[data-plan-year][open]')].map((d) => Number(d.dataset.planYear)) : null;
    const p = FA.store.state.profile;
    const { course, curriculum, year } = FA.model.path();
    const opt = (c) => `<option value="${c.code}" ${c.code === course.code ? 'selected' : ''}>${esc(c.name)} (${esc(c.cls)})</option>`;
    const planSubjects = FA.model.planSubjects();
    const total = curriculum.plan.reduce((n, items) => n + items.reduce((m, it) => m + itemCfu(it), 0), 0);

    card.innerHTML = `
      <div class="card-title"><h2 id="path-title">Percorso di studi</h2><span class="badge badge-teal">a.a. ${esc(D.DEPARTMENT.academicYear)}</span></div>
      <p class="muted small">Dipartimento <strong>${esc(D.DEPARTMENT.short)}</strong> · ${esc(D.DEPARTMENT.university)}</p>
      <div class="form-grid">
        <div class="field span-2"><label for="path-course">Corso di laurea</label>
          <select class="select" id="path-course">
            <optgroup label="Lauree triennali">${D.COURSES.filter((c) => c.years === 3).map(opt).join('')}</optgroup>
            <optgroup label="Lauree magistrali">${D.COURSES.filter((c) => c.years !== 3).map(opt).join('')}</optgroup>
          </select></div>
        <div class="field"><label for="path-curr">Curriculum</label>
          <select class="select" id="path-curr">${course.curricula.map((c) => `<option value="${c.id}" ${c.id === curriculum.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
        <div class="field"><label for="path-year">Anno di corso</label>
          <select class="select" id="path-year">${Array.from({ length: course.years }, (_, i) => `<option value="${i + 1}" ${i + 1 === year ? 'selected' : ''}>${i + 1}° anno</option>`).join('')}</select></div>
      </div>

      <fieldset><legend>Materie preferite <span class="hint">· scegli tra gli esami del tuo piano</span></legend>
        <div class="chips">${planSubjects.length ? planSubjects.map((v, i) => `
          <label class="chip chip-check"><input type="checkbox" data-subject value="${esc(v)}" id="subj-${i}" ${p.subjects.includes(v) ? 'checked' : ''}>${esc(v)}</label>`).join('')
          : '<p class="muted small">Nessun esame nel piano selezionato.</p>'}</div>
      </fieldset>

      <h3 style="margin-top:8px">Piano di studi <span class="badge">${total} CFU</span></h3>
      ${curriculum.plan.map((items, y) => yearHtml(course, curriculum, items, y, year, openYears)).join('')}

      ${course.electives.length ? `<details class="plan-year">
        <summary><strong>Scelte libere consigliate</strong> <span class="badge">${course.electives.length}</span></summary>
        ${course.electivesNote ? `<p class="small muted" style="margin:8px 0">${esc(course.electivesNote)}</p>` : ''}
        <ul class="plan-list">${course.electives.map((e) => `<li class="plan-row"><span>${esc(e)}</span></li>`).join('')}</ul>
      </details>` : ''}

      <p class="hint" style="margin-top:12px">Fonte: <a href="${course.planUrl}" target="_blank" rel="noopener">piano degli studi ufficiale ${esc(course.code)} (PDF)</a>
        · <a href="${course.site}" target="_blank" rel="noopener">sito del corso</a>. Per la compilazione vale sempre quanto pubblicato dall'Ateneo su ESSE3.</p>`;

    bindPath();
    root.querySelector('#path-summary').innerHTML = pathSummary();
    // Il libretto dipende da corso, curriculum e insegnamenti scelti: si ridisegna con il piano
    FA.libretto.onPlanChange = () => renderPath(null, true);
    FA.libretto.render(root.querySelector('#grades-card'));
    if (focusId) { const el = root.querySelector('#' + focusId); if (el) el.focus(); }
  }

  /** Dopo un cambio di corso/curriculum tiene solo le materie preferite presenti nel nuovo piano. */
  function realignSubjects(s) {
    const plan = FA.model.planSubjects();
    s.profile.subjects = s.profile.subjects.filter((x) => plan.includes(x));
    if (!s.profile.subjects.length) {
      const { curriculum, year } = FA.model.path();
      s.profile.subjects = curriculum.plan[year - 1].filter((it) => Array.isArray(it) && it[2] !== 'x').slice(0, 3).map((it) => it[0]);
    }
  }

  function bindPath() {
    const card = root.querySelector('#path-card');
    card.querySelector('#path-course').addEventListener('change', (e) => {
      const course = FA.model.course(e.target.value);
      FA.store.update((s) => {
        s.profile.courseCode = course.code;
        s.profile.curriculumId = course.curricula[0].id;
        s.profile.year = Math.min(s.profile.year || 1, course.years);
        realignSubjects(s);
      });
      FA.ui.toast('Corso aggiornato: ' + course.name);
      renderPath('path-course');
    });
    card.querySelector('#path-curr').addEventListener('change', (e) => {
      FA.store.update((s) => { s.profile.curriculumId = e.target.value; realignSubjects(s); });
      FA.ui.toast('Curriculum aggiornato');
      renderPath('path-curr');
    });
    card.querySelector('#path-year').addEventListener('change', (e) => {
      FA.store.update((s) => { s.profile.year = Number(e.target.value); });
      renderPath('path-year');
    });
    card.querySelectorAll('[data-subject]').forEach((cb) => cb.addEventListener('change', () => {
      FA.store.update((s) => {
        s.profile.subjects = cb.checked ? s.profile.subjects.concat(cb.value) : s.profile.subjects.filter((x) => x !== cb.value);
      });
    }));
    card.querySelectorAll('[data-choice]').forEach((r) => r.addEventListener('change', () => {
      FA.store.update((s) => { s.profile.planChoices[r.dataset.choice] = r.value; });
      FA.ui.toast('Scelta salvata nel piano ✅', 'success');
      renderPath(null, true);
      const again = root.querySelector('input[data-choice="' + CSS.escape(r.dataset.choice) + '"]:checked');
      if (again) again.focus();
    }));

    /* ---------- Scelte libere: aggiunta e rimozione di esami ---------- */
    // dopo il ridisegno 'card' è ancora lo stesso elemento: si cercano i campi al suo interno
    const slotField = (key, suffix) => root.querySelector('#sl-' + key.replace(/[^a-z0-9]/gi, '-') + suffix);
    const focusSlot = (key) => { const el = slotField(key, '-name'); el.closest('details').open = true; el.focus(); };
    const addToSlot = (key) => {
      const box = card.querySelector(`.slot-form[data-slot="${CSS.escape(key)}"]`);
      const msg = FA.libretto.addElective(key, slotField(key, '-name').value, parseInt(slotField(key, '-cfu').value, 10));
      if (msg) { box.querySelector('[data-slot-err]').textContent = msg; slotField(key, '-name').focus(); return; }
      renderPath(null, true);
      focusSlot(key);
    };
    card.querySelectorAll('[data-slot-add]').forEach((b) => b.addEventListener('click', () => addToSlot(b.dataset.slotAdd)));

    // Esito delle idoneità direttamente dal piano (stesso dato del libretto)
    card.querySelectorAll('[data-plan-pass]').forEach((sel) => sel.addEventListener('change', () => {
      FA.libretto.applyResult(sel.dataset.exam, sel.value);
      FA.libretto.refresh();
    }));
    card.querySelectorAll('.slot-form input').forEach((inp) => inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); addToSlot(inp.closest('.slot-form').dataset.slot); }
    }));
    card.querySelectorAll('[data-slot-del]').forEach((b) => b.addEventListener('click', () => {
      const key = b.dataset.slotDel;
      const removed = FA.model.slotExams(key).find((x) => x.id === b.dataset.id);
      FA.store.update((s) => {
        s.profile.electives[key] = s.profile.electives[key].filter((x) => x.id !== b.dataset.id);
        // il voto resta salvato: se l'esame viene reinserito, ricompare
        s.profile.subjects = s.profile.subjects.filter((x) => !removed || x !== removed.name);
      });
      FA.ui.toast('Esame tolto dalle scelte libere');
      renderPath(null, true);
      focusSlot(key);
    }));
  }

  function bind() {
    renderPath();
    const form = root.querySelector('#profile-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const firstName = String(f.get('firstName') || '').trim();
      const age = parseInt(f.get('age'), 10);
      const err = root.querySelector('#pf-error');
      if (!firstName) { err.textContent = 'Il nome non può essere vuoto.'; form.firstName.focus(); return; }
      if (!(age >= 16 && age <= 99)) { err.textContent = 'Inserisci un\'età tra 16 e 99 anni.'; form.age.focus(); return; }
      FA.store.update((s) => {
        Object.assign(s.profile, {
          firstName,
          lastName: String(f.get('lastName') || '').trim(),
          age,
          role: f.get('role'),
          bio: String(f.get('bio') || '').trim(),
          interests: f.getAll('interests')
        });
      });
      FA.ui.toast('Profilo salvato ✅', 'success');
      render();
      root.querySelector('h1').focus();
    });

    root.querySelectorAll('[data-discount]').forEach((cb) => {
      cb.addEventListener('change', () => {
        FA.store.update((s) => { s.profile.discounts[cb.dataset.discount] = cb.checked; });
        const n = FA.model.activeDiscounts().length;
        FA.ui.toast(n ? 'Sconto applicabile aggiornato 🏷️' : 'Nessuno sconto applicabile');
        // Aggiorna solo il badge in testata, senza perdere il focus
        const head = root.querySelector('.profile-head');
        const badge = head.querySelector('.badge-success');
        if (n && !badge) head.querySelector('#path-summary').insertAdjacentHTML('beforebegin', '<span class="badge badge-success">🏷️ Sconto applicabile</span>');
        if (!n && badge) badge.remove();
      });
    });

    root.querySelector('#logout').addEventListener('click', () => {
      FA.store.update((s) => { s.user = null; });
      FA.ui.toast('A presto! 🐜');
      FA.router.go('auth');
    });

    root.querySelector('#reset').addEventListener('click', () => {
      FA.ui.confirm('Resettare i dati demo?', 'Profilo, punti, distintivi, iscrizioni, post e materiali caricati torneranno allo stato iniziale. Dovrai accedere di nuovo.', 'Sì, resetta', () => {
        FA.store.reset();
        FA.ui.toast('Dati demo resettati');
        FA.router.go('auth');
      });
    });
  }

  render();
};
