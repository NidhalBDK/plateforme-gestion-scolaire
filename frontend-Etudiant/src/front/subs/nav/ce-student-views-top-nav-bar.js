// src/front/subs/nav/ce-student-views-top-nav-bar.js
// Barre de navigation supérieure côté étudiant.
// Affiche le logo ESIEA, le stepper des étapes et le bouton déconnexion.
// Visible sur toutes les vues étudiant après login.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

const ETAPES = [
  { label: 'Admission',               step: 1 },
  { label: 'Coordonnées',             step: 2 },
  { label: 'Responsables financiers', step: 3 },
  { label: 'Documents',               step: 4 },
  { label: 'Bourse',                  step: 5 },
  { label: 'Confirmation',            step: 6 },
];

export class CeStudentViewsTopNavBar extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const step = store.currentStep;
    return html`
      <header class="esiea-header">
        <div class="esiea-header-top">
          <div class="esiea-header-spacer"></div>
          <div class="esiea-logo-text">ESIEA</div>
          <div class="esiea-header-actions">
            <button class="btn-deconnexion" title="Se déconnecter"
              @click=${() => { if (confirm('Voulez-vous vous déconnecter ?')) store.allerEtape(0); }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Se déconnecter
            </button>
          </div>
        </div>
        <nav class="esiea-stepper" aria-label="Étapes du formulaire">
          ${ETAPES.map(({ label, step: s }) => html`
            <div class="esiea-step-tab ${step === s ? 'active' : ''} ${step > s ? 'done' : ''}"
              aria-current="${step === s ? 'step' : 'false'}">
              ${label}
            </div>
          `)}
        </nav>
      </header>
    `;
  }
}
customElements.define('ce-student-views-top-nav-bar', CeStudentViewsTopNavBar);
