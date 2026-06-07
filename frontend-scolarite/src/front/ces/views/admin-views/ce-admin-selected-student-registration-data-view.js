// src/front/ces/views/admin-views/ce-admin-selected-student-registration-data-view.js
// Sous-vue détail — onglet « Inscription » : carte inscription + carte financière.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';
import '../../../subs/forms/admin/ce-admin-view-student-registration-data-form-card.js';
import '../../../subs/forms/admin/ce-admin-view-student-financial-data-form-card.js';

export class CeAdminSelectedStudentRegistrationDataView extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    return html`
      <div class="detail-two-panels">
        <ce-admin-view-student-registration-data-form-card></ce-admin-view-student-registration-data-form-card>
        <ce-admin-view-student-financial-data-form-card></ce-admin-view-student-financial-data-form-card>
      </div>
    `;
  }
}
customElements.define('ce-admin-selected-student-registration-data-view', CeAdminSelectedStudentRegistrationDataView);
