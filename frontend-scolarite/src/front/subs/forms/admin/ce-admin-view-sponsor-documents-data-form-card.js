// src/front/subs/forms/admin/ce-admin-view-sponsor-documents-data-form-card.js
// Carte des documents des responsables financiers du dossier.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeAdminViewSponsorDocumentsDataFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const d = store.dossierSelectionne;
    if (!d) return html``;
    return html`
      <div class="info-card">
        <div class="info-card-title">Documents responsables financiers</div>
        ${d.responsables?.length > 0
          ? d.responsables.map(r => html`
            <div style="margin-bottom:1rem">
              <div class="info-card-title" style="font-size:0.85rem">${r.prenom} ${r.nom}</div>
              <p class="doc-vide">Aucun document uploadé par ce responsable.</p>
            </div>
          `)
          : html`<p class="doc-vide">Aucun responsable financier renseigné.</p>`}
      </div>
    `;
  }
}
customElements.define('ce-admin-view-sponsor-documents-data-form-card', CeAdminViewSponsorDocumentsDataFormCard);
