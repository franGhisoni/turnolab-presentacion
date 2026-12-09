import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';
import { networkInterfaces } from 'node:os';
// @ts-expect-error módulo JS sin tipos
import { attachRelay } from './relay.mjs';

const getLanIps = () => {
  const ips: string[] = [];
  for (const list of Object.values(networkInterfaces()))
    for (const n of list || [])
      if (n.family === 'IPv4' && !n.internal) ips.push(n.address);
  return ips;
};

const relay = (): Plugin => ({
  name: 'turnolab-relay',
  configureServer(server) {
    if (server.httpServer) attachRelay(server.httpServer);
    server.middlewares.use((req, res, next) => {
      if (req.url === '/api/info') {
        const addr = server.httpServer?.address();
        const port = typeof addr === 'object' && addr ? addr.port : 5180;
        const urls = getLanIps().map((ip) => `http://${ip}:${port}/admin`);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ port, urls }));
        return;
      }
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
