import { html, render } from 'lit-html';
import { autorun } from 'mobx';

export class CeStudentSponsorDocumentUploadView extends HTMLElement {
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
        <h1 class="esiea-page-title">Documents</h1>
        <div class="fiche-grid">
          <ce-student-view-student-document-upload-form-card></ce-student-view-student-document-upload-form-card>
          <ce-student-view-sponsor-document-upload-form-card></ce-student-view-sponsor-document-upload-form-card>
        </div>
        <ce-student-views-bottom-previous-next-bar></ce-student-views-bottom-previous-next-bar>
      </div>
    `;
  }
}
customElements.define('ce-student-sponsor-document-upload-view', CeStudentSponsorDocumentUploadView);