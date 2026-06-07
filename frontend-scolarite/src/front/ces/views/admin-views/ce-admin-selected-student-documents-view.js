// src/front/ces/views/admin-views/ce-admin-selected-student-documents-view.js
// Sous-vue détail — onglet « Documents » : documents étudiant + documents responsables.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';
import '../../../subs/forms/admin/ce-admin-view-student-documents-form-card.js';
import '../../../subs/forms/admin/ce-admin-view-sponsor-documents-data-form-card.js';

export class CeAdminSelectedStudentDocumentsView extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    return html`
      <ce-admin-view-student-documents-form-card></ce-admin-view-student-documents-form-card>
      <div style="margin-top:1.5rem">
        <ce-admin-view-sponsor-documents-data-form-card></ce-admin-view-sponsor-documents-data-form-card>
      </div>
    `;
  }
}
customElements.define('ce-admin-selected-student-documents-view', CeAdminSelectedStudentDocumentsView);
