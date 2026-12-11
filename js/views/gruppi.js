/* Gruppi studio: crea / unisciti, con disponibilità delle aule dal calendario UNISA (o simulata). */
window.FA.views = window.FA.views || {};

FA.views.gruppi = function (root) {
  'use strict';
  const { esc, fmtDate, emptyState } = FA.ui;
  const M = FA.model;
  const D = FA.data;
  const RELOAD_MS = 5 * 60 * 1000; // ogni 5 minuti ricarica js/data-aule.js
  let tab = 'join';
  const filters = { subject: 'all', size: 'all', building: 'all', room: 'all', date: '', time: '' };
  const bKey = (r) => r.buildingCode || r.building; // codice edificio (dati reali) o nome (simulazione)
  const draft = { building: 'all', duration: 120 };

  /* ---------- Testi di stato ---------- */
  function statusHtml(st) {
    if (st.state === 'free') {
      const until = st.freeUntil != null ? ` fino alle ${M.fmtMin(st.freeUntil)}` : M.isLive() ? ' per il resto della giornata' : '';
      const caution = st.caution === 'weekend' ? ' · nel weekend verifica che l\'edificio sia aperto'
        : st.caution === 'hours' ? ' · fuori dalla fascia 8–20, verifica che l\'edificio sia aperto' : '';
      return `<span class="small"><span class="dot dot-free" aria-hidden="true"></span>Libera${until}${caution}</span>`;
    }
    if (st.state === 'busy') {
      const e = st.event;
      const what = e ? ` · ${esc(e[2])}${e[3] ? ': ' + esc(e[3].toLowerCase()) : ''} (${M.fmtMin(e[0])}–${M.fmtMin(e[1])})` : '';
      return `<span class="small"><span class="dot dot-busy" aria-hidden="true"></span>Occupata${what}</span>`;
    }
    return '<span class="small"><span class="dot dot-unknown" aria-hidden="true"></span>Calendario non ancora pubblicato per questa data</span>';
  }

  function liveLabel() {
    const info = M.liveInfo();
    if (!M.isLive()) return '<span class="live live-off" id="live">Disponibilità simulata</span>';
    const at = new Date(info.updatedAt);
    const when = at.toDateString() === new Date().toDateString()
      ? 'alle ' + at.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
      : 'il ' + at.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) + ' alle ' + at.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    return `<span class="live" id="live">Calendario UNISA aggiornato ${when}</span>`;
  }

  function sourceNote() {
    if (!M.isLive()) {
      return '<p class="hint" id="rooms-note">I dati reali delle aule non sono disponibili: la disponibilità mostrata è simulata.</p>';
    }
    return `<p class="hint" id="rooms-note">Disponibilità calcolata dal calendario pubblico delle prenotazioni UNISA
      (${esc(M.buildings().map((b) => b.name).join(', '))} — Campus di Fisciano).
      Un'aula senza prenotazioni potrebbe comunque essere chiusa. <a href="${esc(M.liveInfo().source)}" target="_blank" rel="noopener">Fonte: Agenda Web UNISA</a></p>`;
  }

  root.innerHTML = `
    ${FA.ui.pageHeader('Gruppi studio', 'Studiare in compagnia è meglio. Crea un gruppo o unisciti a uno già pronto.',
      `<span id="live-wrap">${liveLabel()}</span>`)}
    <div id="note-wrap">${sourceNote()}</div>
    ${FA.ui.tabsHtml('Gruppi studio', [{ id: 'join', label: '🔎 Unisciti' }, { id: 'create', label: '➕ Crea' }], tab)}
    <div id="panel" role="tabpanel"></div>`;

  const panel = root.querySelector('#panel');
  FA.ui.bindTabs(root.querySelector('.tabs'), (t) => { tab = t; renderPanel(); });

  function renderPanel() {
    if (tab === 'join') renderJoin(); else renderCreate();
  }

  /* ---------- Unisciti ---------- */
  /** Opzioni del filtro Aula: dipendono dall'edificio scelto. */
  function joinRoomOptions() {
    const groups = M.buildings()
      .filter((b) => filters.building === 'all' || b.code === filters.building)
      .map((b) => `<optgroup label="${esc(b.name)}">${M.rooms().filter((r) => bKey(r) === b.code).map((r) =>
        `<option value="${esc(r.id)}" ${filters.room === r.id ? 'selected' : ''}>${esc(r.name)} (${r.seats} posti)</option>`).join('')}</optgroup>`).join('');
    return `<option value="all">${filters.building === 'all' ? 'Tutte le aule' : 'Tutte le aule dell\'edificio'}</option>
      <option value="free" ${filters.room === 'free' ? 'selected' : ''}>Solo con aula libera</option>${groups}`;
  }

  function renderJoin() {
    panel.innerHTML = `
      <div class="filters">
        <div class="field"><label for="g-subject">Corso</label><select class="select" id="g-subject">
          <option value="all">Tutti</option>${M.allSubjects().map((s) => `<option ${filters.subject === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
        <div class="field"><label for="g-size">Partecipanti</label><select class="select" id="g-size">
          <option value="all">Qualsiasi</option>
          <option value="small" ${filters.size === 'small' ? 'selected' : ''}>Piccolo (max 5)</option>
          <option value="medium" ${filters.size === 'medium' ? 'selected' : ''}>Medio (6–10)</option>
          <option value="large" ${filters.size === 'large' ? 'selected' : ''}>Grande (oltre 10)</option>
          <option value="open" ${filters.size === 'open' ? 'selected' : ''}>Con posti liberi</option></select></div>
        <div class="field"><label for="g-building">Edificio</label><select class="select" id="g-building">
          <option value="all">Tutti</option>
          ${M.buildings().map((b) => `<option value="${esc(b.code)}" ${filters.building === b.code ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>
        <div class="field"><label for="g-room">Aula</label><select class="select" id="g-room">${joinRoomOptions()}</select></div>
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
    // Cambiando edificio si aggiorna solo l'elenco delle aule (il focus resta sull'edificio)
    panel.querySelector('#g-building').addEventListener('change', (e) => {
      filters.building = e.target.value;
      if (filters.room !== 'free') filters.room = 'all';
      panel.querySelector('#g-room').innerHTML = joinRoomOptions();
      renderGroupList();
    });
    panel.querySelector('#g-clear').addEventListener('click', () => {
      Object.assign(filters, { subject: 'all', size: 'all', building: 'all', room: 'all', date: '', time: '' });
      renderJoin();
    });
    panel.querySelector('#g-list').addEventListener('click', onGroupAction);
    renderGroupList();
  }

  const groupStatus = (g) => M.roomStatus(g.roomId, g.date, g.time, g.duration || 120);

  function renderGroupList() {
    const list = panel.querySelector('#g-list');
    if (!list) return;
    let groups = M.groups();
    const f = filters;
    if (f.subject !== 'all') groups = groups.filter((g) => g.subject === f.subject);
    if (f.size === 'small') groups = groups.filter((g) => g.max <= 5);
    if (f.size === 'medium') groups = groups.filter((g) => g.max >= 6 && g.max <= 10);
    if (f.size === 'large') groups = groups.filter((g) => g.max > 10);
    if (f.size === 'open') groups = groups.filter((g) => g.members < g.max);
    if (f.building !== 'all') groups = groups.filter((g) => bKey(M.room(g.roomId)) === f.building);
    if (f.room === 'free') groups = groups.filter((g) => groupStatus(g).state === 'free');
    else if (f.room !== 'all') groups = groups.filter((g) => g.roomId === f.room);
    if (f.date) groups = groups.filter((g) => g.date === f.date);
    if (f.time) groups = groups.filter((g) => g.time >= f.time);

    panel.querySelector('#g-count').textContent = groups.length === 1 ? '1 gruppo trovato' : groups.length + ' gruppi trovati';

    if (!groups.length) {
      list.innerHTML = '<li>' + emptyState('🦗', 'Nessun gruppo con questi filtri. Prova ad allargare la ricerca o <strong>creane uno tu</strong> dalla tab “Crea”.') + '</li>';
      return;
    }
    list.innerHTML = groups.map((g) => {
      const room = M.room(g.roomId);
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
            <span>📍 ${esc(room.name)}${room.building ? ' · ' + esc(room.building) : ''}</span>
            <span>👤 ${g.members}/${g.max} (min ${g.min})</span>
            <span>Organizza: ${g.mine ? 'tu' : esc(g.host)}</span>
          </div>
          <div>${statusHtml(groupStatus(g))}</div>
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
    const buildings = M.buildings();
    if (!buildings.some((b) => b.code === draft.building)) draft.building = 'all';
    // Proposta iniziale: la prossima ora piena di oggi, oppure domattina alle 9 se è già sera
    const now = new Date();
    const late = now.getHours() >= 18;
    const nextHour = late ? 9 : Math.max(now.getHours() + 1, 9);
    const startDate = D.dayOffset(late ? 1 : 0);
    panel.innerHTML = `
      <form class="card" id="create-form" novalidate>
        <div class="form-grid">
          <div class="field span-2"><label for="c-subject">Corso (materia)</label><select class="select" id="c-subject">
            ${M.allSubjects().map((s) => `<option ${FA.store.state.profile.subjects[0] === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
          <div class="field"><label for="c-min">Partecipanti minimi</label><input class="input" type="number" id="c-min" min="2" max="30" value="2"></div>
          <div class="field"><label for="c-max">Partecipanti massimi</label><input class="input" type="number" id="c-max" min="2" max="30" value="6"></div>
          <div class="field"><label for="c-date">Data</label><input class="input" type="date" id="c-date" min="${D.dayOffset(0)}" value="${startDate}"></div>
          <div class="field"><label for="c-time">Ora</label><input class="input" type="time" id="c-time" value="${String(nextHour).padStart(2, '0')}:00"></div>
          <div class="field"><label for="c-duration">Durata</label><select class="select" id="c-duration">
            ${[60, 90, 120, 180].map((m) => `<option value="${m}" ${draft.duration === m ? 'selected' : ''}>${{ 60: '1 ora', 90: '1 ora e mezza', 120: '2 ore', 180: '3 ore' }[m]}</option>`).join('')}</select></div>
        </div>
        <fieldset>
          <legend>Aula</legend>
          <div class="form-grid">
            <div class="field"><label for="c-building">1. Edificio</label><select class="select" id="c-building">
              <option value="all">Tutti gli edifici</option>
              ${buildings.map((b) => `<option value="${esc(b.code)}" ${b.code === draft.building ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>
            <div class="field"><label for="c-room">2. Aula</label><select class="select" id="c-room" aria-describedby="rooms-count room-detail"></select></div>
          </div>
          <p class="hint" id="rooms-count" aria-live="polite"></p>
          <p id="room-detail" class="room-detail"></p>
        </fieldset>
        <p class="error" id="c-err" role="alert"></p>
        <button class="btn btn-primary" type="submit">Crea gruppo</button>
      </form>`;
    const form = panel.querySelector('#create-form');
    ['#c-date', '#c-time', '#c-duration', '#c-building'].forEach((id) =>
      form.querySelector(id).addEventListener('change', () => {
        draft.building = form.querySelector('#c-building').value;
        draft.duration = Number(form.querySelector('#c-duration').value);
        renderRooms();
      }));
    form.querySelector('#c-room').addEventListener('change', showRoomDetail);
    renderRooms();
    form.addEventListener('submit', onCreate);
  }

  function slot() {
    const $ = (id) => panel.querySelector(id);
    return { date: $('#c-date').value, time: $('#c-time').value, duration: Number($('#c-duration').value) };
  }

  /** Tendina "Aula": tutte le aule disponibili nella fascia scelta, raggruppate per edificio. */
  function renderRooms() {
    const select = panel.querySelector('#c-room');
    if (!select) return;
    const prev = select.value;
    const { date, time, duration } = slot();
    const count = panel.querySelector('#rooms-count');
    if (!date || !time) {
      select.innerHTML = '<option value="">Scegli prima data e ora</option>';
      count.textContent = ''; showRoomDetail(); return;
    }
    const all = M.rooms()
      .filter((r) => draft.building === 'all' || bKey(r) === draft.building)
      .map((r) => ({ r, st: M.roomStatus(r.id, date, time, duration) }));
    const available = all.filter((x) => x.st.state !== 'busy');
    const label = ({ r, st }) => {
      const when = st.state === 'unknown' ? 'disponibilità non ancora pubblicata'
        : st.freeUntil != null ? 'libera fino alle ' + M.fmtMin(st.freeUntil)
          : M.isLive() ? 'libera per il resto del giorno' : 'libera';
      return `${r.name} · ${r.seats} posti · ${when}`;
    };
    const groups = M.buildings()
      .map((b) => ({ b, items: available.filter((x) => bKey(x.r) === b.code) }))
      .filter((g) => g.items.length);
    select.innerHTML = available.length
      ? `<option value="">Scegli un'aula (${available.length} disponibili)</option>` + groups.map((g) =>
        `<optgroup label="${esc(g.b.name)}">${g.items.map((x) =>
          `<option value="${esc(x.r.id)}" ${x.r.id === prev ? 'selected' : ''}>${esc(label(x))}</option>`).join('')}</optgroup>`).join('')
      : '<option value="">Nessuna aula libera in questa fascia</option>';
    const busy = all.length - available.length;
    count.textContent = `${fmtDate(date)}, ${time}–${M.fmtMin(M.toMin(time) + duration)}: ${available.length} aule disponibili`
      + (busy ? `, ${busy} occupate` : '') + (available.length ? '' : '. Prova un altro orario o un altro edificio.');
    showRoomDetail();
  }

  /** Sotto la tendina: dettaglio dell'aula scelta (edificio, posti, fino a quando è libera, avvisi). */
  function showRoomDetail() {
    const box = panel.querySelector('#room-detail');
    const id = panel.querySelector('#c-room').value;
    if (!id) { box.innerHTML = ''; return; }
    const { date, time, duration } = slot();
    const r = M.room(id);
    box.innerHTML = `📍 <strong>${esc(r.name)}</strong> · ${esc(r.building)} · ${r.seats} posti<br>${statusHtml(M.roomStatus(id, date, time, duration))}`;
  }

  function onCreate(e) {
    e.preventDefault();
    const $ = (id) => panel.querySelector(id);
    const err = $('#c-err');
    const min = parseInt($('#c-min').value, 10);
    const max = parseInt($('#c-max').value, 10);
    const { date, time, duration } = slot();
    const room = $('#c-room').value;
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    let msg = '';
    if (!(min >= 2)) msg = 'Un gruppo studio ha almeno 2 partecipanti.';
    else if (!(max >= min)) msg = 'Il massimo deve essere uguale o maggiore del minimo.';
    else if (max > 30) msg = 'Massimo 30 partecipanti per gruppo.';
    else if (!date || date < D.dayOffset(0)) msg = 'Scegli una data da oggi in poi.';
    else if (!time) msg = 'Scegli un orario.';
    else if (date === D.dayOffset(0) && M.toMin(time) < nowMin) msg = 'Quest\'ora è già passata: scegline una più avanti.';
    else if (!room) msg = 'Scegli un\'aula libera.';
    else if (M.roomStatus(room, date, time, duration).state === 'busy') msg = 'Nel frattempo l\'aula risulta occupata: scegline un\'altra.';
    if (msg) { err.textContent = msg; return; }

    const g = { id: 'ug' + Date.now(), subject: $('#c-subject').value, min, max, roomId: room, date, time, duration, host: M.displayName() };
    FA.store.update((s) => { s.createdGroups.push(g); s.joinedGroups.push(g.id); });
    FA.ui.award(15, { reason: 'gruppo creato' });
    FA.ui.unlockBadge('team_player');
    root.querySelector('[data-tab="join"]').click();
  }

  /* ---------- Aggiornamento dei dati reali mentre la schermata è aperta ---------- */
  function reloadLiveData() {
    const before = M.liveInfo() && M.liveInfo().updatedAt;
    const s = document.createElement('script');
    s.src = 'js/data-aule.js?t=' + Date.now();
    s.onload = () => {
      s.remove();
      const info = M.liveInfo();
      if (!info || info.updatedAt === before || !root.isConnected) return;
      root.querySelector('#live-wrap').innerHTML = liveLabel();
      if (tab === 'join') renderGroupList(); else renderRooms(); // il focus sui campi resta dov'è
    };
    s.onerror = () => s.remove();
    document.head.appendChild(s);
  }

  renderPanel();
  const timer = setInterval(reloadLiveData, RELOAD_MS);
  return () => clearInterval(timer);
};
