import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Serves the /api backend (server/handler.js) inside `vite dev` and
 * `vite preview`, so the site, admin and TV screen work locally with no extra
 * process. Production uses the Vercel function in api/index.js.
 */
function apiServer() {
  const mount = (middlewares) => {
    middlewares.use(async (req, res, next) => {
      if (!req.url?.startsWith('/api/')) return next();
      const { handle } = await import('./server/handler.js');
      handle(req, res);
    });
  };
  return {
    name: 'cp-api',
    configureServer(server) { mount(server.middlewares); },
    configurePreviewServer(server) { mount(server.middlewares); },
  };
}

export default defineConfig(({ mode }) => {
  // Expose TURSO_* / SESSION_SECRET from .env files to the server code.
  const env = loadEnv(mode, process.cwd(), '');
  for (const k of ['TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN', 'SESSION_SECRET', 'ANTHROPIC_API_KEY']) {
    if (env[k] && !process.env[k]) process.env[k] = env[k];
  }
  return {
    plugins: [react(), tailwindcss(), apiServer()],
    build: {
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks: {
            motion: ['gsap', 'lenis', 'framer-motion'],
          },
        },
      },
    },
  };
});
