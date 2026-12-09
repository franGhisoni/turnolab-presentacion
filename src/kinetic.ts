import gsap from 'gsap';

/**
 * Animaciones de entrada de cada pieza de un slide. Una pieza declara su paso
 * con `data-s` y su tipo con `data-a`:
 *   words  título que entra palabra por palabra, de angosto a ancho
 *   count  número que cuenta hasta data-to
 *   type   texto que se escribe como en una terminal
 *   draw   trazo SVG que se dibuja
 *   grow / growy  barra que crece
 *   list   los hijos entran en cascada
 *   stamp  sello de decisión
 *   fade   solo opacidad (lo usan los rótulos enganchados al 3D)
 *   up     (por defecto) sube y hace foco
 */

const nf = (dec: number) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec });

const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Parte un título en palabras (máscara) y letras (lo que se mueve). */
function splitChars(el: HTMLElement) {
  if (el.dataset.split) return;
  el.dataset.split = '1';
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        for (const part of (child.textContent ?? '').split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); continue; }
          const w = document.createElement('span');
          w.className = 'w';
          const inner = document.createElement('span');
          inner.className = 'wi';
          for (const ch of Array.from(part)) {
            const c = document.createElement('span');
            c.className = 'c';
            c.textContent = ch;
            inner.appendChild(c);
          }
          w.appendChild(inner);
          frag.appendChild(w);
        }
        node.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== 'BR') walk(child);
    }
  };
  walk(el);
}

