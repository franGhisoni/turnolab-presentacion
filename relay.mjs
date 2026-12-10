import { WebSocketServer } from 'ws';

/**
 * Relevo de sincronización: todo lo que manda una pantalla (proyector, /admin,
 * celular) se reenvía a las demás. Guarda el último estado para quien llega tarde.
 */
export function attachRelay(httpServer) {
  const wss = new WebSocketServer({ noServer: true });
  let last = null;
  let lastMeta = { epoch: 0, rev: -1 };
  const isNewer = (s) => {
    const e = s.epoch ?? 1;
    if (e !== lastMeta.epoch) return e > lastMeta.epoch;
    return (s.rev ?? 0) > lastMeta.rev;
  };
  httpServer.on('upgrade', (req, socket, head) => {
    if (!req.url || !req.url.startsWith('/sync')) return; // el HMR de Vite sigue su camino
    wss.handleUpgrade(req, socket, head, (ws) => {
      if (last) ws.send(last);
      ws.on('message', (data) => {
        const text = data.toString();
        try {
          const msg = JSON.parse(text);
          if (msg.t === 'ptr') {
            for (const c of wss.clients) if (c !== ws && c.readyState === 1) c.send(text);
            return;
          }
          if (msg.t !== 'state' || !msg.s) return;
          if (!isNewer(msg.s)) {
            if (last) ws.send(last);
            return;
          }
          last = text;
          lastMeta = { epoch: msg.s.epoch ?? 1, rev: msg.s.rev ?? 0 };
        } catch {
          return;
        }
        for (const c of wss.clients) if (c !== ws && c.readyState === 1) c.send(text);
      });
    });
  });
}
