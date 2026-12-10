import type { SceneSpec } from './scene';
import type { State } from './sync';
import { pitch } from './slides/pitch';

export type Speaker = 'Fernandez' | 'Ferreyra' | 'Ghisoni';

export interface Slide {
  id: string;
  /** Acto de la narrativa. */
  act: 'El problema' | 'La solución' | 'Cómo funciona' | 'Dónde corre' | 'Medición e IA' | 'Confianza y costo' | 'El piloto';
  /** Hito de la cátedra, si el slide pertenece a uno. */
  hito?: string;
  /** Orador asignado (editable por el grupo para la defensa). */
  speaker?: Speaker;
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
  /** Anexo: no entra en el recorrido normal; se abre desde la lista del /admin o el mapa (G) si preguntan. Van al final. */
  anexo?: boolean;
  /** Preguntas del banco (Q01…Q36) que este slide ayuda a responder. */
  /** Palabras clave para encontrarlo desde el buscador del /admin. */
  tags?: string[];
  qa?: string[];
  html: string;
  scene: (step: number) => SceneSpec;
}

export const SLIDES: Slide[] = pitch;
/** Capítulos del relato: el riel de arriba y el salto rápido del /admin. */
export const HITOS: string[] = [...new Set(SLIDES.map((s) => s.act))];
export const TOTAL = SLIDES.reduce((s, x) => s + x.dur, 0);
/** Cantidad de slides del recorrido; los anexos vienen después. */
export const MAIN = SLIDES.filter((s) => !s.anexo).length;
if (SLIDES.slice(MAIN).some((s) => !s.anexo)) throw new Error('Los anexos tienen que ir al final del mazo.');
/** Número visible: 01…24 en el recorrido, A1…A6 en los anexos. */
export const numero = (i: number) => (i < MAIN ? String(i + 1).padStart(2, '0') : `A${i - MAIN + 1}`);

/**
 * Reparto sugerido por acto para ensayar los pases de posta del Grupo 5
 * (se puede sobreescribir en cada slide con `speaker` o ajustar desde /admin).
 */
const DEFAULT_BY_ACT: Record<Slide['act'], Speaker> = {
  'El problema': 'Ghisoni',
  'La solución': 'Ghisoni',
  'Cómo funciona': 'Ferreyra',
  'Dónde corre': 'Ferreyra',
  'Medición e IA': 'Ferreyra',
  'Confianza y costo': 'Fernandez',
  'El piloto': 'Fernandez',
};
export const speakerOf = (i: number): Speaker => SLIDES[i]?.speaker ?? DEFAULT_BY_ACT[SLIDES[i].act];

/** Índice del primer slide de un hito dado (para salto rápido en Q&A). */
export const hitoIndex = (hito: string) => SLIDES.findIndex((s) => s.act === hito);

/** Segundos planificados hasta el final del slide `i` (inclusive). */
export const planUntil = (i: number) => SLIDES.slice(0, i + 1).reduce((s, x) => s + x.dur, 0);

/** Un clic hacia adelante o hacia atrás: primero los pasos, después el slide. */
export function advance(s: State, dir: 1 | -1): Partial<State> {
  const slide = SLIDES[s.slide];
  if (dir === 1) {
    if (s.step < slide.steps.length) return { step: s.step + 1 };
    /* El recorrido termina en el último slide principal: un clic de más no abre los anexos. */
    if (s.slide >= SLIDES.length - 1 || s.slide === MAIN - 1) return {};
    const patch: Partial<State> = { slide: s.slide + 1, step: 0 };
    /* El cronómetro arranca solo al salir de la portada. */
    if (s.slide === 0 && !s.started && s.paused === 0) patch.started = Date.now();
    return patch;
  }
  if (s.step > 0) return { step: s.step - 1 };
  if (s.slide === 0 || s.slide === MAIN) return {};
  return { slide: s.slide - 1, step: SLIDES[s.slide - 1].steps.length };
}

export const fmt = (ms: number) => {
  const neg = ms < 0;
  const t = Math.floor(Math.abs(ms) / 1000);
  return `${neg ? '−' : ''}${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
