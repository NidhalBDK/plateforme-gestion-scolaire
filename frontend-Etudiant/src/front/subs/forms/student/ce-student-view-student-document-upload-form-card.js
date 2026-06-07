// src/front/subs/forms/student/ce-student-view-student-document-upload-form-card.js
// Upload des documents de l'étudiant : photo identité, carte identité, justificatifs.
// Métadonnées → store MobX. Contenu binaire → IndexedDB (base64).
// Persistance : store.enregistrerDocument('etudiant', typeDoc, file).

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentViewStudentDocumentUploadFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  // Affiche une ligne document : fichier uploadé ou zone de dépôt
  _docLigne(typeDoc, label) {
    const meta = store.documentsMetadata?.etudiant?.[typeDoc];
    return meta ? html`
      <div class="doc-item">
        <div class="doc-item-name">
          <span class="doc-ok">✓</span><span>${meta.nom}</span>
        </div>
        <div class="doc-actions">
          <label style="cursor:pointer" title="Remplacer">
            <span class="q-btn btn-icon btn-icon-edit">✎</span>
            <input type="file" style="display:none" accept=".jpg,.jpeg,.png,.pdf"
              @change=${async (e) => { const f=e.target.files[0]; if(f) await store.enregistrerDocument('etudiant',typeDoc,f); }} />
          </label>
          <button class="q-btn btn-icon btn-icon-delete"
            @click=${() => store.supprimerDocument('etudiant', typeDoc)}>✕</button>
        </div>
      </div>
    ` : html`
      <label class="doc-upload-zone" style="cursor:pointer">
        <input type="file" style="display:none" accept=".jpg,.jpeg,.png,.pdf"
          @change=${async (e) => { const f=e.target.files[0]; if(f) await store.enregistrerDocument('etudiant',typeDoc,f); }} />
        <span style="color:#9aa3af;font-size:0.875rem">+ Choisir — ${label}</span>
      </label>
    `;
  }

  _template() {
    const e = store.etudiant;
    return html`
      <div class="q-card fiche-card">
        <div class="fiche-card-header">
          <span class="fiche-card-title">${e.nomUsage} ${e.prenom}</span>
          <span class="tag-badge tag-badge-blue">👤 Étudiant(s)</span>
        </div>
        <div class="doc-section-title">Photo d'identité :</div>
        <p class="doc-hint">1 document jpg, jpeg, png</p>
        ${this._docLigne('photoIdentite', 'jpg, jpeg, png')}

        <div class="doc-section-title">Pièce d'identité ou passeport</div>
        <p class="doc-hint">Recto & verso en 2 fichiers séparés</p>
        ${this._docLigne('carteIdentiteRecto', 'Carte identité recto')}
        ${this._docLigne('carteIdentiteVerso', 'Carte identité verso')}

        <div class="doc-section-title">Justificatif de domicile :</div>
        ${this._docLigne('justificatifDomicile', 'jpg, jpeg, png, pdf')}

        <div class="doc-section-title">Attestation de sécurité sociale :</div>
        ${this._docLigne('attestationSecu', 'jpg, jpeg, png, pdf')}
      </div>
    `;
  }
}
customElements.define('ce-student-view-student-document-upload-form-card', CeStudentViewStudentDocumentUploadFormCard);
