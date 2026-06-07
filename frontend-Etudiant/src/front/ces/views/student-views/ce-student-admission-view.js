// src/front/ces/views/student-views/ce-student-admission-view.js
// Vue étudiant — Admission — présentation du programme et documents à préparer.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../../store/store.js';

export class CeStudentAdmissionView extends HTMLElement {
  constructor() { super(); this._dispose = null; }

  connectedCallback() {
    this._dispose = autorun(() => render(this._template(), this));
  }

  disconnectedCallback() {
    if (this._dispose) { this._dispose(); this._dispose = null; }
  }

  _template() {
    return html`
      <div class="esiea-page">
        <h1 class="esiea-page-title">Admission</h1>

        <div class="esiea-card">
          <h2 class="esiea-card-title" style="text-align:center">Prochain programme</h2>
          <div class="programme-info">
            <p style="margin-bottom:0.5rem;font-size:0.875rem;color:#5a6a7e">Vous vous inscrivez en :</p>
            <p><a href="#">Programme Ingénieur 3ème Année</a></p>
            <p style="font-size:0.875rem;color:#5a6a7e">sur le <strong>campus de Paris</strong>.</p>
          </div>

          <div class="alert-orange">
            <p>Avant de démarrer cette procédure, préparez les documents suivants :</p>
            <ul>
              <li>Vos coordonnées et celles de vos répondants financiers</li>
              <li>Documents attestant de votre identité</li>
              <li>Bulletins et diplômes de votre parcours scolaire</li>
              <li>Attestation de paiement de la CVEC</li>
              <li>Un moyen de paiement pour l'acompte</li>
            </ul>
          </div>

          <div style="text-align:center;margin-top:1rem">
            <button class="q-btn btn-navy-outline" @click=${() => store.toggleChat()}>
              CONTACTER
            </button>
          </div>
        </div>

        <ce-student-views-bottom-previous-next-bar show-prev="false"></ce-student-views-bottom-previous-next-bar>
      </div>
    `;
  }
}
customElements.define('ce-student-admission-view', CeStudentAdmissionView); 