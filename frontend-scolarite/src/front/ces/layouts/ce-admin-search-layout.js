// src/front/ces/layouts/ce-admin-search-layout.js
// Layout des vues sans dossier sélectionné (dashboard + liste/recherche).
// Compose : sidebar verticale + header haut + contenu (dashboard ou search-view)
// selon store.currentPage.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';
import '../../subs/nav/ce-admin-views-vertical-tabs-nav-bar.js';
import '../../subs/nav/ce-admin-top-header-bar.js';
import '../views/admin-views/ce-admin-dashboard-view.js';
import '../views/admin-views/ce-admin-search-view.js';

export class CeAdminSearchLayout extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const contenu = store.currentPage === 'dashboard'
      ? html`<ce-admin-dashboard-view></ce-admin-dashboard-view>`
      : html`<ce-admin-search-view></ce-admin-search-view>`;

    return html`
      <div class="app-shell">
        <ce-admin-views-vertical-tabs-nav-bar></ce-admin-views-vertical-tabs-nav-bar>
        <div class="app-main">
          <ce-admin-top-header-bar></ce-admin-top-header-bar>
          <div class="page-content-area">${contenu}</div>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-admin-search-layout', CeAdminSearchLayout);
