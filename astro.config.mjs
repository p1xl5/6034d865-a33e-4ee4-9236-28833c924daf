import { defineConfig } from 'astro/config';
import { SITE, BASE } from './site.mjs';

// Nur lokal: http://localhost:4321/ führt direkt zur Übersicht statt auf Astros 404-Seite.
const zurUebersicht = {
  name: 'zur-uebersicht',
  apply: 'serve',
  configureServer(server) {
    const umleiten = (req, res, next) => {
      const pfad = (req.originalUrl ?? req.url).split('?')[0];
      if (pfad !== '/' && pfad !== BASE) return next();
      res.writeHead(302, { Location: `${BASE}/` });
      res.end();
    };
    // Vor Astros eigene Pfadprüfung setzen
    return () => server.middlewares.stack.unshift({ route: '', handle: umleiten });
  },
};

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { plugins: [zurUebersicht] },
});
