// src/front/subs/forms/admin/ce-admin-view-student-financial-data-form-card.js
// Carte des informations financières : acompte, solde, bourses, réductions.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeAdminViewStudentFinancialDataFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const d = store.dossierSelectionne;
    if (!d) return html``;
    return html`
      <div class="info-card">
        <div class="info-card-title">
          Informations Financières
          <span class="info-card-subtitle">Produits attribués à l'étudiant</span>
          <button class="btn-modifier">MODIFIER</button>
        </div>
        <div class="info-ligne"><span>A payé</span>
          <strong>${(d.a_paye||0).toLocaleString('fr-FR')} €</strong></div>
        <div class="info-ligne"><span>Total dû</span>
          <strong>${(d.total_payer||0).toLocaleString('fr-FR')} €</strong></div>
        <div class="info-ligne"><span>Reste à payer</span>
          <strong class="${d.a_paye < d.total_payer ? 'text-danger' : 'text-success'}">
            ${(d.total_payer - d.a_paye).toLocaleString('fr-FR')} €
          </strong></div>
        <div class="info-ligne"><span>Bourses</span>
          <strong>${d.montant_bourse ? d.montant_bourse + ' €' : '—'}</strong></div>
        <div class="info-ligne"><span>Réductions</span><strong>—</strong></div>
        <div class="info-ligne"><span>Échelonnement</span><strong>0 €</strong></div>
      </div>
    `;
  }
}
customElements.define('ce-admin-view-student-financial-data-form-card', CeAdminViewStudentFinancialDataFormCard);
