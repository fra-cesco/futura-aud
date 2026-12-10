/* Eventi: in campus ed extra UNI, con "Partecipo" salvato. */
window.FA.views = window.FA.views || {};

FA.views.eventi = function (root) {
  'use strict';
  const { esc, fmtDate, emptyState } = FA.ui;
  const D = FA.data;
  const view = { section: 'campus', category: 'all', onlyMine: false };

  root.innerHTML = `
    ${FA.ui.pageHeader('Eventi', 'Seminari, sport, serate e tanto altro: dentro e fuori dall\'università.')}
    ${FA.ui.tabsHtml('Sezioni eventi', [{ id: 'campus', label: '🏡 In campus' }, { id: 'extra', label: '🚪 Extra UNI' }], view.section)}
    <div role="tabpanel">
      <div class="chips chips-scroll" id="cats" role="group" aria-label="Categoria"></div>
      <label class="check" style="margin:4px 0 12px"><input type="checkbox" id="only-mine"> Mostra solo gli eventi a cui partecipo</label>
      <ul class="list grid grid-2" id="events"></ul>
    </div>`;

  const catsEl = root.querySelector('#cats');
  const listEl = root.querySelector('#events');

  FA.ui.bindTabs(root.querySelector('.tabs'), (t) => {
    view.section = t;
    view.category = 'all';
    renderCats();
    renderList();
  });

  function renderCats() {
    const cats = D.EVENT_CATEGORIES[view.section];
    catsEl.innerHTML = ['all'].concat(cats).map((c) =>
      `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${view.category === c}">${c === 'all' ? 'Tutti' : esc(c)}</button>`).join('');
  }

  function renderList() {
    let items = FA.model.events().filter((e) => e.section === view.section);
    if (view.category !== 'all') items = items.filter((e) => e.category === view.category);
    if (view.onlyMine) items = items.filter((e) => e.going);
    if (!items.length) {
      listEl.innerHTML = '<li style="grid-column:1/-1">' + emptyState('🎈',
        view.onlyMine ? 'Non partecipi ancora a nessun evento qui. Dai un\'occhiata alle altre categorie!' : 'Nessun evento in programma per questa categoria. Torna presto!') + '</li>';
      return;
    }
    listEl.innerHTML = items.map((e) => `
      <li class="item card-hover">
        <span class="item-icon" aria-hidden="true" style="background:${e.section === 'campus' ? 'var(--c-teal-soft)' : 'var(--c-orange-soft)'}">${e.section === 'campus' ? '🏡' : '🚪'}</span>
        <div class="item-body">
          <span class="badge ${e.section === 'campus' ? 'badge-teal' : 'badge-orange'}">${esc(e.category)}</span>
          <p class="item-title" style="margin-top:6px">${esc(e.title)}</p>
          <div class="item-meta"><span>📅 ${fmtDate(e.date)} · ${esc(e.time)}</span><span>📍 ${esc(e.place)}</span></div>
          <button type="button" class="btn btn-sm ${e.going ? 'btn-success' : 'btn-primary'}" data-go="${e.id}" aria-pressed="${e.going}">
            ${e.going ? '✓ Partecipo' : 'Partecipo'}</button>
        </div>
      </li>`).join('');
  }

  catsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    view.category = b.dataset.cat;
    renderCats();
    renderList();
    catsEl.querySelector('[data-cat="' + CSS.escape(view.category) + '"]').focus();
  });

  root.querySelector('#only-mine').addEventListener('change', (e) => { view.onlyMine = e.target.checked; renderList(); });

  listEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const id = b.dataset.go;
    const going = FA.store.state.events.includes(id);
    FA.store.update((s) => {
      s.events = going ? s.events.filter((x) => x !== id) : s.events.concat(id);
    });
    if (going) FA.ui.toast('Partecipazione annullata');
    else {
      FA.ui.toast('Ci sei! Evento aggiunto ai tuoi 🎉', 'success');
      FA.ui.awardOnce('event:' + id, 5, { silent: true });
      FA.ui.unlockBadge('social');
    }
    renderList();
    const again = listEl.querySelector('[data-go="' + id + '"]');
    if (again) again.focus();
  });

  renderCats();
  renderList();
};
