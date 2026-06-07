// src/front/subs/forms/student/ce-student-view-scholarship-form-card.js
// Formulaire de déclaration de bourse CROUS + réductions ESIEA.
// Persistance : store.setBourse() → IndexedDB → Supabase.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentViewScholarshipFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; this._handleUpload = this._handleUpload.bind(this); }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  // Upload de l'attestation de bourse CROUS → store (métadonnées) + IndexedDB (binaire)
  async _handleUpload(e) {
    const file = e.target.files[0];
    if (file) await store.enregistrerDocument('etudiant', 'justificatifCrous', file);
  }

  _template() {
    const b = store.bourse;
    return html`
      <div class="bourse-grid">
        <!-- Section CROUS -->
        <div class="bourse-card">
          <div class="bourse-card-title">Bourses crous</div>
          <div class="q-field form-group">
            <label style="font-weight:700;font-size:0.9rem">Bénéficiez-vous de la bourse du Crous ?</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" name="bourse-crous" ?checked=${b.beneficieCrous}
                  @change=${() => store.setBourse('beneficieCrous', true)} /> Oui
              </label>
              <label class="radio-label">
                <input type="radio" name="bourse-crous" ?checked=${!b.beneficieCrous}
                  @change=${() => store.setBourse('beneficieCrous', false)} /> Non
              </label>
            </div>
          </div>
          ${b.beneficieCrous ? html`
            <div class="form-group" style="margin-top:0.75rem">
              <label>Échelon CROUS</label>
              <select @change=${(e) => store.setBourse('echelonCrous', e.target.value)}>
                ${['', '1', '2', '3', '4', '5', '6', '7'].map(v => html`
                  <option value=${v} ?selected=${b.echelonCrous === v}>${v || 'Choisir...'}</option>
                `)}
              </select>
            </div>

            <!-- Upload de l'attestation de bourse CROUS -->
            <div class="form-group" style="margin-top:0.75rem">
              <label>Attestation de bourse CROUS</label>
              ${store.documentsMetadata.etudiant.justificatifCrous ? html`
                <div class="doc-item">
                  <div class="doc-item-name">
                    <span class="doc-ok">✓</span>
                    <span>${store.documentsMetadata.etudiant.justificatifCrous.nom}</span>
                  </div>
                  <div class="doc-actions">
                    <label style="cursor:pointer" title="Remplacer">
                      <span class="q-btn btn-icon btn-icon-edit">✎</span>
                      <input type="file" style="display:none" accept=".jpg,.jpeg,.png,.pdf"
                        @change=${this._handleUpload} />
                    </label>
                    <button class="q-btn btn-icon btn-icon-delete"
                      @click=${() => store.supprimerDocument('etudiant', 'justificatifCrous')}>✕</button>
                  </div>
                </div>
              ` : html`
                <label class="doc-upload-zone" style="cursor:pointer;display:block">
                  <input type="file" style="display:none" accept=".jpg,.jpeg,.png,.pdf"
                    @change=${this._handleUpload} />
                  <span style="color:#9aa3af;font-size:0.875rem">+ Choisir un fichier — Attestation CROUS</span>
                </label>
              `}
            </div>
          ` : ''}
        </div>
        <!-- Section réductions ESIEA -->
        <div class="bourse-card">
          <div class="bourse-card-title">Bourses et réduction ESIEA :</div>
          <div class="bourse-ligne">
            <span style="font-size:0.875rem">Bourse Critères Sociaux Échelon 5 à 7</span>
            <span class="bourse-montant">
              ${b.beneficieCrous && parseInt(b.echelonCrous) >= 5 ? `${b.montantCrous}€` : '—'}
            </span>
          </div>
          <div class="bourse-reduction-titre">Réductions ESIEA :</div>
          <p class="bourse-aucune">Aucune bourse ou réduction</p>
          <hr class="fiche-section-sep"/>
          <div class="bourse-contacter">
            <span>Si vous êtes bénéficiaire d'une réduction, contactez l'administration :</span>
            <button class="q-btn btn-navy-outline" @click=${() => store.toggleChat()}>
              CONTACTER L'ADMINISTRATION
            </button>
          </div>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-student-view-scholarship-form-card', CeStudentViewScholarshipFormCard);
