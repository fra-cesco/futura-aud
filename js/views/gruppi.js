/* Gruppi studio: crea / unisciti, con disponibilità aule simulata in tempo reale. */
window.FA.views = window.FA.views || {};

FA.views.gruppi = function (root) {
  'use strict';
  const { esc, fmtDate, emptyState } = FA.ui;
  const D = FA.data;
  const REFRESH_MS = 20000;
  let tab = 'join';
  const filters = { subject: 'all', size: 'all', room: 'all', date: '', time: '' };

  /** Stato simulato di un'aula: pseudo-casuale ma stabile per finestre di 20 secondi. */
  function roomStatus(room, now) {
    const slot = Math.floor(now / REFRESH_MS);
    const idx = D.ROOMS.indexOf(room) + 1;
    const x = Math.sin((slot + 1) * idx * 12.9898) * 43758.5453;
    return x - Math.floor(x) < room.busyRate ? 'busy' : 'free';
  }
  const statusHtml = (st) => st === 'free'
    ? '<span class="small"><span class="dot dot-free" aria-hidden="true"></span>Libera</span>'
    : '<span class="small"><span class="dot dot-busy" aria-hidden="true"></span>Occupata</span>';

  root.innerHTML = `
    ${FA.ui.pageHeader('Gruppi studio', 'Studiare in compagnia è meglio. Crea un gruppo o unisciti a uno già pronto.',
      '<span class="live" id="live">Aule aggiornate in tempo reale</span>')}
    ${FA.ui.tabsHtml('Gruppi studio', [{ id: 'join', label: '🔎 Unisciti' }, { id: 'create', label: '➕ Crea' }], tab)}
    <div id="panel" role="tabpanel"></div>`;

  const panel = root.querySelector('#panel');
  FA.ui.bindTabs(root.querySelector('.tabs'), (t) => { tab = t; renderPanel(); });

  function renderPanel() {
    if (tab === 'join') renderJoin(); else renderCreate();
  }

  /* ---------- Unisciti ---------- */
  function renderJoin() {
    panel.innerHTML = `
      <div class="filters">
        <div class="field"><label for="g-subject">Corso</label><select class="select" id="g-subject">
          <option value="all">Tutti</option>${FA.model.allSubjects().map((s) => `<option ${filters.subject === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
        <div class="field"><label for="g-size">Partecipanti</label><select class="select" id="g-size">
          <option value="all">Qualsiasi</option>
          <option value="small" ${filters.size === 'small' ? 'selected' : ''}>Piccolo (max 5)</option>
          <option value="medium" ${filters.size === 'medium' ? 'selected' : ''}>Medio (6–10)</option>
          <option value="large" ${filters.size === 'large' ? 'selected' : ''}>Grande (oltre 10)</option>
          <option value="open" ${filters.size === 'open' ? 'selected' : ''}>Con posti liberi</option></select></div>
        <div class="field"><label for="g-room">Aula</label><select class="select" id="g-room">
          <option value="all">Tutte</option><option value="free" ${filters.room === 'free' ? 'selected' : ''}>Solo aule libere ora</option>
          ${D.ROOMS.map((r) => `<option value="${r.id}" ${filters.room === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>
        <div class="field"><label for="g-date">Data</label><input class="input" type="date" id="g-date" value="${filters.date}" min="${D.dayOffset(0)}"></div>
        <div class="field"><label for="g-time">Dalle ore</label><input class="input" type="time" id="g-time" value="${filters.time}"></div>
      </div>
      <div class="row row-between" style="margin-bottom:12px">
        <p class="muted small" id="g-count" aria-live="polite" style="margin:0"></p>
        <button type="button" class="btn btn-sm btn-ghost" id="g-clear">Azzera filtri</button>
      </div>
      <ul class="list" id="g-list"></ul>`;

    const bindF = (id, key) => panel.querySelector(id).addEventListener('change', (e) => { filters[key] = e.target.value; renderGroupList(); });
    bindF('#g-subject', 'subject'); bindF('#g-size', 'size'); bindF('#g-room', 'room'); bindF('#g-date', 'date'); bindF('#g-time', 'time');
    panel.querySelector('#g-clear').addEventListener('click', () => {
      Object.assign(filters, { subject: 'all', size: 'all', room: 'all', date: '', time: '' });
      renderJoin();
    });
    panel.querySelector('#g-list').addEventListener('click', onGroupAction);
    renderGroupList();
  }

  function renderGroupList() {
    const list = panel.querySelector('#g-list');
    if (!list) return;
    const now = Date.now();
    let groups = FA.model.groups();
    const f = filters;
    if (f.subject !== 'all') groups = groups.filter((g) => g.subject === f.subject);
    if (f.size === 'small') groups = groups.filter((g) => g.max <= 5);
    if (f.size === 'medium') groups = groups.filter((g) => g.max >= 6 && g.max <= 10);
    if (f.size === 'large') groups = groups.filter((g) => g.max > 10);
    if (f.size === 'open') groups = groups.filter((g) => g.members < g.max);
    if (f.room === 'free') groups = groups.filter((g) => roomStatus(FA.model.room(g.roomId), now) === 'free');
    else if (f.room !== 'all') groups = groups.filter((g) => g.roomId === f.room);
    if (f.date) groups = groups.filter((g) => g.date === f.date);
    if (f.time) groups = groups.filter((g) => g.time >= f.time);

    panel.querySelector('#g-count').textContent = groups.length === 1 ? '1 gruppo trovato' : groups.length + ' gruppi trovati';

    if (!groups.length) {
      list.innerHTML = '<li>' + emptyState('🦗', 'Nessun gruppo con questi filtri. Prova ad allargare la ricerca o <strong>creane uno tu</strong> dalla tab “Crea”.') + '</li>';
      return;
    }
    list.innerHTML = groups.map((g) => {
      const room = FA.model.room(g.roomId);
      const full = g.members >= g.max;
      let action;
      if (g.mine) action = `<button type="button" class="btn btn-sm btn-danger" data-cancel="${g.id}">Annulla gruppo</button>`;
      else if (g.joined) action = `<button type="button" class="btn btn-sm btn-ghost" data-leave="${g.id}">Esci dal gruppo</button>`;
      else action = `<button type="button" class="btn btn-sm btn-primary" data-join="${g.id}" ${full ? 'disabled' : ''}>${full ? 'Completo' : 'Unisciti'}</button>`;
      return `<li class="item">
        <span class="item-icon" aria-hidden="true">👥</span>
        <div class="item-body">
          <p class="item-title">${esc(g.subject)}</p>
          <div class="item-meta">
            <span>📅 ${fmtDate(g.date)} · ${esc(g.time)}</span>
            <span>📍 ${esc(room.name)} · <span data-room-status="${room.id}">${statusHtml(roomStatus(room, now))}</span></span>
            <span>👤 ${g.members}/${g.max} (min ${g.min})</span>
            <span>Organizza: ${g.mine ? 'tu' : esc(g.host)}</span>
          </div>
          <div class="item-actions">${g.joined ? '<span class="badge badge-success">Partecipi</span>' : ''}${action}</div>
        </div>
      </li>`;
    }).join('');
  }

  function onGroupAction(e) {
    const join = e.target.closest('[data-join]');
    const leave = e.target.closest('[data-leave]');
    const cancel = e.target.closest('[data-cancel]');
    if (join) {
      FA.store.update((s) => s.joinedGroups.push(join.dataset.join));
      FA.ui.toast('Sei dentro! Ci vediamo al gruppo 📚', 'success');
      FA.ui.awardOnce('group:' + join.dataset.join, 10, { silent: true });
      FA.ui.unlockBadge('team_player');
    }
    if (leave) {
      FA.store.update((s) => { s.joinedGroups = s.joinedGroups.filter((id) => id !== leave.dataset.leave); });
      FA.ui.toast('Sei uscito dal gruppo');
    }
    if (cancel) {
      FA.ui.confirm('Annullare il gruppo?', 'Il gruppo sparirà dall\'elenco per tutti.', 'Annulla gruppo', () => {
        FA.store.update((s) => {
          s.createdGroups = s.createdGroups.filter((g) => g.id !== cancel.dataset.cancel);
          s.joinedGroups = s.joinedGroups.filter((id) => id !== cancel.dataset.cancel);
        });
        FA.ui.toast('Gruppo annullato');
        renderGroupList();
      });
      return;
    }
    if (join || leave) renderGroupList();
  }

  /* ---------- Crea ---------- */
  function renderCreate() {
    panel.innerHTML = `
      <form class="card" id="create-form" novalidate>
        <div class="form-grid">
          <div class="field span-2"><label for="c-subject">Corso (materia)</label><select class="select" id="c-subject">
            ${FA.model.allSubjects().map((s) => `<option ${FA.store.state.profile.subjects[0] === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
          <div class="field"><label for="c-min">Partecipanti minimi</label><input class="input" type="number" id="c-min" min="2" max="30" value="2"></div>
          <div class="field"><label for="c-max">Partecipanti massimi</label><input class="input" type="number" id="c-max" min="2" max="30" value="6"></div>
          <div class="field"><label for="c-date">Data</label><input class="input" type="date" id="c-date" min="${D.dayOffset(0)}" value="${D.dayOffset(1)}"></div>
          <div class="field"><label for="c-time">Ora</label><input class="input" type="time" id="c-time" value="15:00"></div>
        </div>
        <fieldset>
          <legend>Aula <span class="live" style="margin-left:8px">disponibilità in tempo reale</span></legend>
          <div class="rooms" id="rooms"></div>
        </fieldset>
        <p class="error" id="c-err" role="alert"></p>
        <button class="btn btn-primary" type="submit">Crea gruppo</button>
      </form>`;
    renderRooms();
    panel.querySelector('#create-form').addEventListener('submit', onCreate);
  }

  function renderRooms() {
    const box = panel.querySelector('#rooms');
    if (!box) return;
    const checked = (box.querySelector('input:checked') || {}).value;
    const now = Date.now();
    box.innerHTML = D.ROOMS.map((r) => {
      const st = roomStatus(r, now);
      const busy = st === 'busy';
      return `<label class="room">
        <input type="radio" name="room" value="${r.id}" ${busy ? 'disabled' : ''} ${!busy && checked === r.id ? 'checked' : ''}>
        <strong>${esc(r.name)}</strong>
        <span class="xsmall muted">${esc(r.building)} · ${r.seats} posti</span>
        <span data-room-status="${r.id}">${statusHtml(st)}</span>
      </label>`;
    }).join('');
  }

  function onCreate(e) {
    e.preventDefault();
    const $ = (id) => panel.querySelector(id);
    const err = $('#c-err');
    const min = parseInt($('#c-min').value, 10);
    const max = parseInt($('#c-max').value, 10);
    const date = $('#c-date').value;
    const time = $('#c-time').value;
    const room = (panel.querySelector('input[name="room"]:checked') || {}).value;
    let msg = '';
    if (!(min >= 2)) msg = 'Un gruppo studio ha almeno 2 partecipanti.';
    else if (!(max >= min)) msg = 'Il massimo deve essere uguale o maggiore del minimo.';
    else if (max > 30) msg = 'Massimo 30 partecipanti per gruppo.';
    else if (!date || date < D.dayOffset(0)) msg = 'Scegli una data da oggi in poi.';
    else if (!time) msg = 'Scegli un orario.';
    else if (!room) msg = 'Scegli un\'aula libera.';
    if (msg) { err.textContent = msg; return; }

    const g = { id: 'ug' + Date.now(), subject: $('#c-subject').value, min, max, roomId: room, date, time, host: FA.model.displayName() };
    FA.store.update((s) => { s.createdGroups.push(g); s.joinedGroups.push(g.id); });
    FA.ui.award(15, { reason: 'gruppo creato' });
    FA.ui.unlockBadge('team_player');
    // Torna alla lista
    const joinTab = root.querySelector('[data-tab="join"]');
    joinTab.click();
  }

  /** Aggiorna solo gli indicatori delle aule, senza ridisegnare (il focus resta dov'è). */
  function updateStatuses() {
    const now = Date.now();
    root.querySelectorAll('[data-room-status]').forEach((el) => {
      const st = roomStatus(FA.model.room(el.dataset.roomStatus), now);
      el.innerHTML = statusHtml(st);
      const label = el.closest('.room');
      const input = label && label.querySelector('input');
      if (input) {
        input.disabled = st === 'busy';
        if (input.disabled) input.checked = false;
      }
    });
  }

  renderPanel();

  // Aggiornamento "in tempo reale" delle aule, solo mentre la schermata è aperta
  const timer = setInterval(() => {
    updateStatuses();
    const live = root.querySelector('#live');
    if (live) live.textContent = 'Aule aggiornate alle ' + new Date().toLocaleTimeString('it-IT');
  }, REFRESH_MS);
  return () => clearInterval(timer);
};
