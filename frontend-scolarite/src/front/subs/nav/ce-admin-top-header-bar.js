// src/front/subs/nav/ce-admin-top-header-bar.js
// Bandeau supérieur du back-office : logo ESIEA + sélecteur de période académique.
// Se met à jour via MobX autorun à chaque changement de store.periode.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

const PERIODES = ['2025M', '2024M', '2023M'];

export class CeAdminTopHeaderBar extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    return html`
      <header class="scolarite-top-header">
        <div style="display:flex;flex-direction:column;line-height:1;gap:2px;padding:0 0.5rem">
          <span style="font-size:1.2rem;font-weight:900;letter-spacing:0.08em;color:#fff;text-transform:lowercase">esiea</span>
          <span style="font-size:0.5rem;letter-spacing:0.2em;color:rgba(255,255,255,0.7);text-transform:uppercase">GROUPE</span>
        </div>
        <div class="header-right">
          <span class="header-label">Période académique</span>
          <select class="header-select-periode"
            @change=${(e) => store.setPeriode(e.target.value)}
            style="background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:4px;padding:0.25rem 0.5rem;font-size:0.85rem;cursor:pointer">
            ${PERIODES.map(p => html`
              <option value=${p} ?selected=${store.periode === p} style="background:#fff;color:#1a2e4a">${p}</option>
            `)}
          </select>
        </div>
      </header>
    `;
  }
}
customElements.define('ce-admin-top-header-bar', CeAdminTopHeaderBar);
