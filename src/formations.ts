/**
 * Formaciones de las 700 partículas (una por organización del dataset).
 * Cada formación recibe el paso `k` del slide y ubica cada partícula con
 * posición, color y tamaño. El azar es determinístico por partícula, así que
 * cambiar de paso dentro de una formación solo mueve lo que tiene que moverse.
 */
export const N = 700;

export type V3 = [number, number, number];
export type Put = (i: number, x: number, y: number, z: number, c: number[], s?: number) => void;

export const C = {
  bone: [0.62, 0.7, 0.86],
  dim: [0.1, 0.13, 0.22],
  faint: [0.22, 0.27, 0.4],
  cyan: [0.2, 0.38, 1.0],
  amber: [1.0, 0.62, 0.12],
  green: [0.2, 0.92, 0.5],
  red: [1.0, 0.27, 0.22],
  violet: [0.2, 0.38, 1.0],
  white: [1.0, 1.0, 1.0],
};
export type StateColor = 'bone' | 'cyan' | 'amber' | 'green' | 'red' | 'violet';

/** Azar determinístico por partícula `i` y canal `n`, en [0, 1). */
const h = (i: number, n: number) => {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const TAU = Math.PI * 2;
/** Punto al azar dentro de una esfera de radio r. */
const sph = (i: number, r: number, ch = 0): V3 => {
  const u = h(i, 1 + ch) * 2 - 1;
  const t = h(i, 2 + ch) * TAU;
  const rr = r * Math.cbrt(h(i, 3 + ch));
  const q = Math.sqrt(1 - u * u);
  return [rr * q * Math.cos(t), rr * u, rr * q * Math.sin(t)];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const dust = (i: number, put: Put) =>
  put(i, (h(i, 11) - 0.5) * 44, (h(i, 12) - 0.5) * 22, -9 - h(i, 13) * 28, C.dim, 0.7);

/* ── Slide 2: los 7 tipos de organización, en el orden del CSV ── */
export const TYPES = [
  { name: 'Universidad', n: 160, c: C.cyan },
  { name: 'Instituto terciario', n: 180, c: C.bone },
  { name: 'Empleador educativo', n: 130, c: C.violet },
  { name: 'Proveedor EdTech', n: 90, c: C.amber },
  { name: 'Organismo público', n: 60, c: C.green },
  { name: 'Centro I+D', n: 40, c: [1.0, 0.45, 0.7] },
  { name: 'Org. comunitaria', n: 40, c: [0.45, 0.55, 1.0] },
];
const typeOf = (i: number) => {
  let acc = 0;
  for (let t = 0; t < TYPES.length; t++) {
    acc += TYPES[t].n;
    if (i < acc) return t;
  }
  return TYPES.length - 1;
};
export const typeCenter = (t: number): V3 => {
  const a = (t / TYPES.length) * TAU + 0.5;
  return [4.7 + Math.cos(a) * 2.8, -0.45 + Math.sin(a) * 2.05, Math.sin(t * 1.7) * 1.1];
};
const typeRadius = (t: number) => 0.085 * Math.sqrt(TYPES[t].n);
/** FU35-0123 es la partícula 122 (índice desde 0), una universidad. */
export const ANCHOR = 122;
export const anchorPos = (): V3 => {
  const c = typeCenter(0);
  const o = sph(ANCHOR, typeRadius(0));
  return [c[0] + o[0], c[1] + o[1], c[2] + o[2]];
};

/* ── Slide 7: los 9 nodos del mapa de integración ── */
export const GRAPH: { p: V3; own: 'U' | 'T' | 'P' | 'I' }[] = [
  { p: [0.7, 2.3, 0.8], own: 'U' }, // 1 estudiante
  { p: [0.7, -0.1, 0.8], own: 'T' }, // 2 red de acceso
  { p: [3.1, -0.1, 0], own: 'P' }, // 3 portal
  { p: [3.1, 2.3, 0], own: 'P' }, // 4 control de acceso
  { p: [5.5, -0.1, 0], own: 'P' }, // 5 servicio de solicitudes
  { p: [5.5, -2.5, 0], own: 'P' }, // 6 registro
  { p: [7.9, 2.3, -0.8], own: 'I' }, // 7 técnico
  { p: [7.9, -2.5, -0.8], own: 'I' }, // 8 correo
  { p: [3.1, -2.5, -0.8], own: 'I' }, // 9 planilla
];
const OWN = { U: C.cyan, T: C.faint, P: C.white, I: C.violet };
/** [desde, hasta, paso en que se enciende, color] */
const EDGES: [number, number, number, number[]][] = [
  [0, 1, 1, C.amber], [1, 2, 1, C.amber], [2, 4, 1, C.amber], [4, 5, 1, C.amber],
  [8, 5, 2, C.green],
  [5, 7, 3, C.bone], [7, 0, 3, C.bone], [7, 6, 3, C.bone], [6, 2, 3, C.bone], [2, 3, 3, C.bone],
];

/* ── Slide 11: costos G contra M ── */
export const BARS = [
  { x: 2.5, v: 750 }, { x: 3.8, v: 1080 }, { x: 5.9, v: 840 }, { x: 7.2, v: 1150 },
];
export const BAR_BASE = -1.6;
export const barH = (v: number) => (v / 1150) * 4.2;

/* ── Slide 15: estaciones del flujo de datos ── */
export const PIPE_X = [1.3, 3.1, 4.9, 6.7, 8.5];
export const PIPE_Y = 1.0;

/* ── Slides 19 y 20: las cinco compuertas ── */
export const gateZ = (j: number) => 3 - 5.5 * j;
export const GATE_X = 4.4;

/* ── Slide 24: las once decisiones ── */
export const orbitPos = (j: number): V3 => {
  const a = (j / 11) * TAU - Math.PI / 2;
  return [5.2 + Math.cos(a) * 3.2, -Math.sin(a) * 2.5, Math.sin(a) * 1.3];
};

const grid = (i: number, cols: number, rows: number) => {
  const col = i % cols;
  const row = Math.floor(i / cols) % rows;
  return [col / (cols - 1) - 0.5, row / (rows - 1) - 0.5, col, row];
};

export const FORMATIONS: Record<string, (k: number, put: Put) => void> = {
  ring(_k, put) {
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU * 5 + h(i, 1);
      const r = 2.5 + h(i, 2) * 2.9;
      put(i, 4.6 + Math.cos(a) * r, (h(i, 3) - 0.5) * 0.5 + Math.sin(a) * r * 0.36, Math.sin(a) * r * 0.9 - 1,
        h(i, 4) < 0.16 ? C.cyan : C.bone, 0.6 + h(i, 5) * 0.9);
    }
  },

  /** Portada: polvo fino lejos, para que la esfera de vidrio quede limpia. */
  haze(_k, put) {
    for (let i = 0; i < N; i++) {
      if (i % 3) dust(i, put);
      else put(i, (h(i, 1) - 0.3) * 24, (h(i, 2) - 0.5) * 12, -4 - h(i, 3) * 10, h(i, 4) < 0.2 ? C.amber : C.dim, 0.5 + h(i, 5) * 0.6);
    }
  },

  cloud(k, put) {
    const a = anchorPos();
    for (let i = 0; i < N; i++) {
      const t = typeOf(i);
      if (k === 0) {
        const o = sph(i, 3.2, 20);
        put(i, 4.7 + o[0], -0.45 + o[1], o[2], C.bone, 1.2);
        continue;
      }
      const c = typeCenter(t);
      const o = sph(i, typeRadius(t));
      if (k >= 3 && i === ANCHOR) put(i, a[0], a[1], a[2], C.amber, 5);
      else put(i, c[0] + o[0], c[1] + o[1], c[2] + o[2], k === 1 ? TYPES[t].c : k === 2 ? C.faint : C.dim, k === 1 ? 1.6 : 0.8);
    }
  },

  anchor(_k, put) {
    for (let i = 0; i < N; i++) {
      if (i === ANCHOR) put(i, 5.6, 0.1, 2, C.amber, 6);
      else dust(i, put);
    }
  },

  floor(_k, put) {
    for (let i = 0; i < N; i++) {
      const [u, v, col] = grid(i, 35, 20);
      put(i, u * 30, -3.1, 3 - (v + 0.5) * 24, col % 5 === 0 ? C.faint : C.dim, 0.9);
    }
  },

  wave(_k, put) {
    for (let i = 0; i < N; i++) {
      const [u, v] = grid(i, 35, 20);
      const x = u * 30;
      const z = 3 - (v + 0.5) * 24;
      put(i, x, -2.9 + 0.5 * Math.sin(x * 0.55) + 0.4 * Math.cos(z * 0.6), z, v < -0.2 ? C.faint : C.dim, 0.9);
    }
  },

  fork(k, put) {
    for (let i = 0; i < N; i++) {
      const j = () => (h(i, 6) - 0.5) * 0.16;
      if (i < 200) put(i, lerp(1.6, 4.2, i / 200), -0.2 + j(), j(), C.bone, 1);
      else if (i < 450) {
        const t = (i - 200) / 250;
        put(i, lerp(4.2, 8.4, t), lerp(-0.2, 2.3, t * t * (3 - 2 * t)) + j(), -t + j(), C.cyan, k >= 1 ? 1.5 : 1);
      } else {
        const t = (i - 450) / 250;
        put(i, lerp(4.2, 8.4, t), lerp(-0.2, -2.7, t * t * (3 - 2 * t)) + j(), t + j(), k >= 1 ? C.dim : C.bone, k >= 1 ? 0.7 : 1);
      }
    }
  },

  sheet(k, put) {
    for (let i = 0; i < N; i++) {
      const [u, v, , row] = grid(i, 35, 20);
      const hot = k >= 1 && row > 0 && h(i, 7) < 0.1;
      put(i, 5.3 + u * 6.6 * Math.cos(0.5), -v * 5.4, -u * 6.6 * Math.sin(0.5) - 0.6 + Math.sin(u * 9) * 0.12,
        hot ? C.red : row === 0 ? C.cyan : C.faint, hot ? 2.4 : 1);
    }
  },

  graph(k, put) {
    for (let i = 0; i < N; i++) {
      if (i < 270) {
        const n = GRAPH[Math.floor(i / 30)];
        const o = sph(i, 0.3);
        put(i, n.p[0] + o[0], n.p[1] + o[1], n.p[2] + o[2], OWN[n.own], n.own === 'P' ? 1.3 : 1.1);
      } else if (i < 650) {
        const e = EDGES[Math.floor((i - 270) / 38)];
        const t = ((i - 270) % 38) / 37;
        const a = GRAPH[e[0]].p;
        const b = GRAPH[e[1]].p;
        const lit = k >= e[2];
        put(i, lerp(a[0], b[0], t), lerp(a[1], b[1], t) + (h(i, 6) - 0.5) * 0.05, lerp(a[2], b[2], t), lit ? e[3] : C.dim, lit ? 1 : 0.5);
      } else dust(i, put);
    }
  },

  helix(k, put) {
    for (let i = 0; i < N; i++) {
      const t = i / N;
      const a = t * TAU * 6;
      const r = 2.1 + h(i, 1) * 0.2;
      put(i, 6.1 + Math.cos(a) * r, -3.6 + t * 7.2, Math.sin(a) * r, t < k / 5 ? C.cyan : C.faint, t < k / 5 ? 1.2 : 0.9);
    }
  },

  layers(k, put) {
    for (let i = 0; i < N; i++) {
      const layer = Math.min(2, Math.floor(i / 234));
      const [u, v, , row] = grid(i % 234, 18, 13);
      const x = u * 4.2;
      const z = v * 3.4;
      const tenant = k >= 2 ? (row % 2 ? C.cyan : C.violet) : C.bone;
      put(i, 6.3 + x * Math.cos(0.55) + z * Math.sin(0.55), 2.1 - layer * 2.1, -x * Math.sin(0.55) + z * Math.cos(0.55), tenant, 1);
    }
  },

  bars(k, put) {
    for (let i = 0; i < N; i++) {
      const b = Math.floor(i / 175);
      const bar = BARS[b];
      const hgt = k >= 1 ? barH(bar.v) : 0.04;
      let c = b % 2 === 0 ? C.cyan : C.bone;
      if (k >= 2 && b === 2) c = C.green;
      if (k >= 2 && b === 3) c = C.red;
      put(i, bar.x + (h(i, 1) - 0.5) * 0.8, BAR_BASE + h(i, 3) * hgt, (h(i, 2) - 0.5) * 0.8, c, 1);
    }
  },

  nodes(k, put) {
    for (let i = 0; i < N; i++) {
      const a = i < 350;
      if (!a && k >= 1) {
        put(i, 6.9 + (h(i, 1) - 0.5) * 4.6, -3.25 + h(i, 2) * 0.3, (h(i, 3) - 0.5) * 4, C.dim, 0.8);
        continue;
      }
      const side = a && k >= 2 ? 1.8 : 2.2;
      const c = !a ? C.bone : k === 1 ? C.red : k >= 2 ? C.green : C.cyan;
      put(i, (a ? 3.6 : 6.9) + (h(i, 1) - 0.5) * side, 0.5 + (h(i, 2) - 0.5) * side, (h(i, 3) - 0.5) * side, c, a && k === 1 ? 1.5 : 1);
    }
  },

  rings(k, put) {
    for (let i = 0; i < N; i++) {
      const inner = i < 250;
      const a = h(i, 1) * TAU;
      const r = (inner ? 1.9 : 3.3) + (h(i, 2) - 0.5) * 0.1;
      const hot = k >= 2 ? false : inner ? k === 0 : k === 1;
      put(i, 5.6 + Math.cos(a) * r, Math.sin(a) * r * 0.86, Math.sin(a) * r * 0.5, k >= 2 ? C.amber : hot ? C.cyan : C.dim, hot ? 1.5 : 0.9);
    }
  },

  pipe(k, put) {
    for (let i = 0; i < N; i++) {
      if (i < 420) put(i, lerp(PIPE_X[0], PIPE_X[4], i / 420), PIPE_Y + (h(i, 1) - 0.5) * 0.07, (h(i, 2) - 0.5) * 0.07, C.bone, 0.9);
      else if (i < 570) {
        const o = sph(i, 0.3);
        put(i, PIPE_X[Math.floor((i - 420) / 30)] + o[0], PIPE_Y + o[1], o[2], C.cyan, 1.2);
      } else if (i < 670) {
        const t = (i - 570) / 100;
        put(i, PIPE_X[3] + (h(i, 1) - 0.5) * 0.07, lerp(PIPE_Y, -1.3, t), 0, k >= 2 ? C.red : C.dim, k >= 2 ? 1.4 : 0.6);
      } else dust(i, put);
    }
  },

  matrix(k, put) {
    for (let i = 0; i < N; i++) {
      if (i >= 120) {
        dust(i, put);
        continue;
      }
      const asist = i < 50;
      const j = asist ? i : i - 50;
      const e = asist ? 18 : 45;
      const r = asist ? 30 : 63;
      let c = C.bone;
      if (k === 1) c = j < r ? C.amber : C.dim;
      if (k >= 2) c = j < e ? C.green : j < r ? C.amber : C.violet;
      put(i, 3.0 + (j % 10) * 0.44, (asist ? 2.7 : -0.25) - Math.floor(j / 10) * 0.44, 0, c, 3.4);
    }
  },

  queue(k, put) {
    for (let i = 0; i < N; i++) {
      if (i >= 600) {
        dust(i, put);
        continue;
      }
      const q = Math.floor(i / 50);
      /* Con el protocolo (k = 2) el pedido en conflicto pasa al frente de la cola. */
      const t = (k >= 2 && q === 2 ? -1.2 : q) / 11;
      const o = sph(i, 0.3);
      const c = q === 2 && k === 1 ? C.red : q === 2 && k >= 2 ? C.violet : q === 0 ? C.green : C.bone;
      put(i, lerp(3.6, 9.4, t) + o[0], lerp(-1.2, 1.7, t) + o[1], lerp(3, -9, t) + o[2], c, q === 2 && k >= 1 ? 1.6 : 1);
    }
  },

  gates(k, put) {
    for (let i = 0; i < N; i++) {
      if (i >= 620) {
        put(i, GATE_X, 0, lerp(7, -23, (i - 620) / 80), C.dim, 0.6);
        continue;
      }
      const g = Math.floor(i / 124);
      const m = i % 124;
      const side = Math.floor(m / 31);
      const t = ((m % 31) / 31) * 2 - 1;
      const s = 1.7;
      const [dx, dy] = side === 0 ? [t * s, s] : side === 1 ? [s, -t * s] : side === 2 ? [-t * s, -s] : [-s, t * s];
      const c = g < k ? C.green : g === k ? C.amber : C.faint;
      put(i, GATE_X + dx, dy, gateZ(g), c, g === k ? 1.6 : 1);
    }
  },

  mail(k, put) {
    const cx = 5.6;
    const w = 2.4;
    const hh = 1.55;
    for (let i = 0; i < N; i++) {
      if (k >= 1) {
        const f = Math.floor(i / 175);
        const len = [3.4, 2.1, 2.6, 3.8][f];
        const off = f === 3 && k >= 2;
        put(i, cx - 2 + h(i, 1) * len, 1.65 - f * 1.1 + (h(i, 2) - 0.5) * 0.14, (h(i, 3) - 0.5) * 0.14, off ? C.red : C.cyan, off ? 0.7 : 1.1);
        continue;
      }
      if (i < 420) {
        const t = i / 420;
        const p = t * 4;
        const e = p % 1;
        const [x, y] = p < 1 ? [lerp(-w, w, e), hh] : p < 2 ? [w, lerp(hh, -hh, e)] : p < 3 ? [lerp(w, -w, e), -hh] : [-w, lerp(-hh, hh, e)];
        put(i, cx + x, y, 0, C.bone, 1);
      } else if (i < 620) {
        const t = (i - 420) / 200;
        put(i, cx + lerp(-w, w, t), hh - (1 - Math.abs(t * 2 - 1)) * 1.6, 0.05, C.cyan, 1.1);
      } else dust(i, put);
    }
  },

  orbit(_k, put) {
    for (let i = 0; i < N; i++) {
      if (i < 550) {
        const c = orbitPos(i % 11);
        const o = sph(i, 0.3);
        put(i, c[0] + o[0], c[1] + o[1], c[2] + o[2], C.cyan, 1.1);
      } else {
        const a = h(i, 1) * TAU - Math.PI / 2;
        put(i, 5.2 + Math.cos(a) * 3.2, -Math.sin(a) * 2.5, Math.sin(a) * 1.3, C.faint, 0.7);
      }
    }
  },
};
