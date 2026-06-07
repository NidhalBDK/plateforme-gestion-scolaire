// src/front/subs/forms/admin/ce-admin-view-student-documents-form-card.js
// Carte de gestion des documents de l'étudiant : valider / refuser / ajouter.
// Persistance : store.validerDocument / refuserDocument / ajouterDocument → Supabase.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeAdminViewStudentDocumentsFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const d = store.dossierSelectionne;
    if (!d) return html``;
    const docs = d.documents_liste || { enAttente: [], valide: [], refuse: [] };

    return html`
      <div class="docs-layout">
        <div class="docs-sidebar">
          <div class="docs-cat docs-cat-active">
            Tous <span class="count-badge">${docs.enAttente.length + docs.valide.length + docs.refuse.length}</span>
          </div>
          <div class="docs-cat">En attente <span class="count-badge">${docs.enAttente.length}</span></div>
          <div class="docs-cat docs-cat-valide">Validé <span class="count-badge count-badge-valide">${docs.valide.length}</span></div>
          <div class="docs-cat docs-cat-refuse">Refusé <span class="count-badge count-badge-refuse">${docs.refuse.length}</span></div>
        </div>
        <div class="docs-main">
          <div class="docs-upload-btn">
            <button class="btn-export btn-export-navy" @click=${() => {
              const nom = prompt('Nom du document :');
              if (nom?.trim()) store.ajouterDocument(d.id, nom.trim());
            }}>+ Ajouter un document</button>
          </div>
          ${docs.enAttente.length > 0 ? html`
            <div class="info-card" style="margin-bottom:1rem">
              <div class="info-card-title">⏳ En attente <span class="count-badge">${docs.enAttente.length}</span></div>
              ${docs.enAttente.map(nom => html`
                <div class="doc-row">
                  <span class="doc-nom">${nom}</span>
                  <div class="doc-actions-inline">
                    <button class="q-btn btn-valider-sm" @click=${() => store.validerDocument(d.id, nom)}>✅ Valider</button>
                    <button class="q-btn btn-refuser-sm" @click=${() => store.refuserDocument(d.id, nom)}>❌ Refuser</button>
                  </div>
                </div>
              `)}
            </div>
          ` : html`<p class="doc-vide">Aucun document en attente.</p>`}
          ${docs.valide.length > 0 ? html`
            <div class="info-card" style="margin-bottom:1rem">
              <div class="info-card-title">✅ Validés <span class="count-badge count-badge-valide">${docs.valide.length}</span></div>
              ${docs.valide.map(nom => html`
                <div class="doc-row doc-row-valide"><span class="doc-nom">${nom}</span><span class="doc-status-ok">✓</span></div>
              `)}
            </div>` : ''}
          ${docs.refuse.length > 0 ? html`
            <div class="info-card">
              <div class="info-card-title">❌ Refusés <span class="count-badge count-badge-refuse">${docs.refuse.length}</span></div>
              ${docs.refuse.map(nom => html`
                <div class="doc-row doc-row-refuse"><span class="doc-nom">${nom}</span><span class="doc-status-ko">✗</span></div>
              `)}
            </div>` : ''}
        </div>
      </div>
    `;
  }
}
customElements.define('ce-admin-view-student-documents-form-card', CeAdminViewStudentDocumentsFormCard);
