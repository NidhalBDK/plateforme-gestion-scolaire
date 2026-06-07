// src/front/ces/views/admin-views/ce-admin-search-view.js
// Vue liste / recherche des dossiers : compose le formulaire de recherche
// (ce-admin-view-student-search-form) puis affiche le tableau des dossiers filtrés.
// La table lit store.dossiersFiltres (computed) et reste réactive via autorun.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';
import '../../../subs/forms/admin/ce-admin-view-student-search-form.js';

export class CeAdminSearchView extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    const dossiers = store.dossiersFiltres;
    return html`
      <div class="page liste-page">
        <ce-admin-view-student-search-form></ce-admin-view-student-search-form>

        <div class="table-wrapper">
          <table class="dossiers-table">
            <thead>
              <tr>
                <th></th>
                <th># Étudiant / # Oscar</th>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Campus</th>
                <th>Programme Source</th>
                <th>Programme Cible</th>
                <th>Groupes</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${dossiers.map(d => html`
                <tr>
                  <td><input type="checkbox"/></td>
                  <td>
                    <div style="font-size:0.75rem;color:#888;line-height:1.6">
                      Agresso: ${d.agresso}<br/>
                      Oscar: ${d.oscar}<br/>
                      Étudiant ${d.numero_etudiant}
                    </div>
                  </td>
                  <td>${d.nom}</td>
                  <td>${d.prenom}</td>
                  <td>${d.campus}</td>
                  <td>${d.programme_source}</td>
                  <td>${d.programme_cible}</td>
                  <td>0</td>
                  <td>
                    <span class="badge-outline-orange">Inscription</span>
                    ${d.statut === 'refuse' ? html`<span class="badge-outline-red">Erreur de suivi</span>` : ''}
                  </td>
                  <td class="td-actions" style="vertical-align:middle">
                    <button class="btn-details-blue" @click=${() => store.ouvrirDetail(d.id)}>👁 DÉTAILS</button>
                    <button class="btn-debloquer-gold">🔓 DÉBLOQUER</button>
                    <button class="btn-more-sm">⋮</button>
                  </td>
                </tr>
              `)}
            </tbody>
          </table>
          ${dossiers.length === 0 ? html`<p style="text-align:center;color:#9aa3af;padding:2rem">Aucun dossier ne correspond aux filtres.</p>` : ''}
        </div>
      </div>
    `;
  }
}
customElements.define('ce-admin-search-view', CeAdminSearchView);
