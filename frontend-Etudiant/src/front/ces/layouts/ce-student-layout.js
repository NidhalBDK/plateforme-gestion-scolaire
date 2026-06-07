// src/front/ces/layouts/ce-student-layout.js
// Layout principal des étapes étudiant (1 à 6).
// Affiche la top nav bar et monte la bonne vue selon store.currentStep.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

// Table étape → template de la vue correspondante (pas d'unsafeHTML : montage explicite)
const VIEW_BY_STEP = {
  1: html`<ce-student-admission-view></ce-student-admission-view>`,
  2: html`<ce-student-legalrep-data-view></ce-student-legalrep-data-view>`,
  3: html`<ce-student-sponsor-data-view></ce-student-sponsor-data-view>`,
  4: html`<ce-student-sponsor-document-upload-view></ce-student-sponsor-document-upload-view>`,
  5: html`<ce-scholarship-view></ce-scholarship-view>`,
  6: html`<ce-confirmation-view></ce-confirmation-view>`,
};

export class CeStudentLayout extends HTMLElement {
  constructor() { super(); this._dispose = null; }

  connectedCallback() {
    this._dispose = autorun(() => render(this._template(), this));
  }

  disconnectedCallback() {
    if (this._dispose) { this._dispose(); this._dispose = null; }
  }

  _template() {
    const vue = VIEW_BY_STEP[store.currentStep] || VIEW_BY_STEP[2];
    return html`
      <ce-student-views-top-nav-bar></ce-student-views-top-nav-bar>
      <div class="esiea-page-content">
        ${vue}
      </div>
    `;
  }
}
customElements.define('ce-student-layout', CeStudentLayout);