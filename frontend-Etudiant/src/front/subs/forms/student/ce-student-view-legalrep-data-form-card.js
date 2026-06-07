// src/front/subs/forms/student/ce-student-view-legalrep-data-form-card.js
// Carte du tuteur légal — ajout/édition/suppression via modale.
// Obligatoire pour les étudiants mineurs.
// Persistance : store.sauvegarderTuteur() → IndexedDB → Supabase.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentViewLegalRepDataFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const t = store.tuteurLegal;
    const modal = store.modalOuverte;
    return html`
      <div>
        ${t ? html`
          <div class="q-card fiche-card">
            <div class="fiche-card-header">
              <span class="fiche-card-title">Tuteur / Ice légal(e)</span>
              <div class="fiche-actions">
                <button class="q-btn btn-icon btn-icon-edit"
                  @click=${() => store.ouvrirModal('tuteur')}>✎</button>
                <button class="q-btn btn-icon btn-icon-delete"
                  @click=${() => store.supprimerTuteur()}>✕</button>
              </div>
            </div>
            <p class="fiche-nom">${t.prenom} ${t.nom}</p>
            <p class="fiche-ligne">Téléphone : <strong>${t.telephone || '—'}</strong></p>
            <p class="fiche-ligne">Email : <strong>${t.email || '—'}</strong></p>
          </div>
        ` : html`
          <div style="text-align:right">
            <button class="q-btn btn-navy-outline"
              @click=${() => store.ouvrirModal('tuteur')}>
              + AJOUTER UN TUTEUR/ICE LÉGAL(E)
            </button>
            <p style="font-size:0.8rem;color:#9aa3af;margin-top:0.5rem">
              Pour les étudiants mineurs, un tuteur/ice est obligatoire
            </p>
          </div>
        `}
      </div>

      <!-- Modale ajout / édition tuteur légal -->
      ${modal === 'tuteur' ? html`
        <div class="modal-overlay" @click=${(ev) => ev.target.classList.contains('modal-overlay') && store.fermerModal()}>
          <div class="modal-box">
            <div class="modal-header">
              <span class="modal-title">Tuteur / Tutrice légal(e)</span>
              <button class="modal-close" @click=${() => store.fermerModal()}>✕</button>
            </div>

            ${(() => {
              const tu = store.tuteurLegal || { civilite: 'M.', prenom: '', nom: '', telephone: '', email: '' };
              return html`
                <div class="radio-group" style="margin-bottom:1rem">
                  <label class="radio-label">
                    <input type="radio" name="tut-civ" value="M." ?checked=${tu.civilite === 'M.'}
                      @change=${() => { tu.civilite = 'M.'; }} /> Monsieur
                  </label>
                  <label class="radio-label">
                    <input type="radio" name="tut-civ" value="Mme" ?checked=${tu.civilite === 'Mme'}
                      @change=${() => { tu.civilite = 'Mme'; }} /> Madame
                  </label>
                </div>

                <div class="form-grid-2">
                  <div class="q-field form-group">
                    <label>Prénom *</label>
                    <input type="text" .value=${tu.prenom} @input=${(ev) => { tu.prenom = ev.target.value; }} />
                  </div>
                  <div class="q-field form-group">
                    <label>Nom *</label>
                    <input type="text" .value=${tu.nom} @input=${(ev) => { tu.nom = ev.target.value; }} />
                  </div>
                </div>

                <div class="form-grid-2">
                  <div class="q-field form-group">
                    <label>Téléphone</label>
                    <input type="tel" .value=${tu.telephone} @input=${(ev) => { tu.telephone = ev.target.value; }} />
                  </div>
                  <div class="q-field form-group">
                    <label>Email</label>
                    <input type="email" .value=${tu.email} @input=${(ev) => { tu.email = ev.target.value; }} />
                  </div>
                </div>

                <div class="modal-footer">
                  <button class="q-btn btn-navy-outline" @click=${() => store.fermerModal()}>Annuler</button>
                  <button class="q-btn btn-blue" @click=${() => store.sauvegarderTuteur({ ...tu })}>SAUVEGARDER</button>
                </div>
              `;
            })()}
          </div>
        </div>
      ` : ''}
    `;
  }
}
customElements.define('ce-student-view-legalrep-data-form-card', CeStudentViewLegalRepDataFormCard);
