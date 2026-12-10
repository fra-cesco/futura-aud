/* Home: punti, livello, distintivi recenti, gruppi ed eventi consigliati. */
window.FA.views = window.FA.views || {};

FA.views.home = function (root) {
  'use strict';
  const { esc, fmtDate, levelInfo, emptyState } = FA.ui;
  const D = FA.data;
  const s = FA.store.state;
  const p = s.profile;
  const lv = levelInfo(s.points);

  // Gruppi: quelli a cui partecipo + quelli delle mie materie preferite
  const groups = FA.model.groups()
    .filter((g) => g.joined || p.subjects.includes(g.subject))
    .slice(0, 3);

  // Eventi: punteggio per materie preferite (x2) e interessi
  const events = FA.model.events()
    .map((e) => ({ e, score: e.tags.reduce((n, t) => n + (p.subjects.includes(t) ? 2 : p.interests.includes(t) ? 1 : 0), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.e.date.localeCompare(b.e.date))
    .slice(0, 3)
    .map((x) => x.e);

  const recentBadges = s.badges.slice(-3).reverse()
    .map((b) => D.BADGES.find((d) => d.id === b.id)).filter(Boolean);

  const hour = new Date().getHours();
  const hello = hour < 13 ? 'Buongiorno' : hour < 18 ? 'Buon pomeriggio' : 'Buonasera';

  root.innerHTML = `
    ${FA.ui.pageHeader(`${hello}, ${esc(p.firstName || 'studente')}! <span aria-hidden="true">🐜</span>`, `${esc(FA.model.path().course.name)} · ${FA.model.path().year}° anno — ecco cosa succede oggi nel tuo campus.`)}

    <section class="card card-purple" aria-labelledby="pts-title">
      <div class="row row-between">
        <h2 id="pts-title" class="mt-0" style="margin:0">Livello ${lv.level}</h2>
        <a class="btn btn-sm" href="#/sfide">Gioca e guadagna punti</a>
      </div>
      <p class="muted small" style="margin:8px 0">Ancora ${lv.toNext} punti per il livello ${lv.level + 1}</p>
      <div class="progress" role="progressbar" aria-label="Avanzamento livello" aria-valuemin="0" aria-valuemax="${lv.per}" aria-valuenow="${lv.progress}">
        <span style="width:${(lv.progress / lv.per) * 100}%"></span>
      </div>
      <div class="stat-row" style="margin-top:14px">
        <div class="stat"><strong>${s.points}</strong><span class="small">punti</span></div>
        <div class="stat"><strong>${s.badges.length}</strong><span class="small">distintivi</span></div>
        <div class="stat"><strong>${s.joinedGroups.length}</strong><span class="small">gruppi</span></div>
      </div>
    </section>

    <section class="section" aria-labelledby="badges-title">
      <div class="card-title"><h2 id="badges-title">Distintivi recenti</h2><a href="#/profilo">Vedi tutti</a></div>
      ${recentBadges.length
        ? `<div class="badge-grid">${recentBadges.map((b) => `
            <div class="badge-tile"><span class="b-icon" aria-hidden="true">${b.icon}</span><span class="b-name">${esc(b.name)}</span></div>`).join('')}</div>`
        : emptyState('🏅', 'Nessun distintivo per ora. Prova una <a href="#/sfide">sfida</a> e sblocca il primo!')}
    </section>

    <section class="section" aria-labelledby="groups-title">
      <div class="card-title"><h2 id="groups-title">Prossimi gruppi studio</h2><a href="#/gruppi">Tutti i gruppi</a></div>
      ${groups.length ? `<ul class="list">${groups.map((g) => `
        <li class="item">
          <span class="item-icon" aria-hidden="true">👥</span>
          <div class="item-body">
            <p class="item-title">${esc(g.subject)}</p>
            <div class="item-meta"><span>📅 ${fmtDate(g.date)} · ${esc(g.time)}</span><span>📍 ${esc(FA.model.room(g.roomId).name)}</span><span>${g.members}/${g.max} partecipanti</span></div>
            ${g.joined ? '<span class="badge badge-success">Partecipi</span>' : '<span class="badge badge-teal">Consigliato per te</span>'}
          </div>
        </li>`).join('')}</ul>`
        : emptyState('📚', 'Nessun gruppo per le tue materie preferite. <a href="#/gruppi">Creane uno!</a>')}
    </section>

    <section class="section" aria-labelledby="events-title">
      <div class="card-title"><h2 id="events-title">Eventi consigliati</h2><a href="#/eventi">Tutti gli eventi</a></div>
      ${events.length ? `<ul class="list">${events.map((e) => `
        <li class="item">
          <span class="item-icon" aria-hidden="true" style="background:var(--c-orange-soft)">📍</span>
          <div class="item-body">
            <p class="item-title">${esc(e.title)}</p>
            <div class="item-meta"><span>📅 ${fmtDate(e.date)} · ${esc(e.time)}</span><span>${esc(e.place)}</span></div>
            <span class="badge badge-orange">${esc(e.category)}</span>
            ${e.going ? '<span class="badge badge-success">Partecipi</span>' : ''}
          </div>
        </li>`).join('')}</ul>`
        : emptyState('🎈', 'Aggiungi materie e interessi nel <a href="#/profilo">profilo</a> per ricevere consigli sugli eventi.')}
    </section>`;
};
