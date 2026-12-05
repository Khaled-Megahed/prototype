import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function pyodideCacheHeadersPlugin() {
  const applyHeaders = (req, res, next) => {
    if (req.url?.startsWith('/pyodide/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Content-Disposition', 'inline');
      if (req.url.endsWith('.pystdlib') || req.url.endsWith('.bin')) {
        res.setHeader('Content-Type', 'application/octet-stream');
      }
    }
    next();
  };

  return {
    name: 'pyodide-cache-headers',
    configureServer(server) {
      server.middlewares.use(applyHeaders);
    },
    configurePreviewServer(server) {
      server.middlewares.use(applyHeaders);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/prototype/' : '/',
  plugins: [react(), pyodideCacheHeadersPlugin()],
  worker: {
    format: 'es',
  },
  optimizeDeps: {
    exclude: ['pyodide'],
  },
});
