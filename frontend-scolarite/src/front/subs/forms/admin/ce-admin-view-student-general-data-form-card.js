// src/front/subs/forms/admin/ce-admin-view-student-general-data-form-card.js
// Carte des informations générales de l'étudiant : identité, contact, adresse.
// Éditable via modale 'infos'. Persistance : store.modifierDossier() → Supabase.

import { html, render } from 'lit-html';
import { autorun, runInAction } from 'mobx';
import { store } from '../../../store/store.js';

export class CeAdminViewStudentGeneralDataFormCard extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const d = store.dossierSelectionne;
    if (!d) return html``;
    const modal = store.modalOuverte;
    return html`
      <div class="info-card">
        <div class="info-card-title">
          Informations Générales
          <span class="info-card-subtitle">Informations personnelles de l'étudiant</span>
          <button class="btn-modifier" @click=${() => store.ouvrirModal('infos')}>MODIFIER</button>
        </div>
        <div class="info-ligne"><span>Nom</span><strong>${d.nom}</strong></div>
        <div class="info-ligne"><span>Prénom</span><strong>${d.prenom}</strong></div>
        <div class="info-ligne"><span>Date de naissance</span><strong>${d.date_naissance}</strong></div>
        <div class="info-ligne"><span>Lieu de naissance</span><strong>${d.lieu_naissance}</strong></div>
        <div class="info-ligne"><span>Email personnel</span><strong>${d.email_personnel || '—'}</strong></div>
        <div class="info-ligne"><span>Email ESIEA</span><strong>${d.email_esiea || '—'}</strong></div>
        <div class="info-ligne"><span>Téléphone</span><strong>${d.telephone || '—'}</strong></div>
        <div class="info-ligne"><span>Adresse</span>
          <strong>${d.adresse}, ${d.code_postal} ${d.ville}</strong></div>
      </div>

      <!-- Modale édition informations générales -->
      ${modal === 'infos' ? html`
        <div class="modal-overlay" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000"
          @click=${(ev) => ev.target.classList.contains('modal-overlay') && store.fermerModal()}>
          <div class="modal-box">
            <div class="modal-header">
              <span class="modal-title">Modifier les informations</span>
              <button class="modal-close" @click=${() => store.fermerModal()}>✕</button>
            </div>

            <div class="form-grid-2">
              <div class="form-group"><label>Nom</label>
                <input type="text" .value=${d.nom || ''} @input=${(e) => runInAction(() => { d.nom = e.target.value; })} /></div>
              <div class="form-group"><label>Prénom</label>
                <input type="text" .value=${d.prenom || ''} @input=${(e) => runInAction(() => { d.prenom = e.target.value; })} /></div>
            </div>

            <div class="form-grid-2">
              <div class="form-group"><label>Email personnel</label>
                <input type="email" .value=${d.email_personnel || ''} @input=${(e) => runInAction(() => { d.email_personnel = e.target.value; })} /></div>
              <div class="form-group"><label>Email ESIEA</label>
                <input type="email" .value=${d.email_esiea || ''} @input=${(e) => runInAction(() => { d.email_esiea = e.target.value; })} /></div>
            </div>

            <div class="form-grid-2">
              <div class="form-group"><label>Téléphone</label>
                <input type="tel" .value=${d.telephone || ''} @input=${(e) => runInAction(() => { d.telephone = e.target.value; })} /></div>
              <div class="form-group"><label>Date de naissance</label>
                <input type="text" .value=${d.date_naissance || ''} @input=${(e) => runInAction(() => { d.date_naissance = e.target.value; })} /></div>
            </div>

            <div class="form-group"><label>Adresse</label>
              <input type="text" .value=${d.adresse || ''} @input=${(e) => runInAction(() => { d.adresse = e.target.value; })} /></div>

            <div class="form-grid-3">
              <div class="form-group"><label>Code postal</label>
                <input type="text" .value=${d.code_postal || ''} @input=${(e) => runInAction(() => { d.code_postal = e.target.value; })} /></div>
              <div class="form-group"><label>Ville</label>
                <input type="text" .value=${d.ville || ''} @input=${(e) => runInAction(() => { d.ville = e.target.value; })} /></div>
              <div class="form-group"><label>Pays</label>
                <input type="text" .value=${d.pays || ''} @input=${(e) => runInAction(() => { d.pays = e.target.value; })} /></div>
            </div>

            <div class="modal-footer">
              <button class="q-btn btn-navy-outline" @click=${() => store.fermerModal()}>Annuler</button>
              <button class="q-btn btn-blue" @click=${async () => {
                await store.modifierDossier(d.id, {
                  nom: d.nom, prenom: d.prenom, email_personnel: d.email_personnel,
                  email_esiea: d.email_esiea, telephone: d.telephone, date_naissance: d.date_naissance,
                  adresse: d.adresse, code_postal: d.code_postal, ville: d.ville, pays: d.pays,
                });
                store.fermerModal();
              }}>SAUVEGARDER</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  }
}
customElements.define('ce-admin-view-student-general-data-form-card', CeAdminViewStudentGeneralDataFormCard);
