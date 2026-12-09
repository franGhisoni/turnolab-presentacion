import { WebSocketServer } from 'ws';

/**
 * Relevo de sincronización: todo lo que manda una pantalla (proyector, /admin,
 * celular) se reenvía a las demás. Guarda el último estado para quien llega tarde.
 */
export function attachRelay(httpServer) {
  const wss = new WebSocketServer({ noServer: true });
  let last = null;
  httpServer.on('upgrade', (req, socket, head) => {
    if (!req.url || !req.url.startsWith('/sync')) return; // el HMR de Vite sigue su camino
    wss.handleUpgrade(req, socket, head, (ws) => {
      if (last) ws.send(last);
      ws.on('message', (data) => {
        const text = data.toString();
        try {
          if (JSON.parse(text).t === 'state') last = text;
        } catch {
          return;
        }
        for (const c of wss.clients) if (c !== ws && c.readyState === 1) c.send(text);
      });
    });
  });
}
