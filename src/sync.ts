/**
 * Estado compartido entre el proyector y el presentador.
 * Viaja por dos caminos a la vez: BroadcastChannel (ventanas de la misma
 * computadora, sin servidor) y WebSocket (celular u otra máquina en la red).
 */
export interface State {
  slide: number;
  step: number;
  /** Momento (epoch ms) en que arrancó el cronómetro, o null si no corre. */
  started: number | null;
  /** Milisegundos acumulados mientras está en pausa. */
  paused: number;
  /** Pantalla en pausa limpia (tecla B) para preguntas del jurado. */
  blackout: boolean;
  /** Modo proyector de alto contraste (tecla P). */
  projector: boolean;
  /** Época de sesión: sube en cada reinicio para que celulares viejos no ignoren el reset. */
  epoch: number;
  rev: number;
}

type Listener = (s: State, remote: boolean) => void;
/** Puntero del presentador, en fracción del cuadro 16:9 (0 a 1). null = se levantó el dedo. */
export type Pointer = { x: number; y: number } | null;
const KEY = 'turnolab-state';
const FRESH_MS = 6 * 60 * 60 * 1000;

const DEFAULT_STATE = (): State => ({
  slide: 0,
  step: 0,
  started: null,
  paused: 0,
  blackout: false,
  projector: false,
  epoch: 1,
  rev: 0,
});

function isNewer(incoming: State, current: State) {
  const ie = incoming.epoch ?? 1;
  const ce = current.epoch ?? 1;
  if (ie !== ce) return ie > ce;
  return incoming.rev > current.rev;
}

export function createSync() {
  /* `?solo`: pantalla aislada, sin sincronizar ni guardar (para ensayar o capturar sin mover la presentación real). */
  const solo = new URLSearchParams(location.search).has('solo');
  let state: State = DEFAULT_STATE();
  if (!solo) try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Date.now() - saved.at < FRESH_MS && saved.state) {
      state = { ...DEFAULT_STATE(), ...saved.state };
    }
  } catch {
    /* sin estado guardado */
  }
  if (new URLSearchParams(location.search).has('proyector')) state.projector = true;

  const listeners = new Set<Listener>();
  const bc = !solo && 'BroadcastChannel' in window ? new BroadcastChannel('turnolab') : null;
  let ws: WebSocket | null = null;
  let online = false;
  const statusListeners = new Set<(on: boolean) => void>();
  const ptrListeners = new Set<(p: Pointer) => void>();

  const save = () => !solo && localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), state }));
  const emit = (remote: boolean) => listeners.forEach((fn) => fn(state, remote));
  const send = () => {
    const msg = JSON.stringify({ t: 'state', s: state });
    bc?.postMessage(msg);
    if (ws && ws.readyState === 1) ws.send(msg);
  };
  const receive = (raw: unknown) => {
    try {
      const m = JSON.parse(String(raw));
      if (m.t === 'hello' && state.rev > 0) return send();
      if (m.t === 'ptr') return ptrListeners.forEach((fn) => fn(m.p ?? null));
      if (m.t !== 'state' || !m.s) return;
      const next: State = { ...DEFAULT_STATE(), ...m.s };
      if (!isNewer(next, state)) return;
      state = next;
      save();
      emit(true);
    } catch {
      /* mensaje ajeno */
    }
  };

  if (bc) bc.onmessage = (e) => receive(e.data);

  const connect = () => {
    if (solo || location.protocol === 'file:') return;
    try {
      ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/sync`);
    } catch {
      return;
    }
    ws.onopen = () => {
      online = true;
      statusListeners.forEach((fn) => fn(true));
      if (state.rev > 0) send();
    };
    ws.onmessage = (e) => receive(e.data);
    ws.onclose = () => {
      if (online) statusListeners.forEach((fn) => fn(false));
      online = false;
      setTimeout(connect, 1500);
    };
    ws.onerror = () => ws?.close();
  };
  connect();
  bc?.postMessage(JSON.stringify({ t: 'hello' }));

  return {
    get: () => state,
    set(patch: Partial<State>) {
      state = { ...state, ...patch, rev: state.rev + 1 };
      save();
      send();
      emit(false);
    },
    reset() {
      state = {
        ...DEFAULT_STATE(),
        projector: state.projector,
        epoch: Math.max(Date.now(), (state.epoch ?? 1) + 1),
        rev: 1,
      };
      save();
      send();
      emit(false);
    },
    /** Puntero en vivo: no se guarda ni tiene revisión, solo se reenvía. */
    pointer(p: Pointer) {
      if (solo) return;
      const msg = JSON.stringify({ t: 'ptr', p });
      bc?.postMessage(msg);
      if (ws && ws.readyState === 1) ws.send(msg);
    },
    onPointer(fn: (p: Pointer) => void) {
      ptrListeners.add(fn);
    },
    on(fn: Listener) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    onStatus(fn: (on: boolean) => void) {
      statusListeners.add(fn);
      fn(online);
    },
    elapsed: () => (state.started ? Date.now() - state.started : state.paused),
  };
}
export type Sync = ReturnType<typeof createSync>;
