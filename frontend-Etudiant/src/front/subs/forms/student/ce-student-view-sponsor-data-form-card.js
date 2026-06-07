// src/front/subs/forms/student/ce-student-view-sponsor-data-form-card.js
// Liste des responsables financiers avec ajout/édition/suppression.
// Chaque responsable est géré via modale dans le store.
// Persistance : store.ajouterResponsable/modifierResponsable() → IndexedDB → Supabase.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentViewSponsorDataFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const modal = store.modalOuverte;
    const idx = store.indexResponsableEdit; // null = ajout, nombre = édition
    return html`
      <div style="display:flex;flex-direction:column;gap:1rem">
        ${store.responsables.map((r, i) => html`
          <div class="q-card fiche-card">
            <div class="fiche-card-header">
              <span class="fiche-card-title">Responsable financier/ière</span>
              <div class="fiche-actions">
                <button class="q-btn btn-icon btn-icon-edit" @click=${() => {
                  store.resetFormResponsable(store.responsables[i]);
                  store.ouvrirModal('responsable', i);
                }}>✎</button>
                <button class="q-btn btn-icon btn-icon-delete"
                  @click=${() => store.supprimerResponsable(i)}>✕</button>
              </div>
            </div>
            <p class="fiche-nom">${r.civilite} ${r.nom} ${r.prenom}</p>
            <p class="fiche-ligne">Lien de parenté : <strong>${r.lienParente}</strong></p>
            <p class="fiche-ligne">Profession : <strong>${r.profession}</strong></p>
            <p class="fiche-ligne">Mobile : <strong>${r.mobile}</strong></p>
            <p class="fiche-ligne">Email : <strong>${r.email}</strong></p>
          </div>
        `)}
        <div style="text-align:center">
          <button class="q-btn btn-navy-outline" @click=${() => {
            store.resetFormResponsable();
            store.ouvrirModal('responsable', null);
          }}>+ AJOUTER UN RESPONSABLE FINANCIER</button>
        </div>
      </div>

      <!-- Modale ajout / édition responsable financier (idx null = création) -->
      ${modal === 'responsable' ? html`
        <div class="modal-overlay" @click=${(ev) => ev.target.classList.contains('modal-overlay') && store.fermerModal()}>
          <div class="modal-box">
            <div class="modal-header">
              <span class="modal-title">Responsable financier/ière</span>
              <button class="modal-close" @click=${() => store.fermerModal()}>✕</button>
            </div>

            <div class="radio-group" style="margin-bottom:1rem">
              <label class="radio-label"><input type="radio" name="resp-civ" value="M." ?checked=${store.formResponsable.civilite === 'M.'} @change=${() => store.setFormResponsable('civilite', 'M.')} /> Monsieur</label>
              <label class="radio-label"><input type="radio" name="resp-civ" value="Mme" ?checked=${store.formResponsable.civilite === 'Mme'} @change=${() => store.setFormResponsable('civilite', 'Mme')} /> Madame</label>
            </div>

            <div class="form-grid-2">
              <div class="q-field form-group">
                <label>Prénom *</label>
                <input type="text" .value=${store.formResponsable.prenom} @input=${(e) => store.setFormResponsable('prenom', e.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Nom *</label>
                <input type="text" .value=${store.formResponsable.nom} @input=${(e) => store.setFormResponsable('nom', e.target.value)} />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="q-field form-group">
                <label>Lien de parenté</label>
                <select @change=${(e) => store.setFormResponsable('lienParente', e.target.value)}>
                  ${['Parent', 'Tuteur légal', 'Employeur', 'Autre'].map(opt => html`<option value=${opt} ?selected=${store.formResponsable.lienParente === opt}>${opt}</option>`)}
                </select>
              </div>
              <div class="q-field form-group">
                <label>Profession</label>
                <input type="text" .value=${store.formResponsable.profession} @input=${(e) => store.setFormResponsable('profession', e.target.value)} />
              </div>
            </div>

            <div class="q-field form-group">
              <label>Adresse *</label>
              <input type="text" .value=${store.formResponsable.adresse} @input=${(e) => store.setFormResponsable('adresse', e.target.value)} />
            </div>

            <div class="form-grid-3">
              <div class="q-field form-group">
                <label>Code postal *</label>
                <input type="text" .value=${store.formResponsable.codePostal} @input=${(e) => store.setFormResponsable('codePostal', e.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Ville *</label>
                <input type="text" .value=${store.formResponsable.ville} @input=${(e) => store.setFormResponsable('ville', e.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Pays *</label>
                <input type="text" .value=${store.formResponsable.pays} @input=${(e) => store.setFormResponsable('pays', e.target.value)} />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="q-field form-group">
                <label>Mobile *</label>
                <input type="tel" .value=${store.formResponsable.mobile} @input=${(e) => store.setFormResponsable('mobile', e.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Email *</label>
                <input type="email" .value=${store.formResponsable.email} @input=${(e) => store.setFormResponsable('email', e.target.value)} />
              </div>
            </div>

            <div class="modal-footer">
              <button class="q-btn btn-navy-outline" @click=${() => store.fermerModal()}>Annuler</button>
              <button class="q-btn btn-blue" @click=${() => {
                if (idx !== null) store.modifierResponsable(idx, store.formResponsable);
                else store.ajouterResponsable(store.formResponsable);
                store.fermerModal();
              }}>SAUVEGARDER</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  }
}
customElements.define('ce-student-view-sponsor-data-form-card', CeStudentViewSponsorDataFormCard);
