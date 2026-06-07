// src/front/subs/nav/ce-admin-views-vertical-tabs-nav-bar.js
// Sidebar de navigation verticale du back-office scolarité.
// Contient les icônes de navigation, l'avatar utilisateur et le bouton logout.
// Se met à jour via MobX autorun à chaque changement de store.currentPage.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

const ICONS = {
  dashboard: html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>`,
  students:  html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  docs:      html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  logout:    html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
};

const NAV = [
  { page: 'dashboard', icon: 'dashboard', title: 'Tableau de bord' },
  { page: 'liste',     icon: 'students',  title: 'Étudiants'       },
];

export class CeAdminViewsVerticalTabsNavBar extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const cur = store.currentPage;
    const u   = store.utilisateur;
    // Avatar : initiales depuis l'email
    const initiales = u?.email ? u.email.slice(0, 2).toUpperCase() : 'SC';

    return html`
      <nav class="sidebar">
        <div class="sidebar-logo-wrap"></div>
        <!-- Avatar utilisateur connecté -->
        <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:1rem;gap:4px">
          <div style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;color:#fff">
            ${initiales}
          </div>
        </div>
        ${NAV.map(({ page, icon, title }) => html`
          <button class="q-btn q-btn--flat q-btn--round ${cur === page ? 'active' : ''}"
            title=${title} @click=${() => store.allerPage(page)}
            style="color:${cur===page?'#fff':'rgba(255,255,255,0.5)'};background:${cur===page?'rgba(255,255,255,0.15)':'transparent'};min-width:40px;min-height:40px;border-radius:8px;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center">
            ${ICONS[icon]}
          </button>
        `)}
        <!-- Bouton déconnexion en bas -->
        <button class="q-btn q-btn--flat q-btn--round sidebar-logout"
          title="Se déconnecter"
          @click=${() => { if (confirm('Voulez-vous vous déconnecter ?')) store.seDeconnecter(); }}
          style="color:rgba(255,255,255,0.5);background:transparent;min-width:40px;min-height:40px;border-radius:8px;border:none;cursor:pointer;margin-top:auto;display:flex;align-items:center;justify-content:center">
          ${ICONS.logout}
        </button>
      </nav>
    `;
  }
}
customElements.define('ce-admin-views-vertical-tabs-nav-bar', CeAdminViewsVerticalTabsNavBar);
