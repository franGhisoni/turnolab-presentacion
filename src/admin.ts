import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import './admin.css';
import { advance, fmt, planUntil, SLIDES, TOTAL } from './deck';
import { createSync } from './sync';

/**
 * Vista del presentador: qué decir en cada slide, qué revela el próximo clic,
 * cronómetro contra el plan y control de la pantalla principal.
 */
const sync = createSync();
const root = document.querySelector<HTMLElement>('#admin')!;

root.innerHTML = `
  <header class="bar">
    <button class="clock" title="Iniciar o pausar el cronómetro"><b>0:00</b><small>de ${fmt(TOTAL * 1000)}</small></button>
    <div class="pace"><b>Sin iniciar</b><small></small></div>
    <div class="where"><b></b><small></small></div>
    <span class="link" title="Conexión con las otras pantallas"></span>
  </header>
  <main>
    <section class="now">
      <div class="meta"><span class="hito"></span><span class="act"></span><span class="slot"></span></div>
      <h1></h1>
      <ol class="dots"></ol>
      <p class="warn"></p>
      <h2>Qué decir</h2>
      <ul class="notes"></ul>
    </section>
    <aside>
      <div class="next"><small>Próximo clic</small><b></b><span></span></div>
      <div class="mini"><iframe title="Vista previa" loading="lazy"></iframe></div>
      <div class="tools">
        <button data-do="timer">Iniciar cronómetro</button>
        <button data-do="reset">Reiniciar</button>
        <button data-do="list">Ir a un slide</button>
        <button data-do="mini">Vista previa</button>
      </div>
    </aside>
  </main>
  <nav class="list" hidden><ol>${SLIDES.map((s, i) => `<li data-i="${i}"><i>${String(i + 1).padStart(2, '0')}</i><span>${s.hito ?? s.act}</span><b>${s.label}</b><small>${fmt(s.dur * 1000)}</small></li>`).join('')}</ol></nav>
  <footer class="keys">
    <button data-do="prev" aria-label="Anterior">‹ Anterior</button>
    <button data-do="next" aria-label="Siguiente">Siguiente ›</button>
  </footer>`;

const $ = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!;
const clock = $('.clock b');
const pace = $('.pace');
const list = $('.list');
const mini = $('.mini');
const frame = $<HTMLIFrameElement>('.mini iframe');
let slideAt = Date.now();
let lastSlide = -1;

function render() {
  const s = sync.get();
  const slide = SLIDES[s.slide];
  if (s.slide !== lastSlide) {
    lastSlide = s.slide;
    slideAt = Date.now();
    $('.now').scrollTop = 0;
  }
  $('.where b').textContent = `${s.slide + 1} / ${SLIDES.length}`;
  $('.where small').textContent = slide.steps.length ? `paso ${s.step} de ${slide.steps.length}` : 'sin pasos';
  $('.hito').textContent = slide.hito ?? '';
  $('.hito').hidden = !slide.hito;
  $('.act').textContent = slide.act;
  $('.now h1').textContent = slide.label;
  $('.dots').innerHTML = ['Entrada', ...slide.steps]
    .map((label, i) => `<li class="${i < s.step ? 'done' : i === s.step ? 'on' : ''}"><i></i>${label}</li>`)
    .join('');
  const warn = $('.warn');
  warn.textContent = slide.warn ?? '';
  warn.hidden = !slide.warn;
  $('.notes').innerHTML = slide.notes.map((n) => `<li>${n}</li>`).join('');

  const nextEl = $('.next');
  const upcoming = SLIDES[s.slide + 1];
  if (s.step < slide.steps.length) {
    nextEl.querySelector('b')!.textContent = slide.steps[s.step];
    nextEl.querySelector('span')!.textContent = 'en este slide';
  } else if (upcoming) {
    nextEl.querySelector('b')!.textContent = upcoming.label;
    nextEl.querySelector('span')!.textContent = `slide ${s.slide + 2} · ${upcoming.hito ?? upcoming.act}`;
  } else {
    nextEl.querySelector('b')!.textContent = 'Fin de la presentación';
    nextEl.querySelector('span')!.textContent = '';
  }
  list.querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i === s.slide));
  $('[data-do="timer"]').textContent = s.started ? 'Pausar cronómetro' : s.paused ? 'Reanudar cronómetro' : 'Iniciar cronómetro';
  tick();
}

function tick() {
  const s = sync.get();
  const slide = SLIDES[s.slide];
  const ms = sync.elapsed();
  clock.textContent = fmt(ms);
  $('.slot').textContent = `${fmt(Date.now() - slideAt)} en este slide · plan ${fmt(slide.dur * 1000)}`;
  root.classList.toggle('running', !!s.started);
  if (!s.started && !s.paused) {
    pace.className = 'pace';
    pace.querySelector('b')!.textContent = 'Sin iniciar';
    pace.querySelector('small')!.textContent = 'arranca al salir de la portada';
    return;
  }
  /* Dónde deberíamos estar según el plan, contando los pasos del slide actual. */
  const before = s.slide ? planUntil(s.slide - 1) : 0;
  const expected = (before + (slide.dur * (s.step + 1)) / (slide.steps.length + 1)) * 1000;
  const delta = ms - expected;
  const state = delta > 25000 ? 'late' : delta < -25000 ? 'early' : 'ok';
  pace.className = `pace ${state}`;
  pace.querySelector('b')!.textContent = state === 'late' ? `Atrasado ${fmt(delta)}` : state === 'early' ? `Adelantado ${fmt(-delta)}` : 'En ritmo';
  pace.querySelector('small')!.textContent = `quedan ${fmt(Math.max(0, TOTAL * 1000 - ms))}`;
}

const go = (dir: 1 | -1) => {
  const patch = advance(sync.get(), dir);
  if (Object.keys(patch).length) sync.set(patch);
  navigator.vibrate?.(12);
};

root.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const li = t.closest<HTMLElement>('.list li');
  if (li) {
    sync.set({ slide: Number(li.dataset.i), step: 0 });
    list.hidden = true;
    return;
  }
  if (t.closest('.clock')) return toggleTimer();
  const act = t.closest<HTMLElement>('[data-do]')?.dataset.do;
  if (act === 'next') go(1);
  else if (act === 'prev') go(-1);
  else if (act === 'timer') toggleTimer();
  else if (act === 'reset') {
    if (confirm('¿Volver a la portada y poner el cronómetro en cero?')) sync.set({ slide: 0, step: 0, started: null, paused: 0 });
  } else if (act === 'list') list.hidden = !list.hidden;
  else if (act === 'mini') {
    const on = mini.classList.toggle('on');
    frame.src = on ? '/?preview&lite' : 'about:blank';
  }
});

function toggleTimer() {
  const s = sync.get();
  if (s.started) sync.set({ started: null, paused: Date.now() - s.started });
  else sync.set({ started: Date.now() - s.paused });
}

addEventListener('keydown', (e) => {
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(1); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(-1); }
  else if (e.key === 'Escape') list.hidden = true;
});

sync.on(render);
sync.onStatus((on) => {
  const link = $('.link');
  link.classList.toggle('on', on);
  link.title = on ? 'Conectado con las otras pantallas' : 'Sin servidor: solo sincroniza con ventanas de esta computadora';
});
render();
setInterval(tick, 500);
if (matchMedia('(min-width: 1100px)').matches) $('[data-do="mini"]').click();

/* Que el celular no se apague mientras se presenta. */
const wake = () => (navigator as Navigator & { wakeLock?: { request(t: string): Promise<unknown> } }).wakeLock?.request('screen').catch(() => {});
wake();
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && wake());
