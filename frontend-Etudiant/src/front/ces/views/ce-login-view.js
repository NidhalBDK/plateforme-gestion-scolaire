// src/front/ces/views/ce-login-view.js
// Vue login étudiant.
// Compose ce-student-login-form-card et ce-admin-login-form-card.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

export class CeLoginView extends HTMLElement {
  constructor() { super(); this._dispose = null; }

  connectedCallback() {
    this._dispose = autorun(() => render(this._template(), this));
  }

  disconnectedCallback() {
    if (this._dispose) { this._dispose(); this._dispose = null; }
  }

  _template() {
    return html`
      <div class="login-page">
        <div class="login-container">
          <div class="login-logo-wrap">
            <div class="esiea-logo-text">ESIEA</div>
          </div>
          <h1 class="login-title">Bienvenue</h1>
          <div class="login-grid">
            <ce-admin-login-form-card></ce-admin-login-form-card>
            <ce-student-login-form-card></ce-student-login-form-card>
          </div>
        </div>
        <p class="login-footer-badge">
          © 2025 ESIEA Groupe — Plateforme d'inscription 2025/2026
        </p>
      </div>
    `;
  }
}
customElements.define('ce-login-view', CeLoginView);