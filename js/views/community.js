/* Community: chat, bacheca anonima con scadenze simulate, social. */
window.FA.views = window.FA.views || {};

FA.views.community = function (root, params) {
  'use strict';
  const { esc, relTime, emptyState } = FA.ui;
  const D = FA.data;
  const HOUR = 3600 * 1000;
  const TABS = ['chat', 'bacheca', 'social'];
  let tab = TABS.includes(params[0]) ? params[0] : 'chat';
  let openThread = null;

  root.innerHTML = `
    ${FA.ui.pageHeader('Community', 'Chat con i compagni, bacheca anonima e sfide con gli amici.')}
    ${FA.ui.tabsHtml('Sezioni community', [
      { id: 'chat', label: '💬 Chat' }, { id: 'bacheca', label: '📌 Bacheca' }, { id: 'social', label: '📸 Social' }], tab)}
    <div id="panel" role="tabpanel"></div>`;

  const panel = root.querySelector('#panel');
  FA.ui.bindTabs(root.querySelector('.tabs'), (t) => { tab = t; openThread = null; renderPanel(); });

  function renderPanel() {
    if (tab === 'chat') { if (openThread) renderThread(); else renderThreads(); }
    else if (tab === 'bacheca') renderBoard();
    else renderSocial();
  }

  /* =================== CHAT =================== */
  const TYPE_LABEL = { private: 'Chat private', group: 'Chat di gruppo', event: 'Chat degli eventi' };

  function messagesOf(thread) {
    const now = Date.now();
    const seed = thread.messages.map((m) => ({ from: m.from, text: m.text, at: now - m.min * 60000 }));
    return seed.concat(FA.store.state.chats[thread.id] || []);
  }

  function renderThreads() {
    panel.innerHTML = Object.keys(TYPE_LABEL).map((type) => {
      const threads = D.CHAT_THREADS.filter((t) => t.type === type);
      return `<section class="section" style="margin-top:0;margin-bottom:20px" aria-labelledby="ct-${type}">
        <h2 id="ct-${type}">${TYPE_LABEL[type]}</h2>
        ${threads.length ? `<ul class="list thread-list">${threads.map((t) => {
          const msgs = messagesOf(t);
          const last = msgs[msgs.length - 1];
          return `<li><button type="button" class="item" data-thread="${t.id}">
            <span class="avatar avatar-sm" aria-hidden="true">${esc(t.avatar)}</span>
            <span class="item-body">
              <span class="item-title" style="display:block">${esc(t.name)}</span>
              <span class="small muted">${last ? esc((last.from === 'me' ? 'Tu: ' : last.from + ': ') + last.text) : 'Nessun messaggio'}</span>
            </span>
            <span class="xsmall muted">${last ? relTime(last.at) : ''}</span>
          </button></li>`;
        }).join('')}</ul>` : emptyState('💬', 'Nessuna chat qui, per ora.')}
      </section>`;
    }).join('');
    panel.querySelectorAll('[data-thread]').forEach((b) => b.addEventListener('click', () => {
      openThread = b.dataset.thread;
      renderThread();
    }));
  }

  function renderThread() {
    const thread = D.CHAT_THREADS.find((t) => t.id === openThread);
    const msgs = messagesOf(thread);
    panel.innerHTML = `
      <section class="card chat" aria-labelledby="thread-title">
        <div class="row" style="border-bottom:1px solid var(--c-border);padding-bottom:10px">
          <button type="button" class="icon-btn" id="back" aria-label="Torna all'elenco delle chat">←</button>
          <span class="avatar avatar-sm" aria-hidden="true">${esc(thread.avatar)}</span>
          <div><h2 id="thread-title" style="margin:0;font-size:var(--fs-lg)">${esc(thread.name)}</h2>
            <span class="xsmall muted">${TYPE_LABEL[thread.type].replace('Chat ', '').replace(/^\w/, (c) => c.toUpperCase())}</span></div>
        </div>
        <div class="chat-log" id="log" role="log" aria-live="polite" aria-label="Messaggi">
          ${msgs.length ? msgs.map((m) => `
            <div class="msg ${m.from === 'me' ? 'me' : ''}">
              <span class="who">${m.from === 'me' ? 'Tu' : esc(m.from)}</span>${esc(m.text)}
              <span class="when">${FA.ui.fmtClock(m.at)}</span>
            </div>`).join('') : emptyState('👋', 'Rompi il ghiaccio: scrivi il primo messaggio!')}
        </div>
        <form class="chat-form" id="chat-form">
          <label for="chat-input" class="sr-only">Scrivi un messaggio</label>
          <input class="input" id="chat-input" maxlength="500" placeholder="Scrivi un messaggio…" autocomplete="off">
          <button class="btn btn-primary" type="submit" aria-label="Invia messaggio">➤</button>
        </form>
      </section>`;
    const log = panel.querySelector('#log');
    log.scrollTop = log.scrollHeight;
    panel.querySelector('#back').addEventListener('click', () => { openThread = null; renderThreads(); });
    panel.querySelector('#chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = panel.querySelector('#chat-input');
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      FA.store.update((s) => {
        s.chats[thread.id] = (s.chats[thread.id] || []).concat({ from: 'me', text, at: Date.now() });
      });
      renderThread();
      panel.querySelector('#chat-input').focus();
    });
  }

  /* =================== BACHECA ANONIMA ===================
     Le scadenze si calcolano dai timestamp al momento del render. */

  /** Finestra lun 00:00 → ven 23:59 della settimana del timestamp. */
  function weekWindow(ts) {
    const d = new Date(ts);
    const dow = (d.getDay() + 6) % 7; // 0 = lunedì
    const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow);
    const saturday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 5);
    return { start: monday.getTime(), end: saturday.getTime() - 1, weekday: dow < 5 };
  }

  function classify(post, now) {
    if (post.type === 'permanent') {
      const w = weekWindow(post.createdAt);
      return w.weekday && now <= w.end ? 'visible' : 'archived';
    }
    if (post.type === 'temporary') return now - post.createdAt < 24 * HOUR ? 'visible' : 'expired';
    return 'visible'; // istantaneo: resta finché non viene visto
  }

  const POST_META = {
    permanent: { label: 'Permanente', channel: 'Spotted UNISA', icon: '📌', css: '' },
    temporary: { label: 'Temporaneo 24 h', channel: 'LA MESSAGERIA', icon: '⏳', css: 'post-temporary' },
    instant: { label: 'Istantaneo', channel: 'LA MESSAGERIA', icon: '👁️', css: 'post-instant' }
  };

  function renderBoard() {
    const now = Date.now();
    // Elimina dallo stato i post temporanei scaduti
    const expired = FA.store.state.posts.filter((p) => classify(p, now) === 'expired');
    if (expired.length) FA.store.update((s) => { s.posts = s.posts.filter((p) => classify(p, now) !== 'expired'); });

    const posts = FA.store.state.posts.slice().sort((a, b) => b.createdAt - a.createdAt);
    const visible = posts.filter((p) => classify(p, now) === 'visible');
    const archived = posts.filter((p) => classify(p, now) === 'archived');
    const isWeekend = !weekWindow(now).weekday;

    panel.innerHTML = `
      <form class="card" id="post-form" novalidate aria-labelledby="pf-title">
        <h2 id="pf-title" style="font-size:var(--fs-lg)">Scrivi in anonimo</h2>
        <div class="field"><label for="post-text" class="sr-only">Testo del post</label>
          <textarea class="textarea" id="post-text" maxlength="280" placeholder="Cosa vuoi dire al campus? Resta gentile 💜" aria-describedby="post-count"></textarea>
          <p class="hint" id="post-count">0/280</p></div>
        <fieldset><legend>Tipo di post</legend>
          <label class="check"><input type="radio" name="ptype" value="permanent" checked><span>📌 Permanente · Spotted UNISA<span class="small muted" style="display:block;font-weight:600">Visibile da lunedì a venerdì di questa settimana, poi in archivio</span></span></label>
          <label class="check"><input type="radio" name="ptype" value="temporary"><span>⏳ Temporaneo · LA MESSAGERIA<span class="small muted" style="display:block;font-weight:600">Sparisce dopo 24 ore</span></span></label>
          <label class="check"><input type="radio" name="ptype" value="instant"><span>👁️ Istantaneo · LA MESSAGERIA<span class="small muted" style="display:block;font-weight:600">Si cancella alla prima visualizzazione</span></span></label>
        </fieldset>
        ${isWeekend ? '<p class="notice" role="note"><span aria-hidden="true">ℹ️</span><span>È weekend: un post permanente pubblicato adesso finisce subito in archivio.</span></p>' : ''}
        <p class="error" id="post-err" role="alert"></p>
        <button class="btn btn-primary" type="submit">Pubblica in anonimo</button>
      </form>

      <section class="section" aria-labelledby="board-title">
        <h2 id="board-title">Bacheca</h2>
        ${visible.length ? `<ul class="list">${visible.map(postHtml).join('')}</ul>`
          : emptyState('📭', 'La bacheca è vuota. Scrivi tu il primo post!')}
      </section>

      <details class="archive section">
        <summary>🗄️ Archivio post permanenti (${archived.length})</summary>
        ${archived.length ? `<ul class="list" style="margin-top:10px">${archived.map(postHtml).join('')}</ul>`
          : '<p class="muted">Nessun post archiviato.</p>'}
      </details>`;

    const ta = panel.querySelector('#post-text');
    ta.addEventListener('input', () => { panel.querySelector('#post-count').textContent = ta.value.length + '/280'; });
    panel.querySelector('#post-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = ta.value.trim();
      const type = panel.querySelector('input[name="ptype"]:checked').value;
      if (text.length < 3) {
        panel.querySelector('#post-err').textContent = 'Scrivi almeno qualche parola prima di pubblicare.';
        ta.focus();
        return;
      }
      FA.store.update((s) => s.posts.push({ id: 'up' + Date.now(), type, text, createdAt: Date.now(), mine: true }));
      FA.ui.toast('Post pubblicato in anonimo 🤫', 'success');
      FA.ui.awardOnce('first_post', 5, { silent: true });
      FA.ui.unlockBadge('voice');
      renderBoard();
    });

    panel.querySelectorAll('[data-reveal]').forEach((b) => b.addEventListener('click', () => revealInstant(b.dataset.reveal)));
  }

  function postHtml(p) {
    const m = POST_META[p.type];
    const now = Date.now();
    let extra = '';
    if (p.type === 'temporary') {
      const left = Math.max(0, 24 * HOUR - (now - p.createdAt));
      const h = Math.floor(left / HOUR), min = Math.floor((left % HOUR) / 60000);
      extra = `<span class="badge badge-orange">Scade tra ${h ? h + ' h ' : ''}${min} min</span>`;
    }
    if (p.type === 'permanent') {
      extra = classify(p, now) === 'archived'
        ? '<span class="badge">Archiviato</span>'
        : '<span class="badge badge-teal">Visibile fino a venerdì</span>';
    }
    const body = p.type === 'instant'
      ? `<p class="post-text muted">🔒 Contenuto nascosto: si autodistrugge dopo la prima lettura.</p>
         <button type="button" class="btn btn-sm" data-reveal="${p.id}">👁️ Visualizza (una volta sola)</button>`
      : `<p class="post-text">${esc(p.text)}</p>`;
    return `<li class="item post ${m.css}">
      <div class="item-body">
        <div class="item-meta"><span>${m.icon} ${m.label}</span><span>${m.channel}</span><span>${relTime(p.createdAt)}</span>${p.mine ? '<span class="badge badge-yellow">Tuo</span>' : ''}</div>
        ${body}
        ${extra}
      </div>
    </li>`;
  }

  function revealInstant(id) {
    const post = FA.store.state.posts.find((p) => p.id === id);
    if (!post) return;
    // Cancellato subito: anche ricaricando la pagina non si potrà rivedere
    FA.store.update((s) => { s.posts = s.posts.filter((p) => p.id !== id); });
    FA.ui.modal({
      title: '👁️ Post istantaneo',
      body: `<p class="post-text" style="font-size:var(--fs-lg)">${esc(post.text)}</p>
             <p class="notice notice-info"><span aria-hidden="true">💨</span><span>Questo post è già stato cancellato: quando chiudi, sparisce per sempre.</span></p>`,
      actions: [{ label: 'Chiudi', primary: true }],
      onClose: renderBoard
    });
  }

  /* =================== SOCIAL =================== */
  function renderSocial() {
    panel.innerHTML = `
      <section aria-labelledby="play-title">
        <h2 id="play-title">Sfide e giochi</h2>
        <p class="muted">Sfida i tuoi amici o partecipa a un torneo per materia. Ogni sfida vale punti, livelli e distintivi.</p>
        <div class="grid grid-2">
          <a class="card card-hover mode-card mode-trivia" href="#/sfide/trivia" style="text-decoration:none"><span class="mode-icon" aria-hidden="true">🧠</span><strong>Trivia</strong><p class="muted small mt-0">Domande su materie casuali del corso.</p></a>
          <a class="card card-hover mode-card mode-tf" href="#/sfide/truefalse" style="text-decoration:none"><span class="mode-icon" aria-hidden="true">✅</span><strong>Vero/Falso</strong><p class="muted small mt-0">Scegli tra le due risposte.</p></a>
          <a class="card card-hover mode-card mode-multi" href="#/sfide/multiple" style="text-decoration:none"><span class="mode-icon" aria-hidden="true">🔢</span><strong>Risposta multipla</strong><p class="muted small mt-0">Da 3 a 5 opzioni.</p></a>
          <a class="card card-hover mode-card mode-flash" href="#/sfide/flashcards" style="text-decoration:none"><span class="mode-icon" aria-hidden="true">⚡</span><strong>Flashcards</strong><p class="muted small mt-0">Abbina termini e definizioni.</p></a>
        </div>
      </section>
      <section class="section card" aria-labelledby="feed-title">
        <div class="card-title"><h2 id="feed-title">Attività degli amici</h2><a href="#/sfide">Classifica →</a></div>
        <ul class="list">${D.FRIEND_ACTIVITY.map((a) => `
          <li class="row"><span class="avatar avatar-sm" aria-hidden="true">${esc(a.who.split(' ').map((x) => x[0]).join(''))}</span>
            <span><strong>${esc(a.who)}</strong> ${esc(a.what)} <span class="xsmall muted">· ${relTime(Date.now() - a.h * HOUR)}</span></span></li>`).join('')}
        </ul>
      </section>`;
  }

  renderPanel();
};
