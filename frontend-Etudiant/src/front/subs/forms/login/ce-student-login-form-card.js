// src/front/subs/forms/login/ce-student-login-form-card.js
// Formulaire de connexion / création de compte pour l'étudiant.
// Utilise Supabase Auth via le store. Persistance : IndexedDB après login.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';
import { supabase } from '../../../../api/supabase.js';

export class CeStudentLoginFormCard extends HTMLElement {
  constructor() {
    super();
    this._dispose = null;
    this._email = '';
    this._password = '';
    this._error = '';
    this._loading = false;
    this._mode = 'connexion'; // 'connexion' | 'inscription'
  }

  connectedCallback() {
    this._dispose = autorun(() => render(this._template(), this));
  }

  disconnectedCallback() {
    if (this._dispose) { this._dispose(); this._dispose = null; }
  }

  async _submit() {
    this._error = '';
    if (!this._email.includes('@')) { this._error = 'Email invalide.'; this._rerender(); return; }
    if (!this._password) { this._error = 'Mot de passe requis.'; this._rerender(); return; }
    this._loading = true; this._rerender();

    const fn = this._mode === 'connexion'
      ? supabase.auth.signInWithPassword({ email: this._email, password: this._password })
      : supabase.auth.signUp({ email: this._email, password: this._password });

    const { data, error } = await fn;
    this._loading = false;
    if (error) {
      this._error = this._mode === 'connexion'
        ? 'Email ou mot de passe incorrect.'
        : (error.message === 'User already registered' ? 'Ce compte existe déjà.' : error.message);
      this._rerender(); return;
    }
    await store.seConnecter(data.user);
  }

  _rerender() { render(this._template(), this); }

  _template() {
    const m = this._mode;
    return html`
      <div class="login-card">
        <div style="display:flex;gap:0;margin-bottom:1.5rem;border-bottom:2px solid #e8edf2">
          <button style="flex:1;background:none;border:none;cursor:pointer;padding:0.5rem 0;font-size:0.8rem;font-weight:700;color:${m==='connexion'?'#1a2e4a':'#9aa3af'};border-bottom:${m==='connexion'?'2px solid #1a2e4a':'2px solid transparent'};margin-bottom:-2px"
            @click=${() => { this._mode='connexion'; this._error=''; this._rerender(); }}>
            SE CONNECTER
          </button>
          <button style="flex:1;background:none;border:none;cursor:pointer;padding:0.5rem 0;font-size:0.8rem;font-weight:700;color:${m==='inscription'?'#1a2e4a':'#9aa3af'};border-bottom:${m==='inscription'?'2px solid #1a2e4a':'2px solid transparent'};margin-bottom:-2px"
            @click=${() => { this._mode='inscription'; this._error=''; this._rerender(); }}>
            CRÉER UN COMPTE
          </button>
        </div>
        <div class="login-card-title">
          ${m === 'connexion' ? 'Première inscription en 2025/2026 :' : 'Nouveau compte :'}
        </div>
        <div class="q-field form-group">
          <label>Email</label>
          <input type="email" placeholder="votre@email.fr" .value=${this._email}
            ?disabled=${this._loading}
            @input=${(e) => { this._email = e.target.value; this._error = ''; }}
            @keydown=${(e) => e.key === 'Enter' && this._submit()} />
        </div>
        <div class="q-field form-group">
          <label>Mot de passe</label>
          <input type="password" placeholder="••••••••" .value=${this._password}
            ?disabled=${this._loading}
            @input=${(e) => { this._password = e.target.value; this._error = ''; }}
            @keydown=${(e) => e.key === 'Enter' && this._submit()} />
        </div>
        ${this._error ? html`<p class="form-error">${this._error}</p>` : ''}
        <button class="q-btn btn-blue" style="width:100%;margin-top:1rem"
          ?disabled=${this._loading} @click=${() => this._submit()}>
          ${this._loading ? '⏳ Chargement...' : (m === 'connexion' ? 'SE CONNECTER' : 'CRÉER MON COMPTE')}
        </button>
        ${m === 'connexion' ? html`<p class="login-forgot">Mot de passe oublié ?</p>` : ''}
      </div>
    `;
  }
}
customElements.define('ce-student-login-form-card', CeStudentLoginFormCard);
