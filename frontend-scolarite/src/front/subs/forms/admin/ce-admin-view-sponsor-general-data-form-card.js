// src/front/subs/forms/admin/ce-admin-view-sponsor-general-data-form-card.js
// Carte des responsables financiers du dossier : liste avec nom, contact, profession.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeAdminViewSponsorGeneralDataFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const d = store.dossierSelectionne;
    if (!d) return html``;
    return html`
      <div>
        <div class="info-card-title" style="margin-bottom:0.75rem">
          Tuteurs &amp; Responsables Financiers
        </div>
        ${d.responsables?.length > 0
          ? d.responsables.map(r => html`
            <div class="info-card responsable-card" style="margin-bottom:1rem">
              <div class="responsable-header">
                <strong>${r.prenom} ${r.nom}</strong>
                <span class="badge-pill badge-pill-grey">Responsable Financier</span>
              </div>
              <div class="info-ligne"><span>Adresse</span><strong>${r.adresse || '—'}</strong></div>
              <div class="info-ligne"><span>Téléphone</span><strong>${r.telephone || '—'}</strong></div>
              <div class="info-ligne"><span>Email</span><strong>${r.email || '—'}</strong></div>
              <div class="info-ligne"><span>Profession</span><strong>${r.profession || '—'}</strong></div>
              <button class="btn-modifier" style="margin-top:0.5rem">EDITER</button>
            </div>
          `)
          : html`<div class="info-card info-card-vide"><p>Aucun responsable financier.</p></div>`}
      </div>
    `;
  }
}
customElements.define('ce-admin-view-sponsor-general-data-form-card', CeAdminViewSponsorGeneralDataFormCard);
