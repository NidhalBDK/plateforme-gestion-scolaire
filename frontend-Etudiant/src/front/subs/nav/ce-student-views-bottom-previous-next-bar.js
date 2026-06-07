import { html, render } from 'lit-html';
import { store } from '../../store/store.js';

export class CeStudentViewsBottomPreviousNextBar extends HTMLElement {
  connectedCallback() { render(this._template(), this); }

  // attributs : show-prev, show-next, label-next
  get showPrev()  { return this.getAttribute('show-prev')  !== 'false'; }
  get showNext()  { return this.getAttribute('show-next')  !== 'false'; }
  get labelNext() { return this.getAttribute('label-next') || 'ÉTAPE SUIVANTE'; }

  _template() {
    return html`
      <div class="esiea-nav-btns">
        ${this.showPrev ? html`
          <button class="q-btn btn-orange-outline"
            @click=${() => store.etapePrecedente()}>← ÉTAPE PRÉCÉDENTE</button>
        ` : html`<span></span>`}
        ${this.showNext ? html`
          <button class="q-btn btn-orange"
            @click=${() => store.etapeSuivante()}>${this.labelNext} →</button>
        ` : ''}
      </div>
      <p class="esiea-footer-text">
        Pour toute aide : <a href="mailto:app-inscription@esiea.fr">app-inscription@esiea.fr</a>
      </p>
    `;
  }
}
customElements.define('ce-student-views-bottom-previous-next-bar', CeStudentViewsBottomPreviousNextBar);