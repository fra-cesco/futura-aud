/* Accesso simulato: solo e-mail istituzionale, nessuna password. */
window.FA.views = window.FA.views || {};

FA.views.auth = function (root) {
  'use strict';
  const { esc } = FA.ui;
  const domain = FA.data.ISTITUTIONAL_DOMAIN;

  root.innerHTML = `
    <section class="auth">
      <div class="card auth-card">
        <span class="mascot" aria-hidden="true">🐜</span>
        <h1 tabindex="-1">Benvenuto su Futura AUD</h1>
        <p class="muted">Materiale, gruppi studio, eventi e sfide: tutto in un'app, fatta da studenti per studenti.</p>
        <form id="login-form" novalidate>
          <div class="field">
            <label for="email">E-mail istituzionale</label>
            <input class="input" id="email" name="email" type="email" inputmode="email" autocomplete="email"
              placeholder="nome.cognome@${esc(domain)}" required aria-describedby="email-hint email-error">
            <p class="hint" id="email-hint">L'accesso è riservato agli studenti con e-mail <strong>@${esc(domain)}</strong>. Niente password: è una demo.</p>
            <p class="error" id="email-error" role="alert"></p>
          </div>
          <button class="btn btn-primary btn-block" type="submit">Entra 🚀</button>
        </form>
      </div>
    </section>`;

  const form = root.querySelector('#login-form');
  const input = root.querySelector('#email');
  const error = root.querySelector('#email-error');

  function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : ''; }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = input.value.trim().toLowerCase();
    let msg = '';
    if (!email) msg = 'Scrivi la tua e-mail istituzionale per entrare.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg = 'Questo indirizzo sembra incompleto: controlla di averlo scritto bene.';
    else if (email.split('@')[1] !== domain) msg = `Questo indirizzo non è istituzionale. Usa la tua e-mail @${domain}.`;

    if (msg) {
      error.textContent = msg;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }

    FA.store.update((s) => {
      s.user = { email, loggedAt: Date.now() };
      if (!s.profile.firstName) {
        // Ricava nome e cognome da "nome.cognome@..."
        const parts = email.split('@')[0].split(/[._-]+/).filter(Boolean);
        s.profile.firstName = capitalize(parts[0] || 'Studente');
        s.profile.lastName = capitalize(parts[1] || '');
      }
    });
    FA.ui.toast('Ciao ' + FA.store.state.profile.firstName + '! 👋', 'success');
    FA.router.go('home');
  });

  input.addEventListener('input', () => {
    error.textContent = '';
    input.removeAttribute('aria-invalid');
  });
};
