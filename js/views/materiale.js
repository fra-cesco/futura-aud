/* Materiale didattico: categorie, filtri, valutazioni verificate, caricamento fittizio. */
window.FA.views = window.FA.views || {};

FA.views.materiale = function (root, params) {
  'use strict';
  const { esc, stars, emptyState } = FA.ui;
  const D = FA.data;
  const view = { category: 'all', subject: 'all', sort: 'rating' };
  const catOf = (id) => D.MATERIAL_CATEGORIES.find((c) => c.id === id);

  // #/materiale/<id> → pagina di visualizzazione del file
  if (params && params[0]) return FA.fileViewer.render(root, decodeURIComponent(params[0]));

  root.innerHTML = `
    ${FA.ui.pageHeader('Materiale didattico', 'Sbobine, appunti e prove d\'esame valutati dagli studenti: trovi subito quello che serve.',
      '<button type="button" class="btn btn-primary" id="upload-btn">📤 Carica materiale</button>')}

    <div class="chips chips-scroll" role="group" aria-label="Categoria">
      <button type="button" class="chip" data-cat="all" aria-pressed="true">Tutte</button>
      ${D.MATERIAL_CATEGORIES.map((c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="false"><span aria-hidden="true">${c.icon}</span> ${esc(c.label)}</button>`).join('')}
    </div>

    <div class="filters" style="grid-template-columns:repeat(2,1fr)">
      <div class="field"><label for="f-subject">Materia</label>
        <select class="select" id="f-subject"><option value="all">Tutte le materie</option>
          ${FA.model.allSubjects().map((s) => `<option>${esc(s)}</option>`).join('')}</select></div>
      <div class="field"><label for="f-sort">Ordina per</label>
        <select class="select" id="f-sort">
          <option value="rating">Valutazione più alta</option>
          <option value="reviews">Più recensiti</option>
          <option value="recent">Più recenti</option>
        </select></div>
    </div>

    <p class="sr-only" id="results-count" aria-live="polite"></p>
    <ul class="list" id="materials"></ul>`;

  const listEl = root.querySelector('#materials');

  function renderList() {
    let items = FA.model.materials();
    if (view.category !== 'all') items = items.filter((m) => m.category === view.category);
    if (view.subject !== 'all') items = items.filter((m) => m.subject === view.subject);
    const sorters = {
      rating: (a, b) => b.avg - a.avg || b.count - a.count,
      reviews: (a, b) => b.count - a.count,
      recent: (a, b) => (a.days || 0) - (b.days || 0)
    };
    items.sort(sorters[view.sort]);

    root.querySelector('#results-count').textContent = items.length + ' materiali trovati';

    if (!items.length) {
      listEl.innerHTML = '<li>' + emptyState('🔍', 'Nessun materiale con questi filtri. Prova un\'altra materia, oppure <strong>carica tu il primo!</strong>') + '</li>';
      return;
    }
    listEl.innerHTML = items.map((m) => {
      const c = catOf(m.category);
      return `<li class="item">
        <span class="item-icon" aria-hidden="true">${c.icon}</span>
        <div class="item-body">
          <p class="item-title">${esc(m.title)}</p>
          <div class="item-meta"><span>${esc(m.subject)}</span><span>di ${esc(m.author)}</span><span class="badge">${esc(c.label)}</span>${m.mine ? '<span class="badge badge-yellow">Tuo</span>' : ''}${m.file ? `<span class="badge badge-teal">${m.file.source === 'drive' ? '🟢 Google Drive' : '📎 ' + esc(m.file.name.split('.').pop().toUpperCase())}</span>` : ''}</div>
          <div class="row" style="gap:6px;margin-bottom:8px">
            ${stars(m.avg, m.count)}
            <span class="small bold">${m.count ? m.avg.toFixed(1).replace('.', ',') : '—'}</span>
            <span class="small muted">(${m.count} recensioni verificate)</span>
          </div>
          <div class="item-actions">
            <button type="button" class="btn btn-sm btn-ghost" data-open="${m.id}">Apri</button>
            ${m.mine ? '' : `<button type="button" class="btn btn-sm" data-rate="${m.id}">${m.myRating ? '★ Hai votato ' + m.myRating : '☆ Valuta'}</button>`}
          </div>
        </div>
      </li>`;
    }).join('');
  }

  // Filtri
  root.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    view.category = b.dataset.cat;
    root.querySelectorAll('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderList();
  }));
  root.querySelector('#f-subject').addEventListener('change', (e) => { view.subject = e.target.value; renderList(); });
  root.querySelector('#f-sort').addEventListener('change', (e) => { view.sort = e.target.value; renderList(); });

  // Azioni sulle card
  listEl.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    const rate = e.target.closest('[data-rate]');
    if (open) FA.router.go('materiale', encodeURIComponent(open.dataset.open));
    if (rate) openRating(rate.dataset.rate);
  });

  function openRating(id) {
    const m = FA.model.materials().find((x) => x.id === id);
    let value = m.myRating || 0;
    const close = FA.ui.modal({
      title: 'Valuta “' + m.title + '”',
      body: `<p class="muted small">La tua valutazione entra nella media verificata dagli utenti.</p>
        <div class="rating-input" role="group" aria-label="Scegli da 1 a 5 stelle">
          ${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} stell${n === 1 ? 'a' : 'e'}" aria-pressed="${n === value}" class="${n <= value ? 'on' : ''}">★</button>`).join('')}
        </div><p class="error" id="rate-err" role="alert"></p>`,
      actions: [
        { label: 'Annulla' },
        { label: 'Invia valutazione', primary: true, onClick: () => {
          if (!value) { document.getElementById('rate-err').textContent = 'Scegli almeno una stella.'; return false; }
          FA.store.update((s) => { s.ratings[id] = value; });
          FA.ui.toast('Grazie per la valutazione! ⭐', 'success');
          FA.ui.awardOnce('rate:' + id, 5, { silent: true });
          FA.ui.unlockBadge('reviewer');
          renderList();
        } }
      ]
    });
    const group = document.querySelector('.rating-input');
    group.addEventListener('click', (e) => {
      const b = e.target.closest('[data-star]');
      if (!b) return;
      value = Number(b.dataset.star);
      group.querySelectorAll('[data-star]').forEach((x) => {
        x.classList.toggle('on', Number(x.dataset.star) <= value);
        x.setAttribute('aria-pressed', String(Number(x.dataset.star) === value));
      });
    });
    return close;
  }

  /* ---------- Caricamento: dal dispositivo o da Google Drive ---------- */
  root.querySelector('#upload-btn').addEventListener('click', () => {
    let source = 'device';
    let picked = null; // file scelto con il selettore di Google
    const pickerOn = FA.drive.pickerReady();
    const closeModal = FA.ui.modal({
      title: 'Carica materiale',
      body: `<form id="upload-form" novalidate>
        <div class="field"><label for="u-title">Titolo</label><input class="input" id="u-title" maxlength="80" placeholder="Es. Riassunto capitolo 3"></div>
        <div class="field"><label for="u-cat">Categoria</label><select class="select" id="u-cat">
          ${D.MATERIAL_CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></div>
        <div class="field"><label for="u-subject">Materia</label><select class="select" id="u-subject">
          ${FA.model.allSubjects().map((s) => `<option>${esc(s)}</option>`).join('')}</select></div>
        <div class="field"><label for="u-desc">Descrizione (facoltativa)</label><textarea class="textarea" id="u-desc" maxlength="300"></textarea></div>
        <fieldset><legend>Da dove prendi il file?</legend>
          <div class="chips" role="radiogroup">
            <label class="chip chip-check"><input type="radio" name="u-src" value="device" checked>📱 Dal dispositivo</label>
            <label class="chip chip-check"><input type="radio" name="u-src" value="drive">🟢 Da Google Drive</label>
          </div></fieldset>
        <div class="field" id="u-device"><label for="u-file">File</label><input class="input" id="u-file" type="file" aria-describedby="u-file-hint">
          <p class="hint" id="u-file-hint">Fino a ${FA.files.MAX_MB} MB. Nel prototipo il file resta salvato solo in questo browser.</p></div>
        <div id="u-drive" hidden>
          ${pickerOn ? '<button type="button" class="btn btn-sm" id="u-pick">🟢 Scegli da Google Drive</button><p class="small muted" style="margin:8px 0">oppure incolla il link:</p>' : ''}
          <div class="field"><label for="u-link">Link di condivisione di Google Drive</label>
            <input class="input" id="u-link" type="url" inputmode="url" placeholder="https://drive.google.com/file/d/…" aria-describedby="u-link-hint"></div>
          <p class="hint" id="u-link-hint">Su Drive: <strong>Condividi → Chiunque abbia il link</strong>, poi “Copia link”.
            Vanno bene file (PDF, Word, immagini…), Documenti, Fogli e Presentazioni Google e cartelle.</p>
          <p class="small" id="u-link-ok" aria-live="polite"></p>
        </div>
        <p class="error" id="u-err" role="alert"></p>
      </form>`,
      actions: [
        { label: 'Annulla' },
        { label: 'Pubblica', primary: true, onClick: () => { publish(); return false; } }
      ]
    });

    const $ = (id) => document.getElementById(id);
    const err = (msg, focusId) => { $('u-err').textContent = msg; if (focusId) $(focusId).focus(); };
    document.querySelectorAll('input[name="u-src"]').forEach((r) => r.addEventListener('change', () => {
      source = r.value;
      $('u-device').hidden = source !== 'device';
      $('u-drive').hidden = source !== 'drive';
      $('u-err').textContent = '';
    }));
    $('u-link').addEventListener('input', () => {
      const ref = FA.drive.parse($('u-link').value);
      picked = null;
      $('u-link-ok').textContent = ref ? `✅ Link riconosciuto: ${FA.drive.KINDS[ref.kind].label}` : '';
    });
    if (pickerOn) $('u-pick').addEventListener('click', async () => {
      try {
        const doc = await FA.drive.pick();
        if (!doc) return;
        picked = doc;
        $('u-link').value = '';
        $('u-link-ok').textContent = `✅ Scelto: ${doc.name}`;
        if (!$('u-title').value.trim()) $('u-title').value = doc.name.replace(/\.[a-z0-9]{2,5}$/i, '').slice(0, 80);
      } catch (e) { err('Non è stato possibile aprire Google Drive. Riprova o incolla il link.'); }
    });

    let busy = false;
    async function publish() {
      if (busy) return;
      const title = $('u-title').value.trim();
      if (title.length < 3) return err('Dai un titolo di almeno 3 caratteri al materiale.', 'u-title');
      const id = 'u' + Date.now();
      let file = null;
      if (source === 'device') {
        const f = $('u-file').files[0];
        if (!f) return err('Scegli il file da caricare.', 'u-file');
        if (f.size > FA.files.MAX_MB * 1024 * 1024) return err(`Il file supera i ${FA.files.MAX_MB} MB.`, 'u-file');
        busy = true;
        try { await FA.files.put(id, f); } catch (e) { busy = false; return err('Spazio del browser esaurito: prova con un file più piccolo.'); }
        file = { source: 'device', name: f.name, type: f.type, size: f.size };
      } else {
        const ref = picked || FA.drive.parse($('u-link').value);
        if (!ref) return err('Incolla un link di Google Drive valido (o scegli il file da Drive).', 'u-link');
        file = { source: 'drive', id: ref.id, kind: ref.kind, name: picked ? picked.name : '' };
      }
      const item = {
        id, title, file,
        category: $('u-cat').value,
        subject: $('u-subject').value,
        description: $('u-desc').value.trim(),
        author: FA.model.displayName(),
        avg: 0, count: 0, days: 0, mine: true
      };
      const promoted = FA.store.state.profile.role === 'studente';
      FA.store.update((s) => {
        s.uploads.push(item);
        if (promoted) s.profile.role = 'studente_plus';
      });
      closeModal();
      FA.ui.award(20, { reason: 'materiale condiviso' });
      FA.ui.unlockBadge('uploader');
      if (promoted) FA.ui.toast('Ora sei ⭐ Studente+!', 'badge');
      view.category = 'all';
      view.sort = 'recent';
      root.querySelector('#f-sort').value = 'recent';
      root.querySelectorAll('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === 'all')));
      renderList();
    }
  });

  renderList();
};
