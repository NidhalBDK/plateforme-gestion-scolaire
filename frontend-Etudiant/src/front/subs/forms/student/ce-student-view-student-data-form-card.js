// src/front/subs/forms/student/ce-student-view-student-data-form-card.js
// Carte affichant les données personnelles de l'étudiant en lecture seule.
// Le bouton Modifier ouvre la modale d'édition via store.ouvrirModal('etudiant').
// Persistance : store.sauvegarderEtudiant() → IndexedDB → Supabase.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentViewStudentDataFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const e = store.etudiant;
    const modal = store.modalOuverte;
    return html`
      <div class="q-card fiche-card">
        <div class="fiche-card-header">
          <span class="fiche-card-title">Étudiant</span>
          <div class="fiche-actions">
            <button class="q-btn btn-icon btn-icon-edit" title="Modifier"
              @click=${() => store.ouvrirModal('etudiant')}>✎</button>
          </div>
        </div>
        <p class="fiche-nom">${e.civilite} ${e.nomUsage} ${e.prenom}</p>
        <p class="fiche-ligne">Date de naissance : <strong>${e.dateNaissance || '—'}</strong></p>
        <p class="fiche-ligne">Lieu de naissance : <strong>${e.communeNaissance || '—'}</strong></p>
        <p class="fiche-ligne">Nationalité : <strong>${e.nationalite}</strong></p>
        <p class="fiche-ligne">N° sécurité sociale : <strong>${e.numSecuSociale || '—'}</strong></p>
        <hr class="fiche-section-sep"/>
        <p class="fiche-ligne">Adresse : <strong>${e.adresse || '—'}</strong></p>
        <p class="fiche-ligne">Code postal / Ville : <strong>${e.codePostal} ${e.ville}</strong></p>
        <p class="fiche-ligne">Mobile : <strong>${e.telephoneMobile || '—'}</strong></p>
        <p class="fiche-ligne">Email : <strong>${e.emailPersonnel || '—'}</strong></p>
        <hr class="fiche-section-sep"/>
        <p class="fiche-ligne">Conditionné VISA : <strong>${e.conditionneVisa ? 'Oui' : 'Non'}</strong></p>
        <p class="fiche-ligne">Participe au paiement : <strong>${e.participePaiement ? 'Oui' : 'Non'}</strong></p>
      </div>

      <!-- Modale édition des données étudiant -->
      ${modal === 'etudiant' ? html`
        <div class="modal-overlay" @click=${(ev) => ev.target.classList.contains('modal-overlay') && store.fermerModal()}>
          <div class="modal-box">
            <div class="modal-header">
              <span class="modal-title">${e.prenom} ${e.nomUsage}</span>
              <button class="modal-close" @click=${() => store.fermerModal()}>✕</button>
            </div>

            <div class="form-section-title">Informations personnelles</div>

            <div class="radio-group" style="margin-bottom:1rem">
              <label class="radio-label">
                <input type="radio" name="civilite" value="M." ?checked=${e.civilite === 'M.'} @change=${() => store.setEtudiant('civilite', 'M.')} />
                Monsieur
              </label>
              <label class="radio-label">
                <input type="radio" name="civilite" value="Mme" ?checked=${e.civilite === 'Mme'} @change=${() => store.setEtudiant('civilite', 'Mme')} />
                Madame
              </label>
            </div>

            <div class="form-grid-2">
              <div class="q-field form-group">
                <label>Prénom *</label>
                <input type="text" .value=${e.prenom} @input=${(ev) => store.setEtudiant('prenom', ev.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Nom d'usage *</label>
                <input type="text" .value=${e.nomUsage} @input=${(ev) => store.setEtudiant('nomUsage', ev.target.value)} />
              </div>
            </div>

            <div class="form-grid-3">
              <div class="q-field form-group">
                <label>Date de naissance *</label>
                <input type="date" .value=${e.dateNaissance} @input=${(ev) => store.setEtudiant('dateNaissance', ev.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Commune de naissance *</label>
                <input type="text" .value=${e.communeNaissance} @input=${(ev) => store.setEtudiant('communeNaissance', ev.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Code postal *</label>
                <input type="text" .value=${e.codePostalNaissance} @input=${(ev) => store.setEtudiant('codePostalNaissance', ev.target.value)} />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="q-field form-group">
                <label>Nationalité *</label>
                <input type="text" .value=${e.nationalite} @input=${(ev) => store.setEtudiant('nationalite', ev.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>N° sécurité sociale</label>
                <input type="text" .value=${e.numSecuSociale} @input=${(ev) => store.setEtudiant('numSecuSociale', ev.target.value)} />
              </div>
            </div>

            <div class="q-field form-group">
              <label>Inscription conditionnée à l'obtention d'un VISA ?</label>
              <div class="radio-group">
                <label class="radio-label"><input type="radio" name="visa" ?checked=${!e.conditionneVisa} @change=${() => store.setEtudiant('conditionneVisa', false)} /> Non</label>
                <label class="radio-label"><input type="radio" name="visa" ?checked=${e.conditionneVisa} @change=${() => store.setEtudiant('conditionneVisa', true)} /> Oui</label>
              </div>
            </div>

            <div class="q-field form-group">
              <label>Participe en partie ou en totalité au paiement des frais de scolarité</label>
              <div class="radio-group">
                <label class="radio-label"><input type="radio" name="paiement" ?checked=${!e.participePaiement} @change=${() => store.setEtudiant('participePaiement', false)} /> Non</label>
                <label class="radio-label"><input type="radio" name="paiement" ?checked=${e.participePaiement} @change=${() => store.setEtudiant('participePaiement', true)} /> Oui</label>
              </div>
            </div>

            <div class="form-section-title">Coordonnées</div>

            <div class="form-grid-2">
              <div class="q-field form-group">
                <label>Téléphone mobile *</label>
                <input type="tel" .value=${e.telephoneMobile} @input=${(ev) => store.setEtudiant('telephoneMobile', ev.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Téléphone fixe</label>
                <input type="tel" .value=${e.telephoneFixe} @input=${(ev) => store.setEtudiant('telephoneFixe', ev.target.value)} />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="q-field form-group">
                <label>Email personnel *</label>
                <input type="email" .value=${e.emailPersonnel} @input=${(ev) => store.setEtudiant('emailPersonnel', ev.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Email ESIEA</label>
                <input type="email" .value=${e.emailEsiea} @input=${(ev) => store.setEtudiant('emailEsiea', ev.target.value)} />
              </div>
            </div>

            <div class="q-field form-group">
              <label>Adresse *</label>
              <input type="text" .value=${e.adresse} @input=${(ev) => store.setEtudiant('adresse', ev.target.value)} />
            </div>

            <div class="q-field form-group">
              <label>Complément d'adresse</label>
              <input type="text" .value=${e.complementAdresse} @input=${(ev) => store.setEtudiant('complementAdresse', ev.target.value)} />
            </div>

            <div class="form-grid-3">
              <div class="q-field form-group">
                <label>Code postal *</label>
                <input type="text" .value=${e.codePostal} @input=${(ev) => store.setEtudiant('codePostal', ev.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Ville *</label>
                <input type="text" .value=${e.ville} @input=${(ev) => store.setEtudiant('ville', ev.target.value)} />
              </div>
              <div class="q-field form-group">
                <label>Pays *</label>
                <input type="text" .value=${e.pays} @input=${(ev) => store.setEtudiant('pays', ev.target.value)} />
              </div>
            </div>

            <div class="modal-footer">
              <button class="q-btn btn-navy-outline" @click=${() => store.fermerModal()}>Annuler</button>
              <button class="q-btn btn-blue" @click=${() => store.sauvegarderEtudiant()}>SAUVEGARDER</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  }
}
customElements.define('ce-student-view-student-data-form-card', CeStudentViewStudentDataFormCard);
