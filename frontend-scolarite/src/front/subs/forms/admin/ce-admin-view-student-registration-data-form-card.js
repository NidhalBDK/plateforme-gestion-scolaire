// src/front/subs/forms/admin/ce-admin-view-student-registration-data-form-card.js
// Carte « Inscription » : campus, programmes, boursier, visa + actions de statut.
// Bouton MODIFIER → modale d'édition. Boutons Valider/Refuser → store.changerStatut.
// Persistance : store.modifierDossier / changerStatut → état local puis Supabase.

import { html, render } from 'lit-html';
import { autorun, runInAction } from 'mobx';
import { store } from '../../../store/store.js';

export class CeAdminViewStudentRegistrationDataFormCard extends HTMLElement {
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
          Inscription
          <span class="info-card-subtitle">Informations d'inscription et réinscription de l'étudiant</span>
          <button class="btn-modifier" @click=${() => store.ouvrirModal('inscription')}>MODIFIER</button>
        </div>
        <div class="info-ligne"><span>Campus</span><strong>${d.campus}</strong></div>
        <div class="info-ligne"><span>Programme Source</span><strong>${d.programme_source} <span class="info-link-icon">🔗</span></strong></div>
        <div class="info-ligne"><span>Programme Cible</span><strong>${d.programme_cible}</strong></div>
        <div class="info-ligne"><span>Spécialité</span><strong>${d.specialite || '—'}</strong></div>
        <div class="info-ligne"><span>Double Diplôme</span><strong>Non</strong></div>
        <div class="info-ligne"><span>Demandeur de VISA</span><strong>Non</strong></div>
        <div class="info-ligne"><span>Boursier CROUS</span><strong>${d.boursier_crous ? 'Oui' : 'Non boursier'}</strong></div>
        <div class="info-ligne"><span>CyEC</span><strong>Non renseignée</strong></div>

        <div style="margin-top:1rem">
          <div class="info-card-title">Documents d'inscription</div>
          <button class="btn-export btn-export-navy" style="font-size:0.78rem">📄 CERTIFICAT D'INSCRIPTION</button>
        </div>

        <!-- Actions de validation du dossier -->
        <div class="detail-statut-actions" style="margin-top:1rem">
          ${d.statut !== 'valide' ? html`
            <button class="q-btn btn-valider" @click=${() => store.changerStatut(d.id, 'valide')}>✅ Valider le dossier</button>` : ''}
          ${d.statut !== 'refuse' ? html`
            <button class="q-btn btn-refuser" @click=${() => store.changerStatut(d.id, 'refuse')}>❌ Refuser le dossier</button>` : ''}
          ${d.statut !== 'en_attente' ? html`
            <button class="q-btn btn-attente" @click=${() => store.changerStatut(d.id, 'en_attente')}>⏳ Remettre en attente</button>` : ''}
        </div>
      </div>

      <!-- Modale édition inscription -->
      ${modal === 'inscription' ? html`
        <div class="modal-overlay" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000"
          @click=${(ev) => ev.target.classList.contains('modal-overlay') && store.fermerModal()}>
          <div class="modal-box">
            <div class="modal-header">
              <span class="modal-title">Modifier l'inscription</span>
              <button class="modal-close" @click=${() => store.fermerModal()}>✕</button>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label>Campus</label>
                <select @change=${(e) => runInAction(() => { d.campus = e.target.value; })}>
                  <option value="Paris" ?selected=${d.campus === 'Paris'}>Paris</option>
                  <option value="Laval" ?selected=${d.campus === 'Laval'}>Laval</option>
                </select>
              </div>
              <div class="form-group">
                <label>Boursier CROUS</label>
                <select @change=${(e) => runInAction(() => { d.boursier_crous = e.target.value === 'true'; })}>
                  <option value="false" ?selected=${!d.boursier_crous}>Non boursier</option>
                  <option value="true"  ?selected=${d.boursier_crous}>Oui</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Programme Source</label>
              <select @change=${(e) => runInAction(() => { d.programme_source = e.target.value; })}>
                <option value="SCOL_INTECH_S04_S" ?selected=${d.programme_source === 'SCOL_INTECH_S04_S'}>SCOL_INTECH_S04_S</option>
                <option value="SCOL_ESBA_2A_FISE" ?selected=${d.programme_source === 'SCOL_ESBA_2A_FISE'}>SCOL_ESBA_2A_FISE</option>
                <option value="SCOL_INTECH_S06_S" ?selected=${d.programme_source === 'SCOL_INTECH_S06_S'}>SCOL_INTECH_S06_S</option>
                <option value="SCOL_ESBA_1A_FISA" ?selected=${d.programme_source === 'SCOL_ESBA_1A_FISA'}>SCOL_ESBA_1A_FISA</option>
              </select>
            </div>

            <div class="form-group">
              <label>Programme Cible</label>
              <select @change=${(e) => runInAction(() => { d.programme_cible = e.target.value; })}>
                <option value="Programme Ingénieur 1ère Année" ?selected=${d.programme_cible === 'Programme Ingénieur 1ère Année'}>Ingénieur 1ère Année</option>
                <option value="Programme Ingénieur 2ème Année" ?selected=${d.programme_cible === 'Programme Ingénieur 2ème Année'}>Ingénieur 2ème Année</option>
                <option value="Programme Ingénieur 3ème Année" ?selected=${d.programme_cible === 'Programme Ingénieur 3ème Année'}>Ingénieur 3ème Année</option>
                <option value="Programme Ingénieur 4ème Année" ?selected=${d.programme_cible === 'Programme Ingénieur 4ème Année'}>Ingénieur 4ème Année</option>
                <option value="Programme Ingénieur 5ème Année" ?selected=${d.programme_cible === 'Programme Ingénieur 5ème Année'}>Ingénieur 5ème Année</option>
              </select>
            </div>

            <div class="modal-footer">
              <button class="q-btn btn-navy-outline" @click=${() => store.fermerModal()}>Annuler</button>
              <button class="q-btn btn-blue" @click=${async () => {
                await store.modifierDossier(d.id, {
                  campus: d.campus, programme_source: d.programme_source,
                  programme_cible: d.programme_cible, boursier_crous: d.boursier_crous,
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
customElements.define('ce-admin-view-student-registration-data-form-card', CeAdminViewStudentRegistrationDataFormCard);
