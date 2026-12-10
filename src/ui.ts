/** Piezas de HTML que se repiten en los slides. */

type Tone = 'amber' | 'green' | 'red' | 'violet' | 'cyan' | 'bone';

const STATE_TONE: Record<string, Tone> = {
  SOLICITADO: 'amber', ASIGNADO: 'cyan', RECIBIDA: 'amber', CONFIRMADA: 'green', REALIZADO: 'green', REPUESTO: 'green',
  RECHAZADA: 'red', INTERRUMPIDO: 'red', 'EN_REVISIÓN': 'violet', PRELIMINAR: 'amber',
};

const attrs = (s?: number, a?: string, extra = '') =>
  `${s === undefined ? '' : ` data-s="${s}"`}${a ? ` data-a="${a}"` : ''}${extra ? ' ' + extra : ''}`;

/** Encabezado del slide: hito + nombre de la entrega. */
export const kick = (hito: string, name: string) =>
  `<div class="kicker" data-s="0"><b>${hito}</b><span>${name}</span></div>`;

/** Título cinético. */
export const title = (html: string, cls = '') => `<h1 class="title ${cls}" data-s="0" data-a="words">${html}</h1>`;

/** Estado del producto, con su color. */
export const chip = (state: string, s?: number, extra = '') =>
  `<span class="chip t-${STATE_TONE[state] ?? 'bone'}"${attrs(s, undefined, extra)}>${state}</span>`;

/** Etiqueta de la cátedra: DATO CSV, SUPUESTO, HIPÓTESIS… */
export const tag = (t: string) => `<span class="tag">${t}</span>`;

/** Posición en el mundo 3D a la que se engancha un rótulo. */
export const pin = (p: readonly number[]) => `data-pin="${p.join(',')}"`;

/** El sello que cierra cada hito. */
export const decision = (s: number, id: string, decidimos: string, descartamos: string, revisamos: string) => `
<aside class="dec" data-s="${s}" data-a="stamp" data-dec="${id}">
  <div class="dec-id"><small>Recomendación</small><b>${id}</b></div>
  <dl>
    <div><dt>Les proponemos</dt><dd>${decidimos}</dd></div>
    <div class="no"><dt>No les vendemos</dt><dd>${descartamos}</dd></div>
    <div><dt>Lo revisamos si</dt><dd>${revisamos}</dd></div>
  </dl>
</aside>`;

/** Número grande que cuenta hasta su valor. */
export const count = (to: number, opts: { s?: number; dec?: number; pre?: string; suf?: string; cls?: string } = {}) =>
  `<span class="num ${opts.cls ?? ''}"${attrs(opts.s, 'count')} data-to="${to}" data-dec="${opts.dec ?? 0}" data-pre="${opts.pre ?? ''}" data-suf="${opts.suf ?? ''}">${opts.pre ?? ''}0${opts.suf ?? ''}</span>`;
