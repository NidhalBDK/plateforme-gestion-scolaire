import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';
import '../../subs/nav/ce-admin-views-vertical-tabs-nav-bar.js';
import '../../subs/nav/ce-admin-top-header-bar.js';
import '../views/admin-views/ce-admin-details-view.js';

export class CeAdminDetailsLayout extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    return html`
      <div class="app-shell">
        <ce-admin-views-vertical-tabs-nav-bar></ce-admin-views-vertical-tabs-nav-bar>
        <div class="app-main">
          <ce-admin-top-header-bar></ce-admin-top-header-bar>
          <div class="page-content-area">
            <ce-admin-details-view></ce-admin-details-view>
          </div>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-admin-details-layout', CeAdminDetailsLayout);
