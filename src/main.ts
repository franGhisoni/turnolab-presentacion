import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import gsap from 'gsap';
import { advance, hitoIndex, HITOS, MAIN, numero, SLIDES, speakerOf } from './deck';
import { applyAt, exitSlide, hide, reveal } from './kinetic';
import { createScene } from './scene';
import { createSync } from './sync';

const params = new URLSearchParams(location.search);
/** `?preview`: miniatura dentro del /admin. Sigue al estado pero no lo cambia. */
const preview = params.has('preview');
const W = 1920;
const H = 1080;

const sync = createSync();
const scene = createScene(document.querySelector<HTMLCanvasElement>('#gl')!);

/* ── El mundo: cada slide tiene su lugar. Dentro de un acto se avanza de costado;
   al cambiar de acto, la cámara se interna en el espacio. ── */
const ACTS = [...new Set(SLIDES.map((s) => s.act))];
const ANCHORS: [number, number, number][] = SLIDES.map((s, i) => {
  const a = ACTS.indexOf(s.act);
  return [i * 22 + a * 10, Math.sin(i * 0.9) * 2.2 + a * 1.2, -a * 65];
});
ACTS.forEach((act, a) => {
  const first = SLIDES.findIndex((s) => s.act === act);
  const p = ANCHORS[first];
  scene.addSign(act, [p[0] + 10, -7.4, p[2] - 6], { h: 13, alpha: 0.62, flat: true });
});
HITOS.forEach((h) => {
  const first = SLIDES.findIndex((s) => s.hito === h);
  if (h) return; /* los capítulos ya tienen su cartel de acto */
  if (first < 0) return;
  const p = ANCHORS[first];
  scene.addSign(h, [p[0] + 22, -7.42, p[2] - 26], { h: 22, alpha: 0.42, color: '#1d3bff', flat: true });
});
scene.scatterDust(ANCHORS);
const fit = document.querySelector<HTMLElement>('#fit')!;
const stage = document.querySelector<HTMLElement>('#stage')!;

stage.innerHTML = `
  <header class="chrome top">
    <div class="brand"><i></i>Hilván</div>
    <div class="act"></div>
    <ol class="rail">${HITOS.map((h) => `<li data-h="${h}" title="Saltar a ${h}"><span>${h}</span></li>`).join('')}</ol>
  </header>
  <footer class="chrome bottom">
    <div class="who">Hilván · TurnoLab</div>
    <div class="pager"><b></b><span>/ ${String(MAIN).padStart(2, '0')}</span></div>
  </footer>
  <div class="progress"><i></i></div>
  <div class="blackout" hidden>
    <div class="blackout-in">
      <div class="brand"><i></i>Hilván</div>
      <p>Pausa · Preguntas</p>
      <small>Presioná <b>B</b> o tocá la pantalla para volver</small>
    </div>
  </div>
  <div class="overview" hidden>
    <header>
      <div class="brand"><i></i>Mapa de la presentación <span>${MAIN} slides${SLIDES.length > MAIN ? ` + ${SLIDES.length - MAIN} anexos` : ''}</span></div>
      <small>Clic en cualquier slide para saltar · <b>G</b> o <b>Esc</b> para cerrar</small>
    </header>
    <div class="ov-grid">${SLIDES.map(
      (s, i) => `<button type="button" class="ov-card" data-jump="${i}">
        <span class="ov-top"><i>${numero(i)}</i>${s.hito ? `<b>${s.hito}</b>` : `<small>${s.act}</small>`}<em>${speakerOf(i)}</em></span>
        <strong>${s.label}</strong>
      </button>`,
    ).join('')}</div>
  </div>
  <div class="toast" aria-live="polite"></div>`;
/* Los slides viven en el mundo 3D: cada uno es un panel que la cámara deja atrás o encuentra al volar. */
const holder = document.createElement('div');
holder.id = 'world';
document.body.insertBefore(holder, fit);
const actEl = stage.querySelector<HTMLElement>('.act')!;
const whoEl = stage.querySelector<HTMLElement>('.who')!;
const pagerEl = stage.querySelector<HTMLElement>('.pager b')!;
const progressEl = stage.querySelector<HTMLElement>('.progress i')!;
const railEls = Array.from(stage.querySelectorAll<HTMLElement>('.rail li'));
const blackoutEl = stage.querySelector<HTMLElement>('.blackout')!;
const overviewEl = stage.querySelector<HTMLElement>('.overview')!;
const toastEl = stage.querySelector<HTMLElement>('.toast')!;