const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
/** Texto que se decodifica de izquierda a derecha, como un código que se asigna. */
export function scramble(el: HTMLElement, duration = 0.7) {
  const full = (el.dataset.full ??= el.textContent ?? '');
  const o = { p: 0 };
  gsap.killTweensOf(o);
  gsap.to(o, {
    p: 1, duration, ease: 'power2.out',
    onUpdate: () => {
      const n = Math.floor(o.p * full.length);
      el.textContent = full.slice(0, n) + Array.from(full.slice(n), (ch) => (/[\s\-·.]/.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    },
    onComplete: () => (el.textContent = full),
  });
}

/* ═══════════ Títulos: seis coreografías, cada título recibe la suya ═══════════ */

const TITLE_FX = ['depth', 'stretch', 'slice', 'decode', 'drop', 'fold'] as const;
type TitleFx = (typeof TITLE_FX)[number];
const hash = (t: string) => Array.from(t).reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
/** La misma slide siempre entra igual (pantalla y /admin coinciden); slides vecinas, distinto. */
function fxFor(el: HTMLElement): TitleFx {
  const k = el.dataset.k as TitleFx | undefined;
  if (k && TITLE_FX.includes(k)) return k;
  const sec = el.closest<HTMLElement>('.slide');
  const i = sec?.dataset.i ? Number(sec.dataset.i) : hash(el.textContent ?? '');
  return TITLE_FX[i % TITLE_FX.length];
}
const vf = (wdth: number, wght: number) => `"wdth" ${wdth}, "wght" ${wght}`;
const rnd = gsap.utils.random;

function titleIn(el: HTMLElement, instant: boolean) {
  const chars = Array.from(el.querySelectorAll<HTMLElement>('.c'));
  gsap.killTweensOf(chars);
  el.querySelectorAll('.k-slice').forEach((n) => n.remove());
  gsap.set(el, { visibility: 'visible' });
  const done = { x: 0, y: 0, z: 0, xPercent: 0, yPercent: 0, rotate: 0, rotateX: 0, rotateY: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1, filter: 'none' };
  if (instant) { gsap.set(chars, { ...done, clearProps: 'fontVariationSettings' }); return; }
  const cs = getComputedStyle(el);
  const W = Number(cs.fontWeight) || 750;
  const S = parseFloat(cs.fontStretch) || 84;
  const n = chars.length;
  const each = Math.min(0.035, 0.7 / Math.max(1, n));
  let fx = fxFor(el);
  if (fx === 'slice' && cs.display === 'inline') fx = 'stretch';
  el.dataset.fx = fx;
  let land = 1.1;

  switch (fx) {
    case 'depth': {
      /* Las letras llegan desde el fondo del espacio, desordenadas, y se acomodan en su lugar. */
      el.classList.add('k-open');
      gsap.set(el.querySelectorAll('.wi'), { perspective: 900 });
      gsap.fromTo(chars,
        { z: () => rnd(-2600, -900), x: () => rnd(-700, 700), y: () => rnd(-420, 420), rotateY: () => rnd(-160, 160), rotateX: () => rnd(-90, 90), opacity: 0, filter: 'blur(14px)' },
        { ...done, duration: 1.5, ease: 'expo.out', stagger: { each: each * 0.9, from: 'random' }, onComplete: () => el.classList.remove('k-open') });
      land = 1.3;
      break;
    }
    case 'stretch': {
      /* Ancho variable: entran comprimidas y altísimas, se estiran de más y vuelven, como un resorte. */
      gsap.fromTo(chars,
        { fontVariationSettings: vf(62, 900), scaleY: 2.6, yPercent: 60, opacity: 0, transformOrigin: '50% 100%' },
        { keyframes: [
          { fontVariationSettings: vf(125, 300), scaleY: 0.7, yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
          { fontVariationSettings: vf(S, W), scaleY: 1, duration: 0.9, ease: 'elastic.out(1.1, 0.42)' },
        ], stagger: { each, from: 'start' }, onComplete: () => gsap.set(chars, { clearProps: 'fontVariationSettings' }) });
      land = 1.25;
      break;
    }
    case 'slice': {
      /* El título se corta en franjas que llegan desde lados opuestos y encastran. */
      const N = 5;
      const html = el.innerHTML;
      gsap.set(chars, done);
      el.style.position = 'relative';
      const layers: HTMLElement[] = [];
      for (let i = 0; i < N; i++) {
        const d = document.createElement('div');
        d.className = 'k-slice';
        d.setAttribute('aria-hidden', 'true');
        d.innerHTML = html;
        /* Las piezas internas con paso propio se copian como están ahora, sin volver a animarse. */
        const live = Array.from(el.querySelectorAll<HTMLElement>('[data-s]'));
        d.querySelectorAll<HTMLElement>('[data-s]').forEach((x, j) => {
          x.removeAttribute('data-s');
          x.style.opacity = getComputedStyle(live[j]).opacity;
        });
        d.style.clipPath = `inset(${(i * 100) / N}% -5% ${100 - ((i + 1) * 100) / N}% -5%)`;
        el.appendChild(d);
        layers.push(d);
      }
      gsap.set(Array.from(el.children).filter((c) => !c.classList.contains('k-slice')), { visibility: 'hidden' });
      const tl = gsap.timeline({ onComplete: () => { layers.forEach((l) => l.remove()); gsap.set(el.children, { visibility: 'visible' }); } });
      layers.forEach((l, i) => {
        const dir = i % 2 ? 1 : -1;
        tl.fromTo(l, { x: dir * rnd(500, 1100), skewX: dir * -25, opacity: 0 }, { x: 0, skewX: 0, opacity: 1, duration: 0.95, ease: 'expo.out' }, i * 0.06);
      });
      tl.fromTo(layers, { color: 'var(--accent)' }, { color: '', duration: 0.6, ease: 'power2.out' }, 0.2);
      land = 1.15;
      break;
    }
    case 'decode': {
      /* Cada letra pasa por glifos al azar hasta dar con la suya, mientras cae a su lugar y engorda. */
      chars.forEach((c, i) => {
        const real = (c.dataset.ch ??= c.textContent ?? '');
        const o = { p: 0 };
        const d = i * each * 1.4;
        gsap.fromTo(c, { y: -40, opacity: 0, fontVariationSettings: vf(S, 150) }, { y: 0, opacity: 1, fontVariationSettings: vf(S, W), duration: 0.9, ease: 'power3.out', delay: d, onComplete: () => gsap.set(c, { clearProps: 'fontVariationSettings' }) });
        gsap.to(o, { p: 1, duration: 0.55, delay: d, ease: 'none', onUpdate: () => (c.textContent = o.p < 1 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : real), onComplete: () => (c.textContent = real) });
      });
      land = n * each * 1.4 + 0.6;
      break;
    }
    case 'drop': {
      /* Física: caen desde arriba, pican, se aplastan al tocar la línea y se enderezan. */
      chars.forEach((c, i) => {
        const d = i * each + rnd(0, 0.12);
        const r = rnd(-28, 28);
        gsap.timeline({ delay: d })
          .fromTo(c, { y: rnd(-900, -500), rotate: r, opacity: 1, scaleX: 0.85, scaleY: 1.2, transformOrigin: '50% 100%' }, { y: 0, rotate: r * 0.2, duration: 0.55, ease: 'power2.in' })
          .to(c, { scaleX: 1.35, scaleY: 0.62, duration: 0.07, ease: 'power1.out' })
          .to(c, { y: -38 - Math.abs(r), scaleX: 0.92, scaleY: 1.12, rotate: -r * 0.15, duration: 0.2, ease: 'power2.out' })
          .to(c, { y: 0, rotate: 0, scaleX: 1, scaleY: 1, duration: 0.42, ease: 'bounce.out' });
      });
      land = n * each + 1.25;
      break;
    }
    default: {
      /* Volteo desde la máscara con barrido de peso. */
      gsap.fromTo(chars, { yPercent: 120, rotateX: -95, opacity: 0, fontVariationSettings: vf(S, 200) },
        { yPercent: 0, rotateX: 0, opacity: 1, fontVariationSettings: vf(S, W), duration: 1.1, ease: 'expo.out', stagger: each, transformOrigin: '50% 100%', onComplete: () => gsap.set(chars, { clearProps: 'fontVariationSettings' }) });
    }
  }
  heroWord(el, land);
  /* Capa ambiente: cada tanto una onda de peso y ancho recorre el título, como si respirara. */
  if (fx !== 'slice') {
    gsap.timeline({ delay: land + 1.6, repeat: -1, repeatDelay: 4.5 })
      .fromTo(chars, { fontVariationSettings: vf(S, W), y: 0 }, { fontVariationSettings: vf(Math.min(125, S + 18), Math.min(900, W + 150)), y: -6, immediateRender: false, duration: 0.32, ease: 'sine.inOut', stagger: { each: 0.035, yoyo: true, repeat: 1 } })
      .set(chars, { clearProps: 'fontVariationSettings' });
  }
}

/** La palabra destacada (`em`) llega última y de golpe: escala, desenfoque y un temblor en la línea. */
function heroWord(el: HTMLElement, at: number) {
  const hero = Array.from(el.querySelectorAll<HTMLElement>(':scope > em .c, :scope > .w em .c, em .c'));
  if (!hero.length || el.dataset.fx === 'slice') return;
  gsap.fromTo(hero, { scale: 2.8, opacity: 0, filter: 'blur(10px)', y: -30 },
    { scale: 1, opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.5, ease: 'expo.in', stagger: 0.03, delay: at * 0.55, overwrite: 'auto' });
  gsap.fromTo(el, { x: 0 }, { keyframes: [{ x: -9, duration: 0.05 }, { x: 7, duration: 0.05 }, { x: -4, duration: 0.05 }, { x: 0, duration: 0.08 }], delay: at * 0.55 + 0.5 + hero.length * 0.03 });
}

/* ═══════════ Tarjetas de vidrio: la losa sube, se asienta con peso y después llega su contenido ═══════════ */
/** `base`: en el primer paso, las tarjetas esperan a que el título termine de entrar (jerarquía: primero el titular). */
function cardsIn(cards: HTMLElement[], base = 0) {
  const each = Math.min(0.09, 0.42 / Math.max(1, cards.length));
  cards.forEach((card, i) => {
    const d = base + i * each;
    gsap.fromTo(card, { opacity: 0, y: 90, x: (i - (cards.length - 1) / 2) * -18, scale: 0.82 },
      { opacity: 1, y: 0, x: 0, scale: 1, duration: 1.05, ease: 'expo.out', delay: d });
    /* Contenido secundario: llega 120 ms después de la losa, como si se revelara a través del vidrio. */
    const inner = Array.from(card.children) as HTMLElement[];
    gsap.fromTo(inner, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', delay: d + 0.12, stagger: 0.05 });
    card.querySelectorAll<HTMLElement>('.chip, code, b').forEach((c) => {
      if (/^[A-Z]{1,3}-?\d/.test(c.textContent?.trim() ?? '')) gsap.delayedCall(d + 0.2, () => scramble(c, 0.6));
    });
  });
}

/* ═══════════ Párrafos: entran palabra por palabra ═══════════ */
function isProse(el: HTMLElement) {
  if (!/^(P|BLOCKQUOTE|H2|H3|FIGCAPTION)$/.test(el.tagName)) return false;
  if (el.dataset.split || el.closest('.pinlabel, [data-pin]')) return false;
  if (el.querySelector('div, li, article, table, svg, img, canvas, section, ul, ol, p, figure, span, i, code')) return false;
  const t = el.textContent?.trim() ?? '';
  return t.length > 24 && t.length < 420;
}
function proseIn(el: HTMLElement) {
  splitChars(el);
  gsap.set(el, { opacity: 1, y: 0 });
  const words = Array.from(el.querySelectorAll<HTMLElement>('.wi'));
  gsap.fromTo(words, { yPercent: 110, rotate: 7, opacity: 0 },
    { yPercent: 0, rotate: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: Math.min(0.025, 0.55 / Math.max(1, words.length)), transformOrigin: '0% 100%' });
}

export function reveal(el: HTMLElement, instant = false) {
  const kind = el.dataset.a || (el.hasAttribute('data-pin') ? 'fade' : 'up');
  instant ||= RM;
  const t = instant ? 0 : 1;
  gsap.killTweensOf(el);

  switch (kind) {
    case 'words': {
      splitChars(el);
      gsap.set(el, { opacity: 1 });
      titleIn(el, instant);
      break;
    }
    case 'count': {
      const to = Number(el.dataset.to);
      const f = nf(Number(el.dataset.dec || 0));
      const o = { v: 0 };
      const put = () => (el.textContent = `${el.dataset.pre || ''}${f.format(o.v)}${el.dataset.suf || ''}`);
      gsap.set(el, { opacity: 1 });
      gsap.killTweensOf(o);
      if (instant) { o.v = to; put(); break; }
      gsap.to(o, { v: to, duration: 1.3, ease: 'power3.out', onUpdate: put, onComplete: put });
      gsap.fromTo(el, { scale: 0.9 }, { scale: 1, duration: 1.4, ease: 'elastic.out(1, 0.5)', delay: 0.9 });
      break;
    }
    case 'type': {
      const full = (el.dataset.full ??= el.textContent ?? '');
      const o = { n: 0 };
      gsap.set(el, { opacity: 1 });
      el.textContent = instant ? full : '';
      if (!instant) gsap.to(o, { n: full.length, duration: Math.min(1.6, full.length * 0.028), ease: 'none', onUpdate: () => (el.textContent = full.slice(0, Math.round(o.n))) });
      break;
    }
    case 'draw': {
      const paths = el instanceof SVGGeometryElement ? [el] : Array.from(el.querySelectorAll<SVGGeometryElement>('path, line, polyline, circle, rect'));
      gsap.set(el, { opacity: 1 });
      for (const p of paths) {
        const len = p.getTotalLength();
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2 * t, ease: 'power2.inOut' });
      }
      break;
    }
    case 'grow':
      gsap.fromTo(el, { opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 1.1 * t, ease: 'expo.out', transformOrigin: '0% 50%' });
      break;
    case 'growy':
      gsap.fromTo(el, { opacity: 1, scaleY: 0 }, { scaleY: 1, duration: 1.2 * t, ease: 'elastic.out(1, 0.6)', transformOrigin: '50% 100%' });
      break;
    case 'list': {
      gsap.set(el, { opacity: 1 });
      const kids = Array.from(el.children) as HTMLElement[];
      if (!instant && kids.some((k) => k.classList.contains('glassed'))) { cardsIn(kids, el.dataset.s === '0' ? 0.55 : 0); break; }
      gsap.fromTo(kids, { y: 34, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' },
        { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75 * t, stagger: Math.min(0.08, 0.45 / Math.max(1, kids.length)) * t, ease: 'back.out(1.3)', clearProps: 'clipPath' });
      break;
    }
    case 'stamp': {
      gsap.fromTo(el, { opacity: 0, y: 90, scaleY: 0.86, transformOrigin: '50% 100%' },
        { opacity: 1, y: 0, scaleY: 1, duration: 0.9 * t, ease: 'back.out(1.5)' });
      const code = el.querySelector<HTMLElement>('.dec-id b');
      if (code && !instant) gsap.delayedCall(0.2, () => scramble(code, 0.8));
      el.classList.remove('flash');
      if (!instant) requestAnimationFrame(() => el.classList.add('flash'));
      focusDec(el, true, instant);
      break;
    }
    case 'fade':
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.7 * t, ease: 'power2.out', delay: 0.5 * t });
      break;
    default:
      if (!instant && el.classList.contains('glassed')) { cardsIn([el], el.dataset.s === '0' ? 0.55 : 0); break; }
      if (!instant && isProse(el)) { proseIn(el); break; }
      /* Se destapa de arriba hacia abajo mientras sube: nítido, sin desenfoque. */
      gsap.fromTo(el, { opacity: 0, y: 36, clipPath: 'inset(0% 0% 100% 0%)' },
        { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85 * t, ease: 'expo.out', clearProps: 'clipPath' });
  }
  /* Los contadores sin paso propio arrancan junto con la pieza que los contiene. */
  if (kind !== 'count') el.querySelectorAll<HTMLElement>('[data-a="count"]:not([data-s])').forEach((c) => reveal(c, instant));
}

/**
 * Foco en la decisión: lo que queda debajo del panel de vidrio retrocede (se apaga y sube un poco),
 * así el vidrio refracta el fondo y no un texto encimado. Al volver un paso, todo regresa.
 */
const behind = new WeakMap<HTMLElement, HTMLElement[]>();
function focusDec(dec: HTMLElement, on: boolean, instant = false) {
  const sec = dec.closest<HTMLElement>('.slide');
  if (!sec) return;
  if (on) {
    const top = dec.offsetTop - 24;
    const list = (Array.from(sec.querySelectorAll<HTMLElement>('[data-s], .pinlabel')) as HTMLElement[]).filter((e) => {
      if (e === dec || dec.contains(e) || e.contains(dec) || e.closest('.title, .kicker')) return false;
      /* Un SVG no tiene offsetTop: se mide por la caja HTML que lo contiene. */
      const h = (e instanceof HTMLElement ? e : (e as Element).parentElement) as HTMLElement | null;
      if (!h) return false;
      let y = 0;
      for (let n: HTMLElement | null = h; n && n !== sec; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y + h.offsetHeight > top;
    });
    behind.set(dec, list);
    gsap.to(list, { opacity: 0.06, y: -16, duration: instant ? 0 : 0.6, ease: 'power2.inOut', overwrite: 'auto' });
  } else {
    const list = behind.get(dec) ?? [];
    gsap.to(list, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
    behind.delete(dec);
  }
}

export function hide(el: HTMLElement) {
  if (el.classList.contains('dec')) focusDec(el, false);
  gsap.killTweensOf(el);
  gsap.to(el, { opacity: 0, y: 14, duration: 0.25, overwrite: true });
}

/**
 * Salida de un slide: las letras del título caen con gravedad, cada una con su
 * impulso y su giro; el resto se va hacia arriba en cascada.
 */
export function exitSlide(el: HTMLElement, forward: boolean, instant = false, keep = false) {
  el.classList.add('leaving');
  if (instant || RM) { el.remove(); return; }
  const chars = Array.from(el.querySelectorAll<HTMLElement>('.title .c'));
  gsap.killTweensOf(chars);
  const body = Array.from(el.querySelectorAll<HTMLElement>('[data-s]')).filter((p) => !p.classList.contains('title') && !p.closest('.title'));
  const T = 0.95;
  const exitFx = EXIT_FX[((Number(el.dataset.i) || 0) + 2) % EXIT_FX.length];
  if (forward && chars.length && exitFx !== 'fall') exitChars(chars, exitFx);
  else if (forward && chars.length) {
    const ph = chars.map(() => ({ vx: (Math.random() - 0.5) * 420, vy: -(160 + Math.random() * 380), w: (Math.random() - 0.5) * 520 }));
    const o = { t: 0 };
    gsap.to(o, {
      t: T, duration: T, ease: 'none',
      onUpdate: () => {
        const tt = o.t;
        chars.forEach((c, i) => {
          const p = ph[i];
          gsap.set(c, { x: p.vx * tt, y: p.vy * tt + 0.5 * 3400 * tt * tt, rotate: p.w * tt, opacity: 1 - Math.max(0, tt - 0.55) / (T - 0.55) });
        });
      },
    });
  } else gsap.to(chars, { yPercent: forward ? -120 : 120, opacity: 0, duration: 0.45, ease: 'power3.in', stagger: 0.012 });
  gsap.to(el.querySelectorAll('.pinlabel'), { opacity: 0, duration: 0.3 });
  /* Con la cámara en vuelo el panel queda en el mundo y se aleja entero; si no, el contenido se retira. */
  if (keep) {
    gsap.to(el, { opacity: 0, duration: 0.9, delay: 1.9, ease: 'power2.in', onComplete: () => el.remove() });
    return;
  }
  gsap.to(body, { y: forward ? -40 : 40, opacity: 0, duration: 0.42, ease: 'power3.in', stagger: Math.min(0.04, 0.3 / Math.max(1, body.length)) });
  gsap.delayedCall(T + 0.05, () => el.remove());
}

/* ═══════════ Salidas: cada slide se va de una manera distinta a como entró ═══════════ */
const EXIT_FX = ['fall', 'burst', 'wind', 'squash', 'scramble', 'fold'] as const;
function exitChars(chars: HTMLElement[], fx: (typeof EXIT_FX)[number]) {
  const n = chars.length;
  switch (fx) {
    case 'burst': {
      /* Estallan hacia la cámara: cada letra se aleja del centro del título, crece y se desenfoca. */
      const rs = chars.map((c) => c.getBoundingClientRect());
      const cx = rs.reduce((a, r) => a + r.left + r.width / 2, 0) / n;
      const cy = rs.reduce((a, r) => a + r.top + r.height / 2, 0) / n;
      chars.forEach((c, i) => {
        const dx = rs[i].left + rs[i].width / 2 - cx, dy = rs[i].top + rs[i].height / 2 - cy;
        gsap.to(c, { x: dx * rnd(1.2, 2.4), y: dy * rnd(2, 4) + rnd(-60, 60), scale: rnd(2.5, 5), rotate: rnd(-40, 40), opacity: 0, filter: 'blur(12px)', duration: 0.7, ease: 'power3.in', delay: rnd(0, 0.12) });
      });
      break;
    }
    case 'wind':
      /* Un golpe de viento: se desprenden desde la última letra y salen volando de costado. */
      gsap.to(chars, { x: () => rnd(-1400, -700), y: () => rnd(-160, 60), rotate: () => rnd(-120, 40), opacity: 0, duration: 0.75, ease: 'power2.in', stagger: { each: Math.min(0.018, 0.35 / n), from: 'end' } });
      break;
    case 'squash':
      /* Se comprimen hacia el centro con el eje de ancho y quedan en una raya que se apaga. */
      gsap.to(chars, { fontVariationSettings: '"wdth" 62, "wght" 900', scaleY: 0.04, opacity: 0, duration: 0.55, ease: 'power4.in', stagger: { each: Math.min(0.015, 0.3 / n), from: 'center' }, transformOrigin: '50% 60%' });
      break;
    case 'scramble':
      /* Se desarman en glifos al azar y se apagan en desorden. */
      chars.forEach((c) => {
        const d = rnd(0, 0.35);
        gsap.to({}, { duration: 0.4, delay: d, onUpdate: () => (c.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]) });
        gsap.to(c, { opacity: 0, y: -14, duration: 0.25, delay: d + 0.3, ease: 'power2.in' });
      });
      break;
    default:
      /* Volteo inverso: se acuestan hacia atrás dentro de la máscara. */
      gsap.to(chars, { yPercent: -110, rotateX: 95, opacity: 0, duration: 0.5, ease: 'power3.in', stagger: Math.min(0.02, 0.4 / n), transformOrigin: '50% 0%' });
  }
}

/** Cortina entre actos: un paño de color barre la pantalla con el nombre del acto. */
export function curtain(stage: HTMLElement, label: string, index: string) {
  if (RM) return 0;
  const box = document.createElement('div');
  box.className = 'curtain';
  box.innerHTML = `<i></i><div class="curtain-in"><small>${index}</small><b>${label}</b></div>`;
  stage.appendChild(box);
  const panel = box.querySelector('i')!;
  const b = box.querySelector<HTMLElement>('b')!;
  splitChars(b);
  const chars = b.querySelectorAll('.c');
  const tl = gsap.timeline({ onComplete: () => box.remove() });
  tl.fromTo(panel, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.6, ease: 'expo.inOut' })
    .fromTo(chars, { yPercent: 115, fontWeight: 200 }, { yPercent: 0, fontWeight: 800, duration: 0.7, ease: 'expo.out', stagger: 0.03 }, 0.38)
    .fromTo(box.querySelector('small'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' }, 0.45)
    .to(chars, { yPercent: -115, duration: 0.45, ease: 'power3.in', stagger: 0.02 }, 1.35)
    .to(box.querySelector('small'), { opacity: 0, duration: 0.3 }, 1.35)
    .set(panel, { transformOrigin: '100% 50%' }, 1.6)
    .to(panel, { scaleX: 0, duration: 0.6, ease: 'expo.inOut' }, 1.6);
  return 1.75;
}

/** `data-at="2:hot 3-4:dim"`: clases que dependen del paso actual. */
export function applyAt(root: HTMLElement, step: number) {
  for (const el of root.querySelectorAll<HTMLElement>('[data-at]')) {
    for (const rule of el.dataset.at!.split(/\s+/)) {
      const [range, cls] = rule.split(':');
      const [a, b] = range.split('-').map(Number);
      el.classList.toggle(cls, step >= a && (b === undefined || Number.isNaN(b) || step <= b));
    }
  }
}
