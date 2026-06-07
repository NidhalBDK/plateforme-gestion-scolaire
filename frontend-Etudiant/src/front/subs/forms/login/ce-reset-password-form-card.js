// src/front/subs/forms/login/ce-reset-password-form-card.js
// Formulaire de réinitialisation de mot de passe via Supabase Auth + Mailpit.
// Envoie un email de reset via supabase.auth.resetPasswordForEmail().

import { html, render } from 'lit-html';
import { supabase } from '../../../../api/supabase.js';

export class CeResetPasswordFormCard extends HTMLElement {
  constructor() {
    super();
    this._email = '';
    this._msg = '';
    this._loading = false;
  }

  connectedCallback() { render(this._template(), this); }

  async _reset() {
    if (!this._email.includes('@')) { this._msg = 'Email invalide.'; this._rerender(); return; }
    this._loading = true; this._rerender();
    const { error } = await supabase.auth.resetPasswordForEmail(this._email, {
      redirectTo: `${window.location.origin}/#/reset-password`,
    });
    this._loading = false;
    this._msg = error ? error.message : 'Email envoyé ! Consultez Mailpit pour le lien.';
    this._rerender();
  }

  _rerender() { render(this._template(), this); }

  _template() {
    return html`
      <div class="login-card">
        <div class="login-card-title">Réinitialiser le mot de passe</div>
        <div class="q-field form-group">
          <label>Email</label>
          <input type="email" .value=${this._email}
            @input=${(e) => { this._email = e.target.value; this._msg = ''; }}
            @keydown=${(e) => e.key === 'Enter' && this._reset()} />
        </div>
        ${this._msg ? html`<p class="form-error">${this._msg}</p>` : ''}
        <button class="q-btn btn-blue" style="width:100%;margin-top:1rem"
          ?disabled=${this._loading} @click=${() => this._reset()}>
          ${this._loading ? '⏳...' : 'ENVOYER LE LIEN'}
        </button>
      </div>
    `;
  }
}
customElements.define('ce-reset-password-form-card', CeResetPasswordFormCard);
