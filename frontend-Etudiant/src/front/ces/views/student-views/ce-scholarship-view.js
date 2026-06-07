import { html, render } from 'lit-html';
import { autorun } from 'mobx';

export class CeScholarshipView extends HTMLElement {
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
        <h1 class="esiea-page-title">Bourse</h1>
        <ce-student-view-scholarship-form-card></ce-student-view-scholarship-form-card>
        <ce-chat-window></ce-chat-window>
        <ce-student-views-bottom-previous-next-bar></ce-student-views-bottom-previous-next-bar>
      </div>
    `;
  }
}
customElements.define('ce-scholarship-view', CeScholarshipView);