/* =========================================================
   Futura AUD — router basato sull'hash (#/sezione/parametro).
   Funziona da file:// senza server e senza ricaricare la pagina.
   ========================================================= */
(function (FA) {
  'use strict';

  const TITLES = {
    auth: 'Accedi', home: 'Home', profilo: 'Profilo', materiale: 'Materiale didattico',
    gruppi: 'Gruppi studio', eventi: 'Eventi', community: 'Community', sfide: 'Sfide', piani: 'Piani e prezzi'
  };
  // Voce di menu evidenziata per ogni schermata
  const NAV_FOR = { piani: 'profilo' };

  let cleanup = null;

  function parse() {
    const parts = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    return { name: parts[0] || 'home', params: parts.slice(1) };
  }

  function render() {
    let { name, params } = parse();
    const loggedIn = !!FA.store.state.user;

    if (!FA.views[name]) name = 'home';
    if (!loggedIn && name !== 'auth') { go('auth'); return; }
    if (loggedIn && name === 'auth') { go('home'); return; }

    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* ignora */ } }
    cleanup = null;

    const main = document.getElementById('main');
    const nav = document.getElementById('nav');
    nav.hidden = name === 'auth';
    main.classList.toggle('is-auth', name === 'auth');

    const active = NAV_FOR[name] || name;
    nav.querySelectorAll('a[data-route]').forEach((a) => {
      if (a.dataset.route === active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    main.innerHTML = '';
    cleanup = FA.views[name](main, params) || null;
    document.title = (TITLES[name] || 'Futura AUD') + ' · Futura AUD';
    window.scrollTo(0, 0);

    // Sposta il focus sul titolo della schermata per screen reader e tastiera
    const h1 = main.querySelector('h1');
    if (h1 && FA.router.started) h1.focus({ preventScroll: true });
    FA.router.started = true;
  }

  function go(name, param) {
    const target = '#/' + name + (param ? '/' + param : '');
    if (location.hash === target) render();
    else location.hash = target;
  }

  FA.router = {
    started: false,
    start() {
      window.addEventListener('hashchange', render);
      render();
    },
    go,
    refresh: render,
    current: () => parse()
  };
})(window.FA);
