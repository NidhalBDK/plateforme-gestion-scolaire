// src/front/subs/chat/ce-admin-chat-panel.js
// Panneau de chat côté administration (Supabase Realtime).
// L'agent échange en temps réel avec l'étudiant du dossier sélectionné.

import { html, render } from 'lit-html';
import { autorun } from 'mobx';
import { store } from '../../store/store.js';

export class CeAdminChatPanel extends HTMLElement {
  constructor() { super(); this._dispose = null; }
  connectedCallback() {
    this._dispose = autorun(() => {
      const ouvert = store.chatOuvert;
      const messages = store.chatMessages.slice();
      render(this._template(ouvert, messages), this);
      requestAnimationFrame(() => {
        const c = this.querySelector('#admin-chat-messages');
        if (c) c.scrollTop = c.scrollHeight;
      });
    });
  }
  disconnectedCallback() { if (this._dispose) { this._dispose(); this._dispose = null; } }

  _template(ouvert, messages) {
    if (!ouvert) return html``;
    return html`
      <div class="chat-overlay" style="position:fixed;bottom:1.5rem;right:1.5rem;z-index:1000;width:360px;max-width:calc(100vw - 2rem)">
        <div class="chat-window" style="background:#fff;border-radius:12px;box-shadow:0 8px 40px rgba(0,0,0,0.2);display:flex;flex-direction:column;overflow:hidden;max-height:500px">
          <div class="chat-header" style="background:#1a2e4a;color:#fff;padding:1rem;display:flex;justify-content:space-between;align-items:center">
            <div>
              <div class="chat-header-title" style="font-weight:700">Étudiant — ${store.dossierSelectionne?.prenom || ''} ${store.dossierSelectionne?.nom || ''}</div>
              <div class="chat-header-sub" style="font-size:0.75rem;opacity:0.8">Messagerie temps réel</div>
            </div>
            <button class="chat-close" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer"
              @click=${() => store.fermerChatAdmin()}>✕</button>
          </div>
          <div class="chat-messages" id="admin-chat-messages" style="flex:1;overflow-y:auto;padding:1rem;display:flex;flex-direction:column;gap:0.5rem;min-height:200px">
            ${messages.length === 0
              ? html`<p style="color:#9aa3af;text-align:center;font-size:0.85rem">Aucun message pour ce dossier.</p>`
              : messages.map(m => html`
                <div>
                  <div class="chat-bubble ${m.role === 'admin' ? 'chat-bubble-admin' : 'chat-bubble-etudiant'}"
                    style="padding:0.5rem 0.75rem;border-radius:10px;max-width:80%;font-size:0.875rem;
                           ${m.role === 'admin'
                             ? 'background:#2196f3;color:#fff;margin-left:auto'
                             : 'background:#eef1f5;color:#1a2e4a'}">
                    ${m.message}
                  </div>
                  <div style="font-size:0.7rem;color:#9aa3af;text-align:${m.role === 'admin' ? 'right' : 'left'}">${m.time}</div>
                </div>
              `)}
          </div>
          <div class="chat-input-area" style="display:flex;gap:0.5rem;padding:0.75rem;border-top:1px solid #e8edf2">
            <input class="chat-input" type="text" placeholder="Répondre à l'étudiant..."
              style="flex:1;border:1px solid #d0d7e2;border-radius:8px;padding:0.5rem"
              .value=${store.chatInputAdmin}
              @input=${(e) => store.setChatInputAdmin(e.target.value)}
              @keydown=${(e) => e.key === 'Enter' && store.envoyerMessageAdmin()} />
            <button class="chat-send-btn" style="background:#2196f3;color:#fff;border:none;border-radius:8px;width:40px;cursor:pointer"
              @click=${() => store.envoyerMessageAdmin()}>➤</button>
          </div>
        </div>
      </div>
    `;
  }
}
customElements.define('ce-admin-chat-panel', CeAdminChatPanel);
