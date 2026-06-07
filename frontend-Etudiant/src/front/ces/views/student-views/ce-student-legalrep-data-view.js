// src/front/ces/views/student-views/ce-student-legalrep-data-view.js
// Vue étudiant — Coordonnées — données étudiant et tuteur légal.
// Compose ce-student-view-student-data-form-card et ce-student-view-legalrep-data-form-card.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentLegalRepDataView extends HTMLElement {
  constructor() { super(); this._dispose = null; }

  connectedCallback() {
    this._dispose = autorun(() => render(this._template(), this));
  }

  disconnectedCallback() {
    if (this._dispose) { this._dispose(); this._dispose = null; }
  }

  _template() {
    return html`
      <div class="esiea-page">
        <h1 class="esiea-page-title">Coordonnées</h1>
        <div class="fiche-grid">
          <ce-student-view-student-data-form-card></ce-student-view-student-data-form-card>
          <ce-student-view-legalrep-data-form-card></ce-student-view-legalrep-data-form-card>
        </div>
        <ce-student-views-bottom-previous-next-bar></ce-student-views-bottom-previous-next-bar>
      </div>
    `;
  }
}
customElements.define('ce-student-legalrep-data-view', CeStudentLegalRepDataView);