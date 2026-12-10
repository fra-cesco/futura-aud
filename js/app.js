/* =========================================================
   Futura AUD — bootstrap.
   ========================================================= */
(function (FA) {
  'use strict';

  FA.store.load();

  // Skip link: il router usa l'hash, quindi spostiamo il focus a mano
  document.getElementById('skip-link').addEventListener('click', (e) => {
    e.preventDefault();
    const h1 = document.querySelector('#main h1');
    (h1 || document.getElementById('main')).focus();
  });

  // Un link verso la schermata già aperta non genera "hashchange": ridisegniamo a mano
  // (es. tornare all'elenco Sfide dalla schermata dei risultati cliccando "Sfide" nel menu)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (a && a.getAttribute('href') === location.hash) {
      e.preventDefault();
      FA.router.refresh();
    }
  });

  FA.router.start();

  if (!FA.store.isPersistent()) {
    FA.ui.toast('Salvataggio non disponibile: i dati resteranno solo per questa sessione.');
  }
})(window.FA);
