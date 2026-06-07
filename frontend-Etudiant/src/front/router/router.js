class Router {
  constructor() {
    this.routes = [];
    window.addEventListener('hashchange', () => this._handle());
    window.addEventListener('load', () => this._handle());
  }

  // enregistre une route : pattern → handler (supporte :param)
  on(pattern, handler) {
    const keys = [];
    const regex = new RegExp(
      '^' + pattern
        .replace(/:([a-zA-Z]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })
        .replace(/\//g, '\\/') + '$'
    );
    this.routes.push({ regex, keys, handler });
    return this; // chaînage possible
  }

  navigate(path) { window.location.hash = path; }

  // lit le hash et exécute le premier handler qui correspond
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