let toastTimer = 0;
function toast(msg: string) {
  if (preview) return;
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('on'), 1900);
}

let scale = 1;
let offX = 0;
let offY = 0;
function resize() {
  const w = innerWidth;
  const h = innerHeight;
  scale = Math.min(w / W, h / H);
  offX = (w - W * scale) / 2;
  offY = (h - H * scale) / 2;
  fit.style.transform = `translate(${offX}px, ${offY}px) scale(${scale})`;
  scene.resize(w, h);
}
addEventListener('resize', resize);
resize();

/** Homografía del rectángulo 1920×1080 a cuatro puntos de pantalla, como `matrix3d` de CSS. */
function homography(q: { x: number; y: number }[]) {
  const src = [[0, 0], [W, 0], [W, H], [0, H]];
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const { x: u, y: v } = q[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  /* Gauss con pivoteo parcial: 8 incógnitas. */
  for (let c = 0; c < 8; c++) {
    let m = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    [A[c], A[m]] = [A[m], A[c]];
    [b[c], b[m]] = [b[m], b[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const h = b.map((val, i) => val / A[i][i]);
  const [a, bb, cc, d, e, f, g, hh] = h;
  return `matrix3d(${a},${d},0,${g},${bb},${e},0,${hh},0,0,1,0,${cc},${f},0,1)`;
}
type Corners = ReturnType<typeof scene.frameNow>;

/* ── Tarjetas de vidrio: toda caja con fondo propio pasa a ser una losa de vidrio en el 3D. ── */
interface CardMeta {
  el: HTMLElement;
  r: number;
  gpad: number;
  ancestors: HTMLElement[];
  tint: number[];
  tintGoal: number[];
}
const glassOf = new WeakMap<HTMLElement, CardMeta[]>();
/* Vidrio solo en las piezas protagonistas: pocas por slide. Las filas y listas quedan limpias, sin caja. */
const CARD_SEL = '.ab article, .actors > div, .rival, .frac, .kpis > div, .rules li, .bubble, .mail, .dec, .facts > div';

function parseTint(el: HTMLElement): number[] {
  const raw = getComputedStyle(el).getPropertyValue('--tint').trim();
  return raw && raw !== 'none' ? [...raw.split(/\s+/).map((n) => Number(n) / 255), 1] : [1, 1, 1, 0];
}
function findCards(sec: HTMLElement) {
  const out: CardMeta[] = [];
  for (const el of Array.from(sec.querySelectorAll<HTMLElement>(CARD_SEL))) {
    if (el.parentElement?.closest('.glassed') || el.offsetWidth < 120 || el.offsetHeight < 40) continue;
    el.classList.add('glassed');
    const cs = getComputedStyle(el);
    const r = parseFloat(cs.borderTopLeftRadius) || 12;
    const gpad = parseFloat(cs.getPropertyValue('--gpad')) || 26;
    const goal = parseTint(el);
    const ancestors: HTMLElement[] = [];
    for (let n: HTMLElement | null = el; n && n !== sec.parentElement; n = n.parentElement) ancestors.push(n);
    out.push({ el, r, gpad, ancestors, tint: goal.slice(), tintGoal: goal });
  }
  glassOf.set(sec, out);
}
/** Recalcula los tintes objetivo solo al cambiar de paso o clases (no 60 veces por segundo). */
function refreshTints(sec: HTMLElement | null) {
  if (!sec) return;
  for (const c of glassOf.get(sec) ?? []) c.tintGoal = parseTint(c.el);
}
function stepTint(c: CardMeta) {
  const g = c.tintGoal;
  const t = c.tint;
  for (let i = 0; i < 4; i++) t[i] += (g[i] - t[i]) * 0.1;
  if (g[3] === 0 && t[3] <= 0.02) for (let i = 0; i < 3; i++) t[i] = g[i];
  return t;
}
/** Rectángulo de la tarjeta en px del panel, con los desplazamientos animados y su opacidad efectiva. */
function cardBox(c: CardMeta, sec: HTMLElement) {
  const { el, gpad, r, ancestors } = c;
  let x = 0, y = 0, o = 1, k = 1;
  for (let n: HTMLElement | null = el; n && n !== sec; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  for (const n of ancestors) {
    x += Number(gsap.getProperty(n, 'x')) || 0;
    y += Number(gsap.getProperty(n, 'y')) || 0;
    k *= Number(gsap.getProperty(n, 'scale')) || 1;
    const op = Number(gsap.getProperty(n, 'opacity'));
    o *= Number.isNaN(op) ? 1 : op;
  }
  /* Destello: cuando la tarjeta termina de aparecer, una franja de luz barre el vidrio una sola vez. */
  const now = performance.now() / 1000;
  if (o > 0.92 && !sweeps.has(el)) sweeps.set(el, now);
  if (o < 0.05) sweeps.delete(el);
  const t0 = sweeps.get(el);
  const sw = t0 === undefined ? 0 : Math.min(1, (now - t0) / 1.1);
  return { x: x - gpad, y: y - gpad, w: el.offsetWidth + gpad * 2, h: el.offsetHeight + gpad * 2, r, o, k, sw, t: stepTint(c) };
}
const corners = new WeakMap<HTMLElement, Corners>();
const sweeps = new WeakMap<HTMLElement, number>();

let cur = -1;
let curStep = 0;
let pendingExit: [HTMLElement, boolean] | null = null;
let pendingReveals: gsap.core.Tween[] = [];
let section: HTMLElement | null = null;
let pins: { el: HTMLElement; p: number[] }[] = [];

const byStep = (root: HTMLElement, s: number) => Array.from(root.querySelectorAll<HTMLElement>(`[data-s="${s}"]`));

function show(index: number, step: number, instant = false) {
  const slide = SLIDES[index];
  if (!slide) return;
  step = Math.min(step, slide.steps.length);

  if (index !== cur) {
    /* Al saltar rápido entre slides (p.ej. en Q&A), limpiamos reveals pendientes y slides salientes viejos. */
    pendingReveals.forEach((tw) => tw.kill());
    pendingReveals = [];
    for (const oldLeaving of Array.from(holder.querySelectorAll<HTMLElement>('.slide.leaving'))) oldLeaving.remove();

    const forward = index > cur;
    const old = section;
    /* El slide que se va queda clavado donde estaba la cámara. */
    if (old) corners.set(old, scene.frameNow());
    /* Al cambiar de acto la cámara viaja más lejos: el texto nuevo espera el vuelo. */
    const prevAct = cur >= 0 ? SLIDES[cur].act : null;
    /* El texto espera a que la cámara llegue: la coreografía del título pasa cuando ya estás frente al panel. */
    let wait = !instant && old && prevAct && prevAct !== slide.act ? 1.4 : 0;
    if (!instant && old && cur >= 0) {
      const [a, b] = [ANCHORS[cur], ANCHORS[index]];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (dist > 8) wait = Math.max(wait, Math.min(3.1, 2.0 + dist * 0.011) * 0.6);
    }
    if (old) pendingExit = [old, forward];
    const el = document.createElement('section');
    el.className = `slide s-${slide.id}`;
    el.dataset.i = String(index);
    el.innerHTML = slide.html;
    holder.appendChild(el);
    findCards(el);
    section = el;
    pins = Array.from(el.querySelectorAll<HTMLElement>('[data-pin]')).map((p) => ({ el: p, p: p.dataset.pin!.split(',').map(Number) }));
    /* Entrando hacia atrás se llega con todo el slide ya revelado. */
    const delay = instant || !old ? 0 : Math.max(0.45, wait);
    for (let s = 0; s <= step; s++) {
      const quick = instant || s < step || (s > 0 && !forward);
      for (const piece of byStep(el, s)) {
        if (quick) reveal(piece, true);
        else pendingReveals.push(gsap.delayedCall(delay, () => piece.isConnected && reveal(piece)));
      }
    }
    cur = index;
  } else if (section) {
    if (step > curStep) for (let s = curStep + 1; s <= step; s++) byStep(section, s).forEach((p) => reveal(p, s < step));
    else for (let s = curStep; s > step; s--) byStep(section, s).forEach(hide);
  }
  curStep = step;
  if (section) {
    applyAt(section, step);
    section.dataset.step = String(step);
    refreshTints(section);
  }
  scene.apply({ ...slide.scene(step), at: ANCHORS[index] }, instant);
  if (section && !corners.has(section)) corners.set(section, scene.frameTarget());
  if (pendingExit) {
    const [el, fwd] = pendingExit;
    exitSlide(el, fwd, instant, scene.flying());
    pendingExit = null;
  }

  /* Marco: acto, hitos recorridos, paginado y avance. */
  actEl.textContent = slide.anexo ? `Anexo · ${slide.act}` : slide.act;
  pagerEl.textContent = numero(index);
  const hi = HITOS.indexOf(slide.act);
  const lastOfHito = SLIDES[index + 1]?.act !== slide.act && step === slide.steps.length;
  whoEl.textContent = `Hilván · Expone ${speakerOf(index)}`;
  railEls.forEach((li, i) => {
    li.classList.toggle('on', i === hi);
    li.classList.toggle('done', i < hi || (i === hi && !!lastOfHito));
  });
  overviewEl.querySelectorAll<HTMLElement>('.ov-card').forEach((btn, i) => btn.classList.toggle('on', i === index));
  stage.classList.toggle('cover', index === 0);
  const all = SLIDES.slice(0, MAIN).reduce((a, s) => a + s.steps.length + 1, 0) - 1;
  const done = index >= MAIN ? all : SLIDES.slice(0, index).reduce((a, s) => a + s.steps.length + 1, 0) + step;
  progressEl.style.transform = `scaleX(${done / all})`;
}

let lastProjector: boolean | null = null;
function applyModes(blackout: boolean, projector: boolean, instant = false) {
  blackoutEl.hidden = preview || !blackout;
  if (projector !== lastProjector) {
    const first = lastProjector === null;
    lastProjector = projector;
    document.documentElement.classList.toggle('projector', projector);
    scene.setProjector(projector, instant || first);
    if (!first) toast(projector ? 'Modo proyector: alto contraste' : 'Modo papel estándar');
  }
}

/* Cada cuadro: los paneles en vuelo se proyectan con la cámara; el actual, en reposo, queda plano y nítido. */
scene.onFrame(() => {
  const fly = scene.flying();
  const slabs: Parameters<typeof scene.setSlabs>[0] = [];
  for (const el of Array.from(holder.children) as HTMLElement[]) {
    if (el === section && !fly) {
      el.style.transform = `translate(${offX}px, ${offY}px) scale(${scale})`;
      el.style.visibility = '';
      corners.set(el, scene.frameNow());
    }
    const frame = corners.get(el);
    if (frame) for (const card of glassOf.get(el) ?? []) slabs.push({ frame, ...cardBox(card, el) });
    if (el === section && !fly) continue;
    const c = corners.get(el);
    if (!c) continue;
    const q = c.map((p) => scene.toScreen(p));
    if (q.some((s) => s.behind)) { el.style.visibility = 'hidden'; continue; }
    el.style.visibility = '';
    el.style.transform = homography(q);
  }
  scene.setSlabs(slabs);
  /* Rótulos enganchados al 3D: durante el vuelo se miden desde donde va a quedar la cámara. */
  for (const { el, p } of pins) {
    const s = fly ? scene.projectRest(p[0], p[1], p[2]) : scene.project(p[0], p[1], p[2]);
    el.style.translate = `${((s.x - offX) / scale).toFixed(1)}px ${((s.y - offY) / scale).toFixed(1)}px`;
    el.style.visibility = s.behind ? 'hidden' : '';
  }
});

/* Puntero láser: el presentador desliza el dedo sobre la vista previa del /admin y aparece acá,
   con una estela corta que se desvanece. Se dibuja en un canvas propio, encima de todo. */
{
  const cv = document.createElement('canvas');
  cv.className = 'laser';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d')!;
  const trail: { x: number; y: number; t: number }[] = [];
  let head: { x: number; y: number } | null = null;
  let alpha = 0;
  let raf = 0;
  const TRAIL_MS = 320;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * d;
    cv.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  size();
  addEventListener('resize', size);
  const draw = () => {
    const now = performance.now();
    while (trail.length && now - trail[0].t > TRAIL_MS) trail.shift();
    alpha += ((head ? 1 : 0) - alpha) * (head ? 0.35 : 0.14);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const r = Math.max(7, 14 * scale * 1.6);
    ctx.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1];
      const b = trail[i];
      const k = 1 - (now - b.t) / TRAIL_MS;
      ctx.strokeStyle = `rgba(29, 59, 255, ${0.45 * k * alpha})`;
      ctx.lineWidth = r * 1.1 * k;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    const last = head ?? trail[trail.length - 1];
    if (last && alpha > 0.01) {
      const g = ctx.createRadialGradient(last.x, last.y, 0, last.x, last.y, r * 3.2);
      g.addColorStop(0, `rgba(29, 59, 255, ${0.32 * alpha})`);
      g.addColorStop(1, 'rgba(29, 59, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(last.x, last.y, r * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(29, 59, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(last.x, last.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * alpha})`;
      ctx.beginPath();
      ctx.arc(last.x, last.y, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = alpha > 0.01 || trail.length ? requestAnimationFrame(draw) : 0;
  };
  sync.onPointer((p) => {
    if (p) {
      head = { x: offX + p.x * W * scale, y: offY + p.y * H * scale };
      trail.push({ ...head, t: performance.now() });
    } else head = null;
    if (!raf) raf = requestAnimationFrame(draw);
  });
}

sync.on((s) => {
  show(s.slide, s.step);
  applyModes(s.blackout, s.projector);
});
{
  const s = sync.get();
  show(s.slide, s.step, true);
  applyModes(s.blackout, s.projector, true);
}

if (import.meta.env.DEV) (window as unknown as { tl: typeof sync }).tl = sync;
if (preview) document.documentElement.classList.add('preview');
else {
  const go = (dir: 1 | -1) => {
    if (sync.get().blackout) { sync.set({ blackout: false }); return; }
    const patch = advance(sync.get(), dir);
    if (Object.keys(patch).length) sync.set(patch);
  };
  const toggleOverview = (force?: boolean) => {
    overviewEl.hidden = force !== undefined ? !force : !overviewEl.hidden;
  };
  railEls.forEach((li) => {
    li.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = hitoIndex(li.dataset.h!);
      if (idx >= 0) sync.set({ slide: idx, step: 0, blackout: false });
    });
  });
  overviewEl.addEventListener('click', (e) => {
    e.stopPropagation();
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-jump]');
    if (btn) {
      sync.set({ slide: Number(btn.dataset.jump), step: 0, blackout: false });
      toggleOverview(false);
    }
  });
  blackoutEl.addEventListener('click', (e) => {
    e.stopPropagation();
    sync.set({ blackout: false });
  });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (!overviewEl.hidden) toggleOverview(false);
      else if (sync.get().blackout) sync.set({ blackout: false });
      return;
    }
    if (k === 'g') { e.preventDefault(); toggleOverview(); return; }
    if (!overviewEl.hidden) return;
    if (k === 'b' || e.key === '.') { e.preventDefault(); sync.set({ blackout: !sync.get().blackout }); return; }
    if (k === 'p') { e.preventDefault(); sync.set({ projector: !sync.get().projector }); return; }
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(-1); }
    else if (e.key === 'Home') sync.set({ slide: 0, step: 0, blackout: false });
    else if (e.key === 'End') sync.set({ slide: MAIN - 1, step: 0, blackout: false });
    else if (k === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  });
  addEventListener('click', (e) => {
    if (!overviewEl.hidden) return;
    if ((e.target as HTMLElement).closest('.rail li, .overview, .blackout')) return;
    go(e.clientX < innerWidth * 0.2 ? -1 : 1);
  });
  let idle = 0;
  addEventListener('mousemove', () => {
    document.documentElement.classList.remove('idle');
    clearTimeout(idle);
    idle = window.setTimeout(() => document.documentElement.classList.add('idle'), 2500);
  });
}
