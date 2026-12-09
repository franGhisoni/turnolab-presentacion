import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';
// @ts-expect-error módulo JS sin tipos
import { attachRelay } from './relay.mjs';

const relay = (): Plugin => ({
  name: 'turnolab-relay',
  configureServer(server) {
    if (server.httpServer) attachRelay(server.httpServer);
    server.middlewares.use((req, res, next) => {
      if (req.url === '/admin') {
        res.statusCode = 302;
        res.setHeader('Location', '/admin/');
        res.end();
      } else next();
    });
  },
});

export default defineConfig({
  plugins: [relay()],
  server: { port: 5180, strictPort: false },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
      },
    },
  },
});
