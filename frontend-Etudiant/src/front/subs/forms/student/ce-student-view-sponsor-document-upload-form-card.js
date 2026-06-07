// src/front/subs/forms/student/ce-student-view-sponsor-document-upload-form-card.js
// Upload des documents du premier responsable financier.
// Persistance : store.enregistrerDocument('responsable', typeDoc, file).

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentViewSponsorDocumentUploadFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _docLigne(typeDoc, label) {
    const meta = store.documentsMetadata?.responsable?.[typeDoc];
    return meta ? html`
      <div class="doc-item">
        <div class="doc-item-name"><span class="doc-ok">✓</span><span>${meta.nom}</span></div>
        <button class="q-btn btn-icon btn-icon-delete"
          @click=${() => store.supprimerDocument('responsable', typeDoc)}>✕</button>
      </div>
    ` : html`
      <label class="doc-upload-zone" style="cursor:pointer">
        <input type="file" style="display:none" accept=".jpg,.jpeg,.png,.pdf"
          @change=${async (e) => { const f=e.target.files[0]; if(f) await store.enregistrerDocument('responsable',typeDoc,f); }} />
        <span style="color:#9aa3af;font-size:0.875rem">+ Choisir — ${label}</span>
      </label>
    `;
  }

  _template() {
    if (!store.responsables.length) {
      return html`
        <div class="q-card fiche-card" style="display:flex;align-items:center;justify-content:center;min-height:200px">
          <p style="color:#9aa3af;font-size:0.9rem;text-align:center">
            Ajoutez un responsable financier à l'étape précédente pour uploader ses documents.
          </p>
        </div>
      `;
    }
    const r = store.responsables[0];
    return html`
      <div class="q-card fiche-card">
        <div class="fiche-card-header">
          <span class="fiche-card-title">${r.prenom} ${r.nom}</span>
          <span class="tag-badge tag-badge-orange">Responsable financier/ière</span>
        </div>
        <div class="doc-section-title">Pièce d'identité ou passeport</div>
        ${this._docLigne('carteIdentiteRecto', 'Carte identité recto')}
        ${this._docLigne('carteIdentiteVerso', 'Carte identité verso')}
        <div class="doc-section-title">Justificatif de domicile :</div>
        ${this._docLigne('justificatifDomicile', 'jpg, jpeg, png, pdf')}
      </div>
    `;
  }
}
customElements.define('ce-student-view-sponsor-document-upload-form-card', CeStudentViewSponsorDocumentUploadFormCard);
