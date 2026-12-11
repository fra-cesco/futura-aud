/* Visualizzatore dei file dei materiali (#/materiale/<id>): file del dispositivo e di Google Drive.
   Base per la futura modifica integrata dei file. */
window.FA = window.FA || {};

FA.fileViewer = (function () {
  'use strict';
  const TEXT_LIMIT = 1024 * 1024; // oltre 1 MB il testo non viene mostrato per intero

  function render(root, id) {
    const { esc } = FA.ui;
    const m = FA.model.materials().find((x) => x.id === id);
    const back = '<a class="btn btn-sm btn-ghost" href="#/materiale">← Materiale</a>';
    if (!m) {
      root.innerHTML = `${FA.ui.pageHeader('Materiale non trovato', '', back)}
        ${FA.ui.emptyState('🔍', 'Questo materiale non esiste più o è stato caricato su un altro dispositivo.')}`;
      return null;
    }
    const cat = FA.data.MATERIAL_CATEGORIES.find((c) => c.id === m.category);
    const f = m.file;
    let objectUrl = null;

    const actions = [];
    if (f && f.source === 'drive') {
      actions.push(`<a class="btn btn-sm btn-primary" href="${FA.drive.openUrl(f)}" target="_blank" rel="noopener">Apri in Google Drive ↗</a>`);
    }
    if (f && f.source === 'device') {
      actions.push('<a class="btn btn-sm btn-primary" id="fv-download" href="#" download>⬇️ Scarica</a>',
        '<a class="btn btn-sm btn-ghost" id="fv-newtab" href="#" target="_blank" rel="noopener">Apri in una nuova scheda ↗</a>');
    }

    const fileInfo = !f ? '' : f.source === 'drive'
      ? `${FA.drive.KINDS[f.kind].icon} ${esc(f.name || FA.drive.KINDS[f.kind].label)} · Google Drive`
      : `📎 ${esc(f.name)} · ${FA.files.size(f.size)}`;

    root.innerHTML = `
      ${FA.ui.pageHeader(esc(m.title), `${cat ? cat.icon + ' ' + esc(cat.label) + ' · ' : ''}${esc(m.subject)} · di ${esc(m.author)}`, back)}
      ${m.description ? `<p>${esc(m.description)}</p>` : ''}
      <section class="card file-card" aria-label="File">
        <div class="row row-between file-bar">
          <span class="small">${fileInfo || 'Nessun file allegato'}</span>
          <div class="row" style="gap:8px;flex-wrap:wrap">${actions.join('')}</div>
        </div>
        <div class="file-viewer" id="fv-body"><p class="muted small" style="padding:16px">Caricamento dell'anteprima…</p></div>
      </section>`;

    const body = root.querySelector('#fv-body');
    const alive = () => document.contains(body);

    if (!f) {
      body.innerHTML = `<p class="notice notice-info" style="margin:16px"><span aria-hidden="true">🐜</span>
        <span>Materiale di esempio della demo: non ha un file allegato. Carica un tuo materiale per vederlo qui.</span></p>`;
    } else if (f.source === 'drive') {
      body.innerHTML = `<iframe class="file-frame" src="${FA.drive.previewUrl(f)}" title="Anteprima di ${esc(m.title)}"
        allow="autoplay; fullscreen" referrerpolicy="no-referrer-when-downgrade"></iframe>
        <p class="hint file-note">Se compare “Accesso richiesto”, chi ha caricato il file deve condividerlo su Drive con
          <strong>Chiunque abbia il link</strong>.</p>`;
    } else {
      FA.files.get(m.id).then(async (blob) => {
        if (!alive()) return;
        if (!blob) {
          body.innerHTML = `<p class="notice" style="margin:16px"><span aria-hidden="true">📵</span>
            <span>Il file è salvato su un altro dispositivo o browser: nel prototipo i file restano dove sono stati caricati.</span></p>`;
          root.querySelectorAll('#fv-download, #fv-newtab').forEach((a) => a.remove());
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        const dl = root.querySelector('#fv-download');
        dl.href = objectUrl; dl.setAttribute('download', f.name);
        root.querySelector('#fv-newtab').href = objectUrl;
        const kind = FA.files.kindOf(f.name, f.type || blob.type);
        if (kind === 'image') body.innerHTML = `<img class="file-image" src="${objectUrl}" alt="${esc(m.title)}">`;
        else if (kind === 'pdf') body.innerHTML = `<iframe class="file-frame" src="${objectUrl}" title="Anteprima di ${esc(m.title)}"></iframe>
          <p class="hint file-note">Se il PDF non si vede (alcuni telefoni non lo mostrano dentro la pagina), usa “Apri in una nuova scheda”.</p>`;
        else if (kind === 'video') body.innerHTML = `<video class="file-image" src="${objectUrl}" controls></video>`;
        else if (kind === 'audio') body.innerHTML = `<audio src="${objectUrl}" controls style="width:100%;margin:16px 0"></audio>`;
        else if (kind === 'text') {
          const text = await blob.slice(0, TEXT_LIMIT).text();
          if (!alive()) return;
          body.innerHTML = `<pre class="file-text" tabindex="0" aria-label="Contenuto di ${esc(f.name)}">${esc(text)}</pre>
            ${blob.size > TEXT_LIMIT ? '<p class="hint file-note">File lungo: qui si vede solo il primo MB. Scaricalo per leggerlo tutto.</p>' : ''}`;
        } else {
          body.innerHTML = `<p class="notice notice-info" style="margin:16px"><span aria-hidden="true">📄</span>
            <span>${kind === 'office'
              ? 'L\'anteprima di Word, Excel e PowerPoint caricati dal dispositivo non è ancora disponibile: scaricalo, oppure caricalo da Google Drive per vederlo qui.'
              : 'Anteprima non disponibile per questo tipo di file: scaricalo per aprirlo.'}</span></p>`;
        }
      }).catch(() => {
        if (alive()) body.innerHTML = '<p class="error" style="margin:16px">Non è stato possibile leggere il file.</p>';
      });
    }

    // cleanup chiamata dal router al cambio schermata: libera la memoria del file
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }

  return { render };
})();
