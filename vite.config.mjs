// Import the Istanbul plugin for Vite.
// This plugin "instruments" your source code: it injects tiny counters into
// every line, branch, and function so the browser can track which parts of
// your code actually execute during tests.
// The collected data ends up in window.__coverage__ inside the browser.
import istanbul from "vite-plugin-istanbul"
// open() opens a URL in the default browser.
import open from 'open'

// openMailpit: when true, a Mailpit tab is opened alongside the app.
// Controlled by vite mode: 'mailpit' mode opens it, default mode does not.
function openSupabaseTabs(openMailpit, openCoverage) {
  return {
    name: 'open-supabase-tabs',
    configureServer(server) {
      server.httpServer?.once('listening', () => {
        const address = server.httpServer.address()
        const appUrl = `http://localhost:${address.port}`
        // Only open extra tabs from the first instance (port 5173)
        if (address.port === 5173) {
          // Always open: app and Studio
          const tabs = [appUrl, 'http://127.0.0.1:54323']
          // Open Mailpit only in 'mailpit' mode (npm run devmp)
          if (openMailpit) tabs.push('http://127.0.0.1:54324')
          tabs.forEach(url => open(url))
          // Open the coverage-instrumented frontend in a separate browser window.
          // Only when a second Vite instance at 5174 is actually running (dev2/devmp).
          // Chromium browsers (Brave, Chrome, Edge) ignore OS-level "new instance"
          // requests for URLs and always reuse the running instance (new tab).
          // The only way to force a new window is to pass --new-window directly to
          // the browser executable.  'brave' is the Windows executable name; change
          // to 'chrome' or 'msedge' if using a different browser.
          if (openCoverage) {
            open('http://localhost:5174', { app: { name: 'brave', arguments: ['--new-window'] } })
              .catch(() => open('http://localhost:5174')) // fallback: new tab is fine too
          }
        }
      })
    }
  }
}

// clearBrowserStorageOnRestart: generates a unique session ID each time the
// Vite dev server starts, injects it into index.html as an inline script.
// On the first page load after every `npm run dev` / `npm run tacc`, the
// browser compares the injected ID to what it last stored in localStorage.
// When they differ (new server start) it wipes localStorage and deletes all
// IndexedDB databases, then saves the new ID so subsequent navigations within
// the same server session are left untouched.
function clearBrowserStorageOnRestart() {
  const sessionId = Date.now().toString()
  return {
    name: 'clear-storage-on-dev-restart',
    apply: 'serve',
    transformIndexHtml: {
      order: 'pre',
      handler: () => [{
        tag: 'script',
        injectTo: 'head-prepend',
        children: `(async () => {
  const KEY = '__vite_session__'
  const id  = '${sessionId}'
  if (localStorage.getItem(KEY) === id) return
  localStorage.clear()
  if (indexedDB.databases) {
    const dbs = await indexedDB.databases()
    await Promise.all(dbs.map(d => new Promise(r => {
      const req = indexedDB.deleteDatabase(d.name)
      req.onsuccess = req.onerror = r
    })))
  }
  localStorage.setItem(KEY, id)
  console.log('[dev] localStorage + IndexedDB cleared for session', id)
})()`
      }]
    }
  }
}

// Export the Vite configuration as a function so it receives the --mode flag.
// Vite reads this file to know how to serve your project during development
// and how to bundle it for production.
export default ({ mode }) => ({

  // ---------- Dev server settings ----------
  server: {
    open: false,
  },

  // ---------- Plugins ----------
  // Plugins extend Vite's behavior. Here we only have one: Istanbul.
  plugins: [
    clearBrowserStorageOnRestart(),
    openSupabaseTabs(mode === 'mailpit', mode === 'development'),
    istanbul({
      // Only instrument files inside src/.
      // Files outside this pattern (e.g. config files, tests) are left untouched.
      include: "src/**",

      // Never instrument these folders, even if they match the include pattern.
      // node_modules = third-party libraries, e2e = test files.
      // We only want coverage for YOUR code, not dependencies or tests.
      exclude: ["node_modules", "e2e"],

      // Only instrument files with the .js extension.
      // If you later add .ts or .vue files, add them here too.
      extension: [".js"],

      // By default, Istanbul only instruments when a specific environment variable
      // is set (e.g. VITE_COVERAGE=true). Setting this to false means: always
      // instrument, in every environment (dev, test, etc.).
      // This keeps the setup simple — no env variable needed to get coverage.
      requireEnv: false,

      // Do NOT instrument code during production builds (`vite build`).
      // Instrumentation adds overhead and exposes internals, so it should
      // only run during development and testing.
      forceBuildInstrument: false
    })
  ]
})

