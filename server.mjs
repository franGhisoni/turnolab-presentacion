// Servidor de la presentación ya compilada: `npm run presentar`.
// Sirve dist/ y el relevo de sincronización para manejarla desde el celular.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { attachRelay } from './relay.mjs';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'dist');
const port = Number(process.env.PORT) || 5180;
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json',
};

const getLanIps = () => {
  const ips = [];
  for (const list of Object.values(networkInterfaces()))
    for (const n of list || [])
      if (n.family === 'IPv4' && !n.internal) ips.push(n.address);
  return ips;
};

const server = createServer(async (req, res) => {
  let path = decodeURIComponent((req.url || '/').split('?')[0]);
  if (path === '/api/info') {
    const urls = getLanIps().map((ip) => `http://${ip}:${port}/admin`);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ port, urls }));
  }
  if (path === '/admin') {
    res.writeHead(302, { Location: '/admin/' });
    return res.end();
  }
  if (path.endsWith('/')) path += 'index.html';
  const file = normalize(join(root, path));
  if (!file.startsWith(root)) {
    res.writeHead(403);
    return res.end();
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('No encontrado');
  }
});
attachRelay(server);
server.listen(port, '0.0.0.0', () => {
  console.log(`\n  TurnoLab · presentación lista\n`);
  console.log(`  Proyector:   http://localhost:${port}/`);
  console.log(`  Presentador: http://localhost:${port}/admin`);
  for (const list of Object.values(networkInterfaces()))
    for (const n of list || [])
      if (n.family === 'IPv4' && !n.internal) console.log(`  Desde el celular (misma red): http://${n.address}:${port}/admin`);
  console.log('');
});
