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
const textTweens = new WeakMap<HTMLElement, gsap.core.Tween>();
const killText = (el: HTMLElement) => {
  textTweens.get(el)?.kill();
  textTweens.delete(el);
};
/** Texto que se decodifica de izquierda a derecha, como un código que se asigna. */
export function scramble(el: HTMLElement, duration = 0.6) {
  const full = (el.dataset.full ??= el.textContent ?? '');
  killText(el);
  const o = { p: 0 };
  textTweens.set(
    el,
    gsap.to(o, {
      p: 1, duration, ease: 'power2.out',
      onUpdate: () => {
        const n = Math.floor(o.p * full.length);
        el.textContent = full.slice(0, n) + Array.from(full.slice(n), (ch) => (/[\s\-·.]/.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      },
      onComplete: () => {
        el.textContent = full;
        textTweens.delete(el);
      },
    }),
  );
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
      /* Convergencia espacial controlada: llegan desde atrás en perspectiva y hacen foco nítido. */
      el.classList.add('k-open');
      gsap.set(el.querySelectorAll('.wi'), { perspective: 900 });
      gsap.fromTo(chars,
        { z: () => rnd(-640, -220), x: () => rnd(-120, 120), y: () => rnd(-70, 70), rotateY: () => rnd(-42, 42), rotateX: () => rnd(-24, 24), opacity: 0, filter: 'blur(6px)' },
        { ...done, duration: 1.05, ease: 'expo.out', stagger: { each: each * 0.75, from: 'random' }, onComplete: () => el.classList.remove('k-open') });
      land = 0.95;
      break;
    }
    case 'stretch': {
      /* Tipografía variable editorial: entra condensada y se expande con precisión suiza. */
      gsap.fromTo(chars,
        { fontVariationSettings: vf(64, 900), scaleY: 1.32, yPercent: 45, opacity: 0, transformOrigin: '50% 100%' },
        { keyframes: [
          { fontVariationSettings: vf(Math.min(110, S + 18), Math.max(400, W - 260)), scaleY: 0.96, yPercent: 0, opacity: 1, duration: 0.42, ease: 'power3.out' },
          { fontVariationSettings: vf(S, W), scaleY: 1, duration: 0.55, ease: 'expo.out' },
        ], stagger: { each: each * 0.85, from: 'start' }, onComplete: () => gsap.set(chars, { clearProps: 'fontVariationSettings' }) });
      land = 0.95;
      break;
    }
    case 'slice': {
      /* El título se corta en franjas limpias que encastran desde lados opuestos. */
      const N = 4;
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
        tl.fromTo(l, { x: dir * rnd(260, 520), skewX: dir * -10, opacity: 0 }, { x: 0, skewX: 0, opacity: 1, duration: 0.8, ease: 'expo.out' }, i * 0.055);
      });
      tl.fromTo(layers, { color: 'var(--accent)' }, { color: '', duration: 0.5, ease: 'power2.out' }, 0.16);
      land = 0.9;
      break;
    }
    case 'decode': {
      /* Cada letra se decodifica rápido al aterrizar en su línea. */
      chars.forEach((c, i) => {
        const real = (c.dataset.ch ??= c.textContent ?? '');
        const o = { p: 0 };
        const d = i * each * 1.1;
        gsap.fromTo(c, { y: -24, opacity: 0, fontVariationSettings: vf(S, 300) }, { y: 0, opacity: 1, fontVariationSettings: vf(S, W), duration: 0.65, ease: 'power3.out', delay: d, onComplete: () => gsap.set(c, { clearProps: 'fontVariationSettings' }) });
        killText(c);
        textTweens.set(c, gsap.to(o, { p: 1, duration: 0.38, delay: d, ease: 'none', onUpdate: () => (c.textContent = o.p < 1 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : real), onComplete: () => { c.textContent = real; textTweens.delete(c); } }));
      });
      land = n * each * 1.1 + 0.45;
      break;
    }
    case 'drop': {
      /* Caída arquitectónica con peso y asentamiento seco, sin rebote elástico caricaturesco. */
      gsap.fromTo(chars,
        { y: -110, rotate: () => rnd(-6, 6), opacity: 0, transformOrigin: '50% 100%' },
        { y: 0, rotate: 0, opacity: 1, duration: 0.72, ease: 'expo.out', stagger: { each: each * 0.9, from: 'start' } });
      land = n * each * 0.9 + 0.7;
      break;
    }
    default: {
      /* Volteo limpio desde la máscara con barrido de peso. */
      gsap.fromTo(chars, { yPercent: 112, rotateX: -72, opacity: 0, fontVariationSettings: vf(S, 260) },
        { yPercent: 0, rotateX: 0, opacity: 1, fontVariationSettings: vf(S, W), duration: 0.9, ease: 'expo.out', stagger: each * 0.85, transformOrigin: '50% 100%', onComplete: () => gsap.set(chars, { clearProps: 'fontVariationSettings' }) });
    }
  }
  heroWord(el, land);
}

