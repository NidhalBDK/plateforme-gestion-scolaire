// src/front/subs/nav/ce-admin-selected-student-view-detail-nav-bar.js
// Barre de navigation des onglets dans la vue de détail d'un dossier.
// Affiche : Inscription / Informations générales / Comptabilité / Documents.
// Badge rouge sur l'onglet Documents si des docs sont en attente.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

const TABS = [
  { id: 'inscription', label: 'Inscription'            },
  { id: 'infos',       label: 'Informations générales' },
  { id: 'compta',      label: 'Comptabilité'           },
  { id: 'documents',   label: 'Documents'              },
];

export class CeAdminSelectedStudentViewDetailNavBar extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const tab = store.activeTab;
    const d   = store.dossierSelectionne;
    const nbDocsAttente = d?.documents_liste?.enAttente?.length || 0;

    return html`
      <div class="tabs-bar" role="tablist">
        ${TABS.map(({ id, label }) => html`
          <button class="tab-btn ${tab === id ? 'active' : ''}"
            role="tab" aria-selected=${tab === id}
            @click=${() => store.setActiveTab(id)}>
            ${label}
            ${id === 'documents' && nbDocsAttente > 0
              ? html`<span class="tab-badge">${nbDocsAttente}</span>`
              : ''}
          </button>
        `)}
      </div>
    `;
  }
}
customElements.define('ce-admin-selected-student-view-detail-nav-bar', CeAdminSelectedStudentViewDetailNavBar);
