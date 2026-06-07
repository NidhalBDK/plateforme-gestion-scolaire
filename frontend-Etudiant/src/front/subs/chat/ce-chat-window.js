// src/front/subs/chat/ce-chat-window.js
// Fenêtre de chat flottante entre l'étudiant et l'administration ESIEA.
// Sprint 2 : réponse simulée (setTimeout). Sprint 3 : Supabase Realtime.
// Persistance messages : store MobX (session courante).

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

export class CeChatWindow extends HTMLElement {
  constructor() { super(); this._dispose = null; }

  connectedCallback() {
this.style.cssText = 'position:fixed;bottom:1.5rem;right:1.5rem;z-index:1000;width:360px;';

    this._dispose = autorun(() => {
      // Lecture des observables DANS l'autorun pour garantir le tracking MobX
      // (la copie .slice() force la lecture de chaque élément et de la longueur).
      const ouvert = store.chatOuvert;
      const messages = store.chatMessages.slice();
      render(this._template(ouvert, messages), this);
      requestAnimationFrame(() => {
        const c = this.querySelector('#chat-messages-container');
        if (c) c.scrollTop = c.scrollHeight;
      });
    });
  }

  disconnectedCallback() {
    if (this._dispose) { this._dispose(); this._dispose = null; }
  }

  _template(ouvert, messages) {
    if (!ouvert) return html``;
    return html`
      <div>
        <div class="chat-window">
          <div class="chat-header">
            <div>
              <div class="chat-header-title">Administration ESIEA</div>
              <div class="chat-header-sub">Réponse sous 24h en jours ouvrés</div>
            </div>
            <button class="chat-close" @click=${() => store.fermerChat()} aria-label="Fermer">✕</button>
          </div>
          <div class="chat-messages" id="chat-messages-container">
            ${messages.map(msg => html`
              <div>
                <div class="chat-bubble ${msg.role === 'admin' ? 'chat-bubble-admin' : 'chat-bubble-etudiant'}">
                  ${msg.message}
                </div>
                <div class="chat-bubble-time" style="text-align:${msg.role === 'admin' ? 'left' : 'right'}">
                  ${msg.time}
                </div>
              </div>
            `)}
          </div>
          <div class="chat-input-area">
            <input class="chat-input" type="text" placeholder="Écrivez votre message..."
              .value=${store.chatInputMessage}
              @input=${(e) => store.setChatInput(e.target.value)}
              @keydown=${(e) => e.key === 'Enter' && store.envoyerMessage()} />
            <button class="chat-send-btn" @click=${() => store.envoyerMessage()} aria-label="Envoyer">➤</button>
          </div>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-chat-window', CeChatWindow);
