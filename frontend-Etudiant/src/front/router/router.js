// Routeur hash-based déclaratif.
// La navigation principale passe par store.currentStep (MobX),
// mais ce routeur permet aussi d'arriver sur une étape via une URL directe (#/coordonnees, etc.)

class Router {
  constructor() {
    this.routes = []; // Liste des routes enregistrées
    window.addEventListener('hashchange', () => this._handle());
    window.addEventListener('load', () => this._handle());
  }

  // Enregistre une route : pattern (ex: '/coordonnees') → handler
  // Supporte les paramètres dynamiques (:id, :slug...)
  on(pattern, handler) {
    const keys = [];
    const regex = new RegExp(
      '^' + pattern
        .replace(/:([a-zA-Z]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })
        .replace(/\//g, '\\/') + '$'
    );
    this.routes.push({ regex, keys, handler });
    return this; // Permet le chaînage : router.on(...).on(...)
  }

  // Navigation programmatique via le hash
  navigate(path) { window.location.hash = path; }

  // Analyse le hash courant et exécute le handler de la première route qui correspond
  _handle() {
    const path = window.location.hash.replace(/^#/, '') || '/';
    for (const r of this.routes) {
      const m = path.match(r.regex);
      if (m) {
        const params = {};
        r.keys.forEach((k, i) => params[k] = m[i + 1]);
        r.handler(params);
        return;
      }
    }
  }
}

export const router = new Router();