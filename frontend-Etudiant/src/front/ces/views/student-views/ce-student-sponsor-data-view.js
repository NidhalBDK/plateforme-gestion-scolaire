// src/front/ces/views/student-views/ce-student-sponsor-data-view.js
// Vue étudiant — Responsables financiers.
// Compose ce-student-view-sponsor-data-form-card.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentSponsorDataView extends HTMLElement {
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
        <h1 class="esiea-page-title">Responsables financiers</h1>
        <ce-student-view-sponsor-data-form-card></ce-student-view-sponsor-data-form-card>
        <ce-student-views-bottom-previous-next-bar></ce-student-views-bottom-previous-next-bar>
      </div>
    `;
  }
}
customElements.define('ce-student-sponsor-data-view', CeStudentSponsorDataView);