// src/front/subs/forms/login/ce-admin-login-form-card.js
// Carte gauche du login : accès pour les étudiants déjà inscrits (réinscription)
// via Office 365. Fonctionnalité à venir (SSO non encore disponible).
// Reproduit fidèlement l'ancien design (classe .login-o365-btn pleine largeur).

import { html, render } from 'lit-html';

export class CeAdminLoginFormCard extends HTMLElement {
  constructor() { super(); }
  connectedCallback() { render(this._template(), this); }

  _template() {
    return html`
<div class="login-card login-card-left">
        <div class="login-card-title">Déjà inscrit.e à l'ESIEA en 2024/2025 :</div>

        <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:0.5rem">
        <button class="login-o365-btn" disabled style="opacity:0.5;cursor:not-allowed;margin-bottom:0">
          <svg width="18" height="18" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="1"  y="1"  width="10" height="10" fill="#f35325"/>
            <rect x="12" y="1"  width="10" height="10" fill="#81bc06"/>
            <rect x="1"  y="12" width="10" height="10" fill="#05a6f0"/>
            <rect x="12" y="12" width="10" height="10" fill="#ffba08"/>
          </svg>
          CONNEXION AVEC OFFICE 365
        </button>

        <p style="font-size:0.8rem;color:#9aa3af;text-align:center;margin:0">
          🔒 Bientôt disponible
        </p>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-admin-login-form-card', CeAdminLoginFormCard);
