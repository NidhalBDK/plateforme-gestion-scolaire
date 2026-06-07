// src/front/ces/views/ce-reset-password-view.js
// Vue reset mot de passe.
// Compose ce-reset-password-form-card.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

export class CeResetPasswordView extends HTMLElement {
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
          <ce-reset-password-form-card></ce-reset-password-form-card>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-reset-password-view', CeResetPasswordView);