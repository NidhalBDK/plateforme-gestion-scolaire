// src/front/ces/views/admin-views/ce-admin-dashboard-view.js
// Vue tableau de bord : compteurs cliquables (computed du store) + outils d'export.
// Composant bonus hors barème, conservé propre. Les compteurs sont des getters MobX.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeAdminDashboardView extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const { nbBlocageCursus, nbBlocageReduction, nbPaiementAttente, nbDocsAttente } = store;
    const aujourdhui = new Date().toISOString().slice(0, 10);

    return html`
      <div class="page dashboard-page">

        <!-- 4 compteurs cliquables → redirigent vers la liste filtrée -->
        <div class="stats-grid-design">
          <div class="stat-bloc" @click=${() => store.allerPage('liste')}>
            <div class="stat-bloc-label">Blocage Cursus</div>
            <div class="stat-bloc-num">${nbBlocageCursus}</div>
            <button class="btn-voir-tout" @click=${(e) => { e.stopPropagation(); store.allerPage('liste'); }}>VOIR TOUT</button>
          </div>

          <div class="stat-bloc" @click=${() => store.allerPage('liste')}>
            <div class="stat-bloc-label">Blocage Réduction</div>
            <div class="stat-bloc-num">${nbBlocageReduction}</div>
            <button class="btn-voir-tout" @click=${(e) => { e.stopPropagation(); store.allerPage('liste'); }}>VOIR TOUT</button>
          </div>

          <div class="stat-bloc" @click=${() => { store.setFilterStatut('en_attente'); store.allerPage('liste'); }}>
            <div class="stat-bloc-label">Paiement en attente de validation</div>
            <div class="stat-bloc-num">${nbPaiementAttente}</div>
            <button class="btn-voir-tout" @click=${(e) => { e.stopPropagation(); store.setFilterStatut('en_attente'); store.allerPage('liste'); }}>VOIR TOUT</button>
          </div>

          <div class="stat-bloc">
            <div class="stat-bloc-label">Documents en attente de validation</div>
            <div class="stat-bloc-num">${nbDocsAttente}</div>
            <button class="btn-valider-docs" @click=${() => store.allerPage('liste')}>VALIDER</button>
          </div>
        </div>

        <!-- Outils d'export (branchés sur Supabase au Sprint 3) -->
        <div class="exports-section">
          <div class="exports-group">
            <div class="exports-section-title">Exports</div>
            <div class="exports-btns">
              <button class="btn-export btn-export-orange" @click=${() => alert('Export étudiants (sprint 3)')}>⬇ EXPORT ÉTUDIANTS</button>
              <button class="btn-export btn-export-navy" @click=${() => alert('Export facturation SAGE (sprint 3)')}>⬇ EXPORT FACTURATION SAGE</button>
            </div>
          </div>

          <div class="exports-group">
            <div class="exports-section-title">Export Inconnect</div>
            <div class="export-inconnect">
              <input type="date" class="date-input-portal" .value=${aujourdhui} aria-label="Date de début" />
              <input type="date" class="date-input-portal" .value=${aujourdhui} aria-label="Date de fin" />
              <button class="btn-portal" @click=${() => alert('Export portail (sprint 3)')}>EXPORT PORTAL</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-admin-dashboard-view', CeAdminDashboardView);
