// src/front/ces/views/student-views/ce-confirmation-view.js
// Vue étudiant — Confirmation — dossier complet.
// Dernière étape, pas de bouton suivant.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeConfirmationView extends HTMLElement {
  constructor() { super(); this._dispose = null; }

  connectedCallback() {
    this._dispose = autorun(() => render(this._template(), this));
  }

  disconnectedCallback() {
    if (this._dispose) { this._dispose(); this._dispose = null; }
  }

  _template() {
    return html`
      <div class="esiea-page">
        <h1 class="esiea-page-title">Confirmation</h1>
        <div class="esiea-card" style="text-align:center">
          <div class="confirmation-check">
            <span style="font-size:1.5rem;color:#4caf50">✅</span>
            Votre dossier est complet.
          </div>
          <p class="confirmation-date">
            Rendez-vous le 01/09/2025 à Paris pour votre rentrée.
          </p>
        </div>
        <ce-student-views-bottom-previous-next-bar show-next="false"></ce-student-views-bottom-previous-next-bar>
      </div>
    `;
  }
}
customElements.define('ce-confirmation-view', CeConfirmationView);