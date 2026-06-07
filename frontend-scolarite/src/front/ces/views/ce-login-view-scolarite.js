// src/front/ces/views/ce-login-view-scolarite.js
// Vue login du back-office scolarité : onglets connexion / création de compte.
// Auth via Supabase (store.seConnecter / store.sInscrire).

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

export class CeLoginViewScolarite extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  async _soumettre(mode) {
    const email = this.querySelector('#login-email')?.value || '';
    const password = this.querySelector('#login-password')?.value || '';
    const errEl = this.querySelector('#login-error');
    if (errEl) errEl.textContent = '';
    try {
      if (mode === 'connexion') await store.seConnecter(email, password);
      else await store.sInscrire(email, password);
    } catch (e) {
      if (errEl) errEl.textContent = mode === 'connexion' ? 'Email ou mot de passe incorrect' : e.message;
    }
  }

  _template() {
    const mode = store._loginMode || 'connexion';
    const ongletStyle = (actif) =>
      `flex:1;background:none;border:none;cursor:pointer;padding:0.5rem 0;font-size:0.8rem;font-weight:700;letter-spacing:0.05em;color:${actif ? '#1a2e4a' : '#9aa3af'};border-bottom:${actif ? '2px solid #1a2e4a' : '2px solid transparent'};margin-bottom:-2px;transition:all 0.2s`;

    return html`
      <div class="login-page">
        <div class="login-card">
          <div class="login-logo-text">ESIEA</div>
          <h2 class="login-title">Backoffice Inscriptions</h2>

          <div style="display:flex;gap:0;margin-bottom:1.5rem;border-bottom:2px solid #e8edf2">
            <button style=${ongletStyle(mode === 'connexion')} @click=${() => store.setLoginMode('connexion')}>SE CONNECTER</button>
            <button style=${ongletStyle(mode === 'inscription')} @click=${() => store.setLoginMode('inscription')}>CRÉER UN COMPTE</button>
          </div>

          <div class="login-form">
            <input type="email" id="login-email" placeholder="Email" class="login-input"
              @keydown=${(e) => e.key === 'Enter' && this._soumettre(mode)} />
            <input type="password" id="login-password" placeholder="Mot de passe" class="login-input"
              @keydown=${(e) => e.key === 'Enter' && this._soumettre(mode)} />
            <p id="login-error" class="login-error"></p>
            <button class="btn-login" @click=${() => this._soumettre(mode)}>
              ${mode === 'connexion' ? 'SE CONNECTER' : 'CRÉER MON COMPTE'}
            </button>
          </div>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-login-view-scolarite', CeLoginViewScolarite);
