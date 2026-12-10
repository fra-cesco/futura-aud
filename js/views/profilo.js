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
          </div>
        </div>
      </section>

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
          <div class="field"><label for="department">Dipartimento</label><input class="input" id="department" name="department" value="${esc(p.department)}"></div>
          <div class="field"><label for="degree">Corso di laurea</label><input class="input" id="degree" name="degree" value="${esc(p.degree)}"></div>
          <div class="field"><label for="curriculum">Curriculum</label><input class="input" id="curriculum" name="curriculum" value="${esc(p.curriculum)}"></div>
          <div class="field"><label for="studyPlan">Piano di studi</label><input class="input" id="studyPlan" name="studyPlan" value="${esc(p.studyPlan)}"></div>
        </div>
        <fieldset><legend>Materie preferite</legend><div class="chips">${chipChecks('subjects', D.SUBJECTS, p.subjects)}</div></fieldset>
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

  function bind() {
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
          department: String(f.get('department') || '').trim(),
          degree: String(f.get('degree') || '').trim(),
          curriculum: String(f.get('curriculum') || '').trim(),
          studyPlan: String(f.get('studyPlan') || '').trim(),
          subjects: f.getAll('subjects'),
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
        if (n && !badge) head.querySelector('div').insertAdjacentHTML('beforeend', '<span class="badge badge-success">🏷️ Sconto applicabile</span>');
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
