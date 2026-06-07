// src/front/subs/forms/admin/ce-admin-view-student-search-form.js
// Barre de recherche + filtres principaux + 11 checkboxes avancées.
// Tous les filtres sont branchés sur le store via setSearch/setFilter/toggleFiltreAvance.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

const FILTRES_AVANCES = [
  { label: 'Afficher les exclus',                              prop: 'afficherExclus'                },
  { label: 'Afficher les blocages admin',                      prop: 'afficherBlocagesAdmin'          },
  { label: 'Afficher les blocages cursus',                     prop: 'afficherBlocagesCursus'         },
  { label: 'Afficher les blocages financiers',                 prop: 'afficherBlocagesFin'            },
  { label: 'Afficher les blocages apprentissage',              prop: 'afficherBlocagesApprentissage'  },
  { label: 'Afficher les attentes scolarité',                  prop: 'afficherAttentesScolarite'      },
  { label: 'Afficher les attentes de lancement',               prop: 'afficherAttentesLancement'      },
  { label: "Afficher les étudiants sans BAC",                  prop: 'afficherSansBac'                },
  { label: "Afficher les étudiants sans VISA",                 prop: 'afficherSansVisa'               },
  { label: 'Afficher les démissionnaires',                     prop: 'afficherDemissionnaires'        },
  { label: 'Afficher les étudiants en attente de VISA',        prop: 'afficherAttenteVisa'            },
];

export class CeAdminViewStudentSearchForm extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() { this._dispose = autorun(() => render(this._template(), this)); }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template() {
    return html`
      <div>
        <div class="filtres-top">
          <div class="filter-input-wrap">
            <span class="filter-icon">🔍</span>
            <input class="filter-input" type="search" placeholder="Rechercher..."
              .value=${store.searchQuery}
              @input=${(e) => store.setSearch(e.target.value)} />
          </div>
          <select class="filter-select" @change=${(e) => store.setFilterCampus(e.target.value)}>
            <option value="">Campus</option>
            <option value="Paris">Paris</option>
            <option value="Laval">Laval</option>
          </select>
          <select class="filter-select" @change=${(e) => store.setFilterProgSrc(e.target.value)}>
            <option value="">Programme Source</option>
            <option value="SCOL_INTECH_S04_S">SCOL_INTECH_S04_S</option>
            <option value="SCOL_ESBA_2A_FISE">SCOL_ESBA_2A_FISE</option>
            <option value="SCOL_INTECH_S06_S">SCOL_INTECH_S06_S</option>
            <option value="SCOL_ESBA_1A_FISA">SCOL_ESBA_1A_FISA</option>
          </select>
          <select class="filter-select" @change=${(e) => store.setFilterProgCible(e.target.value)}>
            <option value="">Programme Cible</option>
            <option value="Programme Ingénieur 1ère Année">Ingénieur 1ère Année</option>
            <option value="Programme Ingénieur 2ème Année">Ingénieur 2ème Année</option>
            <option value="Programme Ingénieur 3ème Année">Ingénieur 3ème Année</option>
            <option value="Programme Ingénieur 5ème Année">Ingénieur 5ème Année</option>
          </select>
          <button class="btn-effacer-filtres" @click=${() => store.effacerFiltres()}>
            EFFACER LES FILTRES
          </button>
        </div>
        <div class="filtres-checkboxes">
          ${FILTRES_AVANCES.map(({ label, prop }) => html`
            <label>
              <input type="checkbox" .checked=${store[prop]}
                @change=${() => store.toggleFiltreAvance(prop)} />
              ${label}
            </label>
          `)}
        </div>
      </div>
    `;
  }
}
customElements.define('ce-admin-view-student-search-form', CeAdminViewStudentSearchForm);
