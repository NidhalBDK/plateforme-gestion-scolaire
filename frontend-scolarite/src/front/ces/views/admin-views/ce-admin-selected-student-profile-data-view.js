// src/front/ces/views/admin-views/ce-admin-selected-student-profile-data-view.js
// Sous-vue détail — onglet « Informations générales » : infos étudiant + responsables.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';
import '../../../subs/forms/admin/ce-admin-view-student-general-data-form-card.js';
import '../../../subs/forms/admin/ce-admin-view-sponsor-general-data-form-card.js';

export class CeAdminSelectedStudentProfileDataView extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    return html`
      <div class="onglet-grid">
        <ce-admin-view-student-general-data-form-card></ce-admin-view-student-general-data-form-card>
        <ce-admin-view-sponsor-general-data-form-card></ce-admin-view-sponsor-general-data-form-card>
      </div>
    `;
  }
}
customElements.define('ce-admin-selected-student-profile-data-view', CeAdminSelectedStudentProfileDataView);
