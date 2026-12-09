import type { SceneSpec } from './scene';
import type { State } from './sync';
import { part1 } from './slides/part1';
import { part2 } from './slides/part2';
import { part3 } from './slides/part3';

export interface Slide {
  id: string;
  /** Acto de la narrativa. */
  act: 'Apertura' | 'La propuesta' | 'Costo y continuidad' | 'Cómo se mide' | 'Qué decide solo' | 'El pedido';
  /** Hito de la cátedra, si el slide pertenece a uno. */
  hito?: string;
  /** Título corto, para el presentador. */
  label: string;
  /** Duración planificada, en segundos. */
  dur: number;
  /** Qué revela cada clic dentro del slide (paso 1, 2, …). */
  steps: string[];
  /** Qué decir: una idea por renglón. */
  notes: string[];
  /** Aviso para quien presenta (dato a confirmar, contenido reconstruido). */
  warn?: string;
  html: string;
  scene: (step: number) => SceneSpec;
}

export const SLIDES: Slide[] = [...part1, ...part2, ...part3];
export const HITOS = ['H01', 'H02', 'H03', 'H04', 'H05', 'H06', 'H07', 'H08', 'H09', 'H10', 'H11'];
export const TOTAL = SLIDES.reduce((s, x) => s + x.dur, 0);

/** Segundos planificados hasta el final del slide `i` (inclusive). */
export const planUntil = (i: number) => SLIDES.slice(0, i + 1).reduce((s, x) => s + x.dur, 0);

/** Un clic hacia adelante o hacia atrás: primero los pasos, después el slide. */
export function advance(s: State, dir: 1 | -1): Partial<State> {
  const slide = SLIDES[s.slide];
  if (dir === 1) {
    if (s.step < slide.steps.length) return { step: s.step + 1 };
    if (s.slide >= SLIDES.length - 1) return {};
    const patch: Partial<State> = { slide: s.slide + 1, step: 0 };
    /* El cronómetro arranca solo al salir de la portada. */
    if (s.slide === 0 && !s.started && s.paused === 0) patch.started = Date.now();
    return patch;
  }
  if (s.step > 0) return { step: s.step - 1 };
  if (s.slide === 0) return {};
  return { slide: s.slide - 1, step: SLIDES[s.slide - 1].steps.length };
}

export const fmt = (ms: number) => {
  const neg = ms < 0;
  const t = Math.floor(Math.abs(ms) / 1000);
  return `${neg ? '−' : ''}${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
