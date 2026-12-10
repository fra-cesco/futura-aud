/* =========================================================
   Futura AUD — helper di interfaccia condivisi.
   ========================================================= */
(function (FA) {
  'use strict';

  const D = FA.data;
  const ui = (FA.ui = {});

  /** Escape HTML per tutto il testo dinamico. */
  ui.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  ui.reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  ui.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ---------- Date ---------- */
  ui.fmtDate = (iso) => new Date(iso + 'T00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
  ui.fmtClock = (ts) => new Date(ts).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  ui.relTime = (ts) => {
    const diff = Math.max(0, Date.now() - ts);
    const m = Math.round(diff / 60000);
    if (m < 1) return 'adesso';
    if (m < 60) return m + ' min fa';
    const h = Math.round(m / 60);
    if (h < 24) return h + ' h fa';
    const d = Math.round(h / 24);
    return d === 1 ? 'ieri' : d + ' giorni fa';
  };

  /* ---------- Stelle ---------- */
  ui.stars = (avg, count) => {
    const full = Math.round(avg);
    let s = '';
    for (let i = 1; i <= 5; i++) s += i <= full ? '★' : '<span class="off">★</span>';
    const label = count
      ? 'Valutazione ' + avg.toFixed(1).replace('.', ',') + ' su 5, ' + count + ' recensioni verificate'
      : 'Ancora nessuna valutazione';
    return '<span class="stars" role="img" aria-label="' + label + '">' + s + '</span>';
  };

  /* ---------- Toast ---------- */
  ui.toast = (msg, type) => {
    const root = document.getElementById('toasts');
    if (!root) return;
    const t = document.createElement('div');
    t.className = 'toast' + (type ? ' toast-' + type : '');
    t.textContent = msg;
    root.appendChild(t);
    setTimeout(() => {
      t.classList.add('toast-out');
      setTimeout(() => t.remove(), 320);
    }, 2800);
  };

  /* ---------- Modale accessibile ---------- */
  ui.modal = ({ title, body, actions, onClose }) => {
    const root = document.getElementById('modal-root');
    const previous = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<h2 id="modal-title">' + ui.esc(title) + '</h2>' +
      '<div class="modal-body">' + body + '</div>' +
      '<div class="modal-actions"></div></div>';
    const bar = wrap.querySelector('.modal-actions');
    (actions || [{ label: 'Chiudi', primary: true }]).forEach((a) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ' + (a.primary ? 'btn-primary' : a.danger ? 'btn-danger' : 'btn-ghost');
      b.textContent = a.label;
      b.addEventListener('click', () => {
        if (a.onClick && a.onClick() === false) return;
        close();
      });
      bar.appendChild(b);
    });

    function onKey(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      const f = wrap.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function close() {
      document.removeEventListener('keydown', onKey);
      wrap.remove();
      if (onClose) onClose();
      if (previous && document.contains(previous)) previous.focus();
    }
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    root.appendChild(wrap);
    const focusTarget = wrap.querySelector('.modal-actions .btn-primary, .modal-actions button');
    if (focusTarget) focusTarget.focus();
    return close;
  };

  ui.confirm = (title, message, confirmLabel, onYes) => ui.modal({
    title,
    body: '<p>' + ui.esc(message) + '</p>',
    actions: [
      { label: 'Annulla' },
      { label: confirmLabel, danger: true, onClick: onYes }
    ]
  });

  /* ---------- Tab accessibili (click + frecce) ---------- */
  ui.bindTabs = (tablist, onChange) => {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      onChange(tab.dataset.tab);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t, false));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        select(next, true);
      });
    });
  };

  ui.tabsHtml = (id, items, active) =>
    '<div class="tabs" role="tablist" aria-label="' + ui.esc(id) + '">' +
    items.map((it) =>
      '<button type="button" role="tab" class="tab" data-tab="' + it.id + '" aria-selected="' + (it.id === active) + '"' +
      ' tabindex="' + (it.id === active ? 0 : -1) + '">' + it.label + '</button>').join('') +
    '</div>';

  /* ---------- Coriandoli ---------- */
  ui.confetti = () => {
    if (ui.reducedMotion()) return;
    const colors = ['#6b3fd4', '#ff8a3d', '#ffd43b', '#20c9ae', '#c2185b'];
    const box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 90; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = 1.6 + Math.random() * 1.6 + 's';
      p.style.animationDelay = Math.random() * 0.4 + 's';
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3800);
  };

  /* ---------- Punti, livelli, distintivi ---------- */
  ui.levelInfo = (points) => {
    const per = D.POINTS_PER_LEVEL;
    return { level: Math.floor(points / per) + 1, progress: points % per, toNext: per - (points % per), per };
  };

  ui.hasBadge = (id) => FA.store.state.badges.some((b) => b.id === id);

  ui.unlockBadge = (id) => {
    if (ui.hasBadge(id)) return false;
    const def = D.BADGES.find((b) => b.id === id);
    if (!def) return false;
    FA.store.update((s) => s.badges.push({ id, at: Date.now() }));
    ui.toast('Nuovo distintivo: ' + def.icon + ' ' + def.name, 'badge');
    return true;
  };

  /** Aggiunge punti, gestisce il passaggio di livello e i distintivi legati ai punti. */
  ui.award = (n, opts) => {
    const o = opts || {};
    const s = FA.store.state;
    const before = ui.levelInfo(s.points).level;
    FA.store.update((st) => { st.points += n; });
    const after = ui.levelInfo(s.points).level;
    if (!o.silent) ui.toast('+' + n + ' punti' + (o.reason ? ' · ' + o.reason : ''), 'success');
    if (after > before) ui.toast('Livello ' + after + ' sbloccato! 🎉', 'badge');
    if (s.points >= 100) ui.unlockBadge('points_100');
    if (after >= 3) ui.unlockBadge('level_3');
  };

  /** Assegna punti una sola volta per chiave (es. "event:e1"). */
  ui.awardOnce = (key, n, opts) => {
    const s = FA.store.state;
    if (s.awarded.includes(key)) return false;
    FA.store.update((st) => st.awarded.push(key));
    ui.award(n, opts);
    return true;
  };

  ui.emptyState = (icon, text) =>
    '<div class="empty"><span class="empty-icon" aria-hidden="true">' + icon + '</span>' + text + '</div>';

  ui.pageHeader = (title, subtitle, extra) =>
    '<header class="page-header"><h1 tabindex="-1">' + title + '</h1>' + (extra || '') +
    (subtitle ? '<p class="subtitle">' + subtitle + '</p>' : '') + '</header>';
})(window.FA);
