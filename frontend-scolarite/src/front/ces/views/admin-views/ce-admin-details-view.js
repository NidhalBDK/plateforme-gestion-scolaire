// src/front/ces/views/admin-views/ce-admin-details-view.js
// Conteneur de la vue détail d'un dossier : en-tête (nom + actions),
// barre de résumé (statut/étape/paiement/bourses/docs) et zone d'onglet.
// Monte la sous-vue correspondant à store.activeTab.
// La barre d'onglets elle-même est le composant ce-admin-selected-student-view-detail-nav-bar.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';
import '../../../subs/nav/ce-admin-selected-student-view-detail-nav-bar.js';
import '../../../subs/chat/ce-admin-chat-panel.js';
import './ce-admin-selected-student-registration-data-view.js';
import './ce-admin-selected-student-profile-data-view.js';
import './ce-admin-selected-student-documents-view.js';

// Onglet Comptabilité : rendu inline (pas de form-card dédié au barème).
function ongletCompta(d) {
  return html`
    <div class="onglet-grid">
      <div class="info-card">
        <div class="info-card-title">Paiement</div>
        <div class="info-ligne"><span>Réglé</span><strong>${(d.a_paye || 0).toLocaleString('fr-FR')} €</strong></div>
        <div class="info-ligne"><span>Total dû</span><strong>${(d.total_payer || 0).toLocaleString('fr-FR')} €</strong></div>
        <div class="info-ligne"><span>Reste à payer</span>
          <strong class="${d.a_paye < d.total_payer ? 'text-danger' : 'text-success'}">
            ${(d.total_payer - d.a_paye).toLocaleString('fr-FR')} €
          </strong></div>
      </div>
      <div class="info-card">
        <div class="info-card-title">Bourse CROUS</div>
        <div class="info-ligne"><span>Boursier CROUS</span><strong>${d.boursier_crous ? 'Oui' : 'Non'}</strong></div>
        ${d.boursier_crous && d.montant_bourse ? html`
          <div class="info-ligne"><span>Montant bourse</span><strong>${d.montant_bourse.toLocaleString('fr-FR')} € / an</strong></div>
        ` : ''}
      </div>
      <div class="info-card">
        <div class="info-card-title">Réductions ESIEA</div>
        <p class="doc-vide">Aucune réduction enregistrée.</p>
      </div>
    </div>
  `;
}

export class CeAdminDetailsView extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _sousVue() {
    const d = store.dossierSelectionne;
    switch (store.activeTab) {
      case 'inscription': return html`<ce-admin-selected-student-registration-data-view></ce-admin-selected-student-registration-data-view>`;
      case 'infos':       return html`<ce-admin-selected-student-profile-data-view></ce-admin-selected-student-profile-data-view>`;
      case 'compta':      return ongletCompta(d);
      case 'documents':   return html`<ce-admin-selected-student-documents-view></ce-admin-selected-student-documents-view>`;
      default:            return html``;
    }
  }

  _template() {
    const d = store.dossierSelectionne;
    if (!d) {
      return html`
        <div class="page">
          <p>Dossier introuvable.</p>
          <button class="q-btn btn-sm" @click=${() => store.allerPage('liste')}>← Retour à la liste</button>
        </div>`;
    }

    const totalDocs =
      (d.documents_liste?.enAttente?.length || 0) +
      (d.documents_liste?.valide?.length || 0) +
      (d.documents_liste?.refuse?.length || 0);

    return html`
      <div class="page detail-page">

        <div class="detail-header-bar">
          <div class="detail-header-name">
            <h1 class="detail-nom">${d.prenom} ${d.nom}</h1>
            <div class="detail-header-badges">
              <span class="badge-pill badge-pill-grey">Non renseigné · Non renseigné</span>
              <span class="badge-pill badge-pill-orange">🔄 Facturation automatique</span>
            </div>
          </div>
          <div class="detail-header-actions">
            <button class="btn-bloquer">BLOQUER ▾</button>
            <button class="btn-demissionner" @click=${() => { if (confirm('Démissionner ce dossier ?')) alert('Action sprint 3'); }}>DÉMISSIONNER</button>
            <button class="btn-more">⋯</button>
          </div>
        </div>

        <!-- Barre de résumé -->
        <div class="detail-statuts-bar">
          <div class="detail-statut-item ${d.statut === 'refuse' ? 'is-error' : ''}">
            <div class="detail-statut-label">Statut</div>
            <div class="detail-statut-val ${d.statut === 'en_attente' ? 'val-attente' : d.statut === 'valide' ? 'val-valide' : 'val-refuse'}">
              ${d.statut === 'en_attente' ? 'En attente' : d.statut === 'valide' ? 'Validé' : 'Erreur de suivi'}
            </div>
          </div>
          <div class="detail-statut-item">
            <div class="detail-statut-label">Étape</div>
            <div class="detail-statut-val">${d.etape} / ${d.etape_total}</div>
          </div>
          <div class="detail-statut-item">
            <div class="detail-statut-label">A payé</div>
            <div class="detail-statut-val">${(d.a_paye || 0).toLocaleString('fr-FR')} € / ${(d.total_payer || 0).toLocaleString('fr-FR')}</div>
          </div>
          <div class="detail-statut-item">
            <div class="detail-statut-label">Bourses</div>
            <div class="detail-statut-val">${d.montant_bourse ? d.montant_bourse.toLocaleString('fr-FR') + ' €' : '0€'}</div>
          </div>
          <div class="detail-statut-item">
            <div class="detail-statut-label">Documents</div>
            <div class="detail-statut-val">${totalDocs}</div>
          </div>
          <div class="detail-statut-comments">
            <button class="btn-link" @click=${() => store.ouvrirChat()}>💬 Messagerie étudiant</button>
          </div>
        </div>

        <!-- Barre d'onglets (custom element) -->
        <ce-admin-selected-student-view-detail-nav-bar></ce-admin-selected-student-view-detail-nav-bar>

        <!-- Contenu de l'onglet actif -->
        <div class="tab-content" role="tabpanel">
          ${this._sousVue()}
        </div>

        <div style="margin-top:2rem">
          <button class="breadcrumb-link" @click=${() => store.allerPage('liste')}>← Retour à la liste des dossiers</button>
        </div>
      </div>

      <!-- Panneau de chat Realtime -->
      <ce-admin-chat-panel></ce-admin-chat-panel>
    `;
  }
}
customElements.define('ce-admin-details-view', CeAdminDetailsView);