/** La palabra destacada (`em`) entra con énfasis medido y preciso. */
function heroWord(el: HTMLElement, at: number) {
  const hero = Array.from(el.querySelectorAll<HTMLElement>(':scope > em .c, :scope > .w em .c, em .c'));
  if (!hero.length || el.dataset.fx === 'slice') return;
  gsap.fromTo(hero, { scale: 1.45, opacity: 0, filter: 'blur(5px)', y: -12 },
    { scale: 1, opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.48, ease: 'expo.out', stagger: 0.025, delay: at * 0.5, overwrite: 'auto' });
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
      killText(el);
      if (instant) { o.v = to; put(); break; }
      textTweens.set(el, gsap.to(o, { v: to, duration: 1.15, ease: 'power3.out', onUpdate: put, onComplete: () => { put(); textTweens.delete(el); } }));
      gsap.fromTo(el, { scale: 0.94 }, { scale: 1, duration: 0.7, ease: 'expo.out', delay: 0.2 });
      break;
    }
    case 'type': {
      const full = (el.dataset.full ??= el.textContent ?? '');
      const o = { n: 0 };
      gsap.set(el, { opacity: 1 });
      killText(el);
      el.textContent = instant ? full : '';
      if (!instant) {
        textTweens.set(el, gsap.to(o, { n: full.length, duration: Math.min(1.4, full.length * 0.025), ease: 'none', onUpdate: () => (el.textContent = full.slice(0, Math.round(o.n))), onComplete: () => textTweens.delete(el) }));
      }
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
 * Foco en la decisión: lo que queda debajo (o demasiado cerca del canto superior del vidrio)
 * se retira limpiamente (opacidad 0) para que D-00X no pise ni deje fantasmas detrás del cristal.
 */
const behind = new WeakMap<HTMLElement, HTMLElement[]>();
function focusDec(dec: HTMLElement, on: boolean, instant = false) {
  const sec = dec.closest<HTMLElement>('.slide');
  if (!sec) return;
  if (on) {
    /* Incluye el desborde del vidrio (--gpad: 22px) + aire visual de 32px. */
    const gpad = parseFloat(getComputedStyle(dec).getPropertyValue('--gpad')) || 22;
    const top = dec.offsetTop - gpad - 32;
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
    gsap.to(list, { opacity: 0, y: -14, duration: instant ? 0 : 0.45, ease: 'power2.inOut', overwrite: 'auto' });
  } else {
    const list = behind.get(dec) ?? [];
    gsap.to(list, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
    behind.delete(dec);
  }
}

export function hide(el: HTMLElement) {
  if (el.classList.contains('dec')) focusDec(el, false);
  killText(el);
  el.querySelectorAll<HTMLElement>('[data-a="count"], .c, .chip, code, b').forEach(killText);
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
      /* Expansión medida hacia adelante con desenfoque limpio. */
      const rs = chars.map((c) => c.getBoundingClientRect());
      const cx = rs.reduce((a, r) => a + r.left + r.width / 2, 0) / n;
      const cy = rs.reduce((a, r) => a + r.top + r.height / 2, 0) / n;
      chars.forEach((c, i) => {
        const dx = rs[i].left + rs[i].width / 2 - cx, dy = rs[i].top + rs[i].height / 2 - cy;
        gsap.to(c, { x: dx * rnd(0.45, 0.9), y: dy * rnd(0.8, 1.5) + rnd(-20, 20), scale: rnd(1.35, 1.85), rotate: rnd(-12, 12), opacity: 0, filter: 'blur(6px)', duration: 0.55, ease: 'power3.in', delay: rnd(0, 0.08) });
      });
      break;
    }
    case 'wind':
      /* Barrido lateral limpio desde la última letra. */
      gsap.to(chars, { x: () => rnd(-520, -260), y: () => rnd(-40, 20), rotate: () => rnd(-22, 8), opacity: 0, duration: 0.58, ease: 'power2.in', stagger: { each: Math.min(0.014, 0.28 / n), from: 'end' } });
      break;
    case 'squash':
      /* Se comprimen hacia el centro con el eje de ancho y se apagan. */
      gsap.to(chars, { fontVariationSettings: '"wdth" 62, "wght" 900', scaleY: 0.06, opacity: 0, duration: 0.45, ease: 'power4.in', stagger: { each: Math.min(0.014, 0.25 / n), from: 'center' }, transformOrigin: '50% 60%' });
      break;
    case 'scramble':
      /* Se desarman en glifos y se apagan en orden. */
      chars.forEach((c) => {
        const d = rnd(0, 0.22);
        killText(c);
        textTweens.set(c, gsap.to({}, { duration: 0.3, delay: d, onUpdate: () => (c.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]) }));
        gsap.to(c, { opacity: 0, y: -12, duration: 0.24, delay: d + 0.22, ease: 'power2.in' });
      });
      break;
    default:
      /* Volteo inverso: se acuestan hacia atrás dentro de la máscara. */
      gsap.to(chars, { yPercent: -110, rotateX: 80, opacity: 0, duration: 0.45, ease: 'power3.in', stagger: Math.min(0.018, 0.32 / n), transformOrigin: '50% 0%' });
  }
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
