/* Piani e prezzi: prezzi non ancora definiti (segnaposto €X). */
window.FA.views = window.FA.views || {};

FA.views.piani = function (root) {
  'use strict';
  const { esc } = FA.ui;
  const D = FA.data;
  const X = D.PRICE_PLACEHOLDER;

  function render() {
    const s = FA.store.state;
    const discounts = FA.model.activeDiscounts();

    root.innerHTML = `
      ${FA.ui.pageHeader('Piani e prezzi', 'Scegli il piano che fa per te. Puoi cambiarlo quando vuoi.', '<a class="btn btn-ghost btn-sm" href="#/profilo">← Profilo</a>')}

      <p class="notice" role="note"><span aria-hidden="true">⚠️</span>
        <span>Prezzi ancora da definire: “${X}” è un segnaposto. Anche le percentuali degli sconti per studenti sono da stabilire.</span></p>

      <section class="card section" aria-labelledby="disc-title">
        <h2 id="disc-title">Il tuo sconto</h2>
        ${discounts.length
          ? `<p><span class="badge badge-success">🏷️ Sconto applicabile</span></p>
             <div class="chips">${discounts.map((d) => `<span class="badge badge-teal">✔ ${esc(d.short)}</span>`).join('')}</div>
             <p class="muted small" style="margin-top:10px">Lo sconto si somma alla riduzione del piano scelto (importo: ${X}).</p>`
          : `<p class="muted">Nessuno sconto applicabile al momento. Se sei in corso, hai un ISEE sotto €35.000 o hai già più di 3/7 dei CFU previsti, spuntalo nel <a href="#/profilo">profilo</a>.</p>`}
      </section>

      <div class="grid grid-2 section">
        ${D.PLANS.map((plan) => {
          const selected = s.plan === plan.id;
          return `<article class="card plan ${selected ? 'is-selected' : ''}" aria-labelledby="plan-${plan.id}">
            ${plan.discount ? `<span class="badge badge-solid plan-ribbon">-${plan.discount}%</span>` : ''}
            <h3 id="plan-${plan.id}" style="margin:0">${esc(plan.name)}</h3>
            <p class="price">${plan.id === 'free' ? '€0' : X}<small>${plan.period}</small></p>
            ${plan.id !== 'free' ? '<span class="badge badge-yellow" style="align-self:flex-start;margin-bottom:10px">Prezzo da definire</span>' : ''}
            ${plan.id !== 'free' && discounts.length ? '<span class="badge badge-success" style="align-self:flex-start;margin-bottom:10px">+ sconto studenti</span>' : ''}
            <ul>${plan.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
            <button type="button" class="btn ${selected ? 'btn-success' : 'btn-primary'}" data-plan="${plan.id}" ${selected ? 'aria-pressed="true"' : 'aria-pressed="false"'}>
              ${selected ? '✓ Piano attuale' : 'Scegli ' + esc(plan.name)}</button>
          </article>`;
        }).join('')}
      </div>`;

    root.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', () => {
      FA.store.update((st) => { st.plan = b.dataset.plan; });
      FA.ui.toast('Piano selezionato. Demo: nessun pagamento reale.', 'success');
      render();
      const again = root.querySelector('[data-plan="' + b.dataset.plan + '"]');
      if (again) again.focus();
    }));
  }

  render();
};
