import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import './admin.css';
import { advance, fmt, hitoIndex, HITOS, MAIN, numero, planUntil, SLIDES, speakerOf, TOTAL } from './deck';
import { createSync } from './sync';
import { BANCO } from './qa';

/**
 * Vista del presentador: qué decir en cada slide (sincronizado al paso),
 * reparto de oradores, salto rápido por hito para Q&A, cronómetro contra el plan
 * y control remoto de pausa y modo proyector.
 */
const sync = createSync();
const root = document.querySelector<HTMLElement>('#admin')!;

/* Tramos de cada orador en el recorrido: dónde arranca cada bloque seguido de la misma persona. */
const BLOCKS = SLIDES.slice(0, MAIN)
  .map((_, i) => i)
  .filter((i) => i === 0 || speakerOf(i) !== speakerOf(i - 1))
  .map((start) => ({ start, sp: speakerOf(start) }));
const SPEAKERS = [...new Set(BLOCKS.map((b) => b.sp))];
const blockOf = (i: number) => [...BLOCKS].reverse().find((b) => b.start <= i)!;

root.innerHTML = `
  <header class="bar">
    <button class="clock" title="Iniciar o pausar el cronómetro"><b>0:00</b><small>de ${fmt(TOTAL * 1000)}</small></button>
    <div class="pace"><b>Sin iniciar</b><small></small></div>
    <div class="where"><b></b><small></small></div>
    <span class="link" title="Conexión con las otras pantallas"></span>
    <button type="button" class="more" data-do="more" aria-expanded="false">Más</button>
  </header>
  <div class="drawer" hidden>
    <div class="sheet">
      <div class="tools">
        <button data-do="timer">Iniciar cronómetro</button>
        <button data-do="blackout" title="Tecla B">Pausa pantalla</button>
        <button data-do="projector" title="Tecla P">Alto contraste</button>
        <button data-do="list">Ir a un slide</button>
        <button data-do="mini">Ocultar vista</button>
        <button data-do="connect">Conectar celulares</button>
        <button data-do="reset">Reiniciar</button>
      </div>
      <div class="ask">
        <input type="search" class="qsearch" placeholder="Buscar pregunta o tema: costo, IA, salida, Q07…" autocomplete="off" enterkeyhint="search" />
        <div class="qres"></div>
      </div>
    </div>
  </div>
  <nav class="hitos" aria-label="Salto rápido por hito">
    ${SPEAKERS.map((sp) => `<button type="button" class="sp" data-sp="${sp}" title="Ir al tramo de ${sp}">${sp}</button>`).join('')}
    <i class="sep"></i>
    ${HITOS.map((h) => `<button type="button" data-hito="${h}">${h}</button>`).join('')}
  </nav>
  <div class="pad">
    <iframe title="Lo que ve la sala" loading="lazy"></iframe>
    <div class="touch" aria-label="Deslizá el dedo para señalar en la pantalla"><span>Deslizá para señalar</span></div>
  </div>
  <main>
    <section class="now">
      <div class="meta"><span class="hito"></span><span class="speaker"></span><span class="act"></span><span class="slot"></span></div>
      <h1></h1>
      <ol class="dots"></ol>
      <p class="warn"></p>
      <h2>Qué decir</h2>
      <ul class="notes"></ul>
    </section>
    <aside>
      <div class="next"><small>Próximo clic</small><b></b><span></span><em class="handoff" hidden></em></div>
    </aside>
  </main>
  <nav class="list" hidden>
    <div class="list-head"><b>Saltar a un slide</b><button type="button" data-do="list">Cerrar ✕</button></div>
    <ol>${SLIDES.map((s, i) => `<li data-i="${i}"${s.anexo ? ' class="anexo"' : ''}><i>${numero(i)}</i><span>${s.anexo ? 'Anexo' : s.hito ?? s.act}</span><b>${s.label}</b><em>${speakerOf(i)}</em><small>${s.anexo ? (s.qa ?? []).join(' ') : fmt(s.dur * 1000)}</small></li>`).join('')}</ol>
  </nav>
  <div class="modal" hidden>
    <div class="modal-box">
      <div class="modal-head"><b>Conectar celulares del grupo</b><button type="button" data-do="connect">Cerrar ✕</button></div>
      <p>Abrí esta dirección en los celulares conectados al mismo Wi-Fi. Todos quedan sincronizados en vivo.</p>
      <div class="urls"></div>
    </div>
  </div>
  <footer class="keys">
    <button data-do="prev" aria-label="Anterior">‹ Anterior</button>
    <button data-do="next" aria-label="Siguiente">Siguiente ›</button>
  </footer>`;

const $ = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!;
const clock = $('.clock b');
const pace = $('.pace');
const list = $('.list');
const modal = $('.modal');
const pad = $('.pad');
const frame = $<HTMLIFrameElement>('.pad iframe');
const drawer = $('.drawer');
let slideAt = Date.now();
let lastSlide = -1;
let lastNav = 0;

function activeNoteIndex(step: number, totalSteps: number, totalNotes: number) {
  if (totalNotes <= 1) return 0;
  if (totalSteps <= 0) return 0;
  if (totalNotes === totalSteps + 1) return Math.min(totalNotes - 1, step);
  return Math.min(totalNotes - 1, Math.round((step / totalSteps) * (totalNotes - 1)));
}

function render() {
  const s = sync.get();
  const slide = SLIDES[s.slide];
  const sp = speakerOf(s.slide);
  const changedSlide = s.slide !== lastSlide;
  if (changedSlide) {
    lastSlide = s.slide;
    slideAt = Date.now();
  }
  $('.where b').textContent = slide.anexo ? `Anexo ${numero(s.slide)}` : `${s.slide + 1} / ${MAIN}`;
  $('.where small').textContent = slide.steps.length ? `paso ${s.step} de ${slide.steps.length}` : 'sin pasos';
  $('.hito').textContent = slide.hito ?? '';
  $('.hito').hidden = !slide.hito;
  $('.speaker').textContent = sp;
  $('.act').textContent = slide.act;
  $('.now h1').textContent = slide.label;
  $('.dots').innerHTML = ['Entrada', ...slide.steps]
    .map((label, i) => `<li data-step="${i}" class="${i < s.step ? 'done' : i === s.step ? 'on' : ''}"><i></i>${label}</li>`)
    .join('');
  const warn = $('.warn');
  warn.textContent = slide.warn ?? '';
  warn.hidden = !slide.warn;

  const focusNote = activeNoteIndex(s.step, slide.steps.length, slide.notes.length);
  $('.notes').innerHTML = slide.notes
    .map((n, i) => `<li class="${i === focusNote ? 'cur' : i < focusNote ? 'past' : ''}">${n}</li>`)
    .join('');
  followNote(changedSlide, s.step);

  const nextEl = $('.next');
  const handoff = $('.handoff');
  const upcoming = SLIDES[s.slide + 1];
  handoff.hidden = true;
  if (s.step < slide.steps.length) {
    nextEl.querySelector('b')!.textContent = slide.steps[s.step];
    nextEl.querySelector('span')!.textContent = 'en este slide';
  } else if (upcoming) {
    nextEl.querySelector('b')!.textContent = upcoming.label;
    nextEl.querySelector('span')!.textContent = `slide ${s.slide + 2} · ${upcoming.hito ?? upcoming.act}`;
    const nextSp = speakerOf(s.slide + 1);
    if (nextSp !== sp) {
      handoff.textContent = `Pasa la posta → ${nextSp}`;
      handoff.hidden = false;
    }
  } else {
    nextEl.querySelector('b')!.textContent = 'Fin de la presentación';
    nextEl.querySelector('span')!.textContent = 'Listos para preguntas del jurado';
  }

  root.querySelectorAll<HTMLElement>('.hitos [data-hito]').forEach((b) => {
    b.classList.toggle('on', b.dataset.hito === (slide.hito ?? slide.act));
  });
  root.querySelectorAll<HTMLElement>('.hitos [data-sp]').forEach((b) => {
    b.classList.toggle('on', s.slide < MAIN && b.dataset.sp === speakerOf(s.slide));
  });
  list.querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i === s.slide));
  $('[data-do="timer"]').textContent = s.started ? 'Pausar cronómetro' : s.paused ? 'Reanudar cronómetro' : 'Iniciar cronómetro';
  const bBtn = $('[data-do="blackout"]');
  bBtn.classList.toggle('active-warn', s.blackout);
  bBtn.textContent = s.blackout ? 'Reanudar pantalla' : 'Pausa pantalla';
  const pBtn = $('[data-do="projector"]');
  pBtn.classList.toggle('active', s.projector);
  pBtn.textContent = s.projector ? 'Alto contraste: ON' : 'Alto contraste';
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
  const now = Date.now();
  if (now - lastNav < 160) return;
  lastNav = now;
  const patch = advance(sync.get(), dir);
  if (Object.keys(patch).length) sync.set({ ...patch, blackout: false });
  navigator.vibrate?.(12);
};

async function openConnect() {
  const showModal = modal.hidden;
  modal.hidden = !showModal;
  if (!showModal) return;
  const box = $('.urls');
  box.innerHTML = '<small>Buscando direcciones de red…</small>';
  try {
    const res = await fetch('/api/info');
    const data = (await res.json()) as { urls: string[] };
    const urls = data.urls.length ? data.urls : [location.href];
    box.innerHTML = urls
      .map((u) => `<div class="url-row"><code>${u}</code><button type="button" data-copy="${u}">Copiar</button></div>`)
      .join('');
  } catch {
    box.innerHTML = `<div class="url-row"><code>${location.href}</code><button type="button" data-copy="${location.href}">Copiar</button></div>`;
  }
}

root.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const copyBtn = t.closest<HTMLElement>('[data-copy]');
  if (copyBtn) {
    navigator.clipboard?.writeText(copyBtn.dataset.copy!).catch(() => {});
    copyBtn.textContent = 'Copiado';
    setTimeout(() => (copyBtn.textContent = 'Copiar'), 1400);
    return;
  }
  const spBtn = t.closest<HTMLElement>('[data-sp]');
  if (spBtn) {
    /* Primer toque: el primer tramo de esa persona. Si ya está en uno suyo, salta al siguiente. */
    const mine = BLOCKS.filter((b) => b.sp === spBtn.dataset.sp);
    const cur = sync.get().slide;
    const here = cur < MAIN ? blockOf(cur) : null;
    const next = here && here.sp === spBtn.dataset.sp ? mine.find((b) => b.start > here.start) ?? mine[0] : mine[0];
    sync.set({ slide: next.start, step: 0, blackout: false });
    return;
  }
  const hitoBtn = t.closest<HTMLElement>('[data-hito]');
  if (hitoBtn) {
    const idx = hitoIndex(hitoBtn.dataset.hito!);
    if (idx >= 0) sync.set({ slide: idx, step: 0, blackout: false });
    return;
  }
  if (t === drawer) return setMore(false);
  const goBtn = t.closest<HTMLElement>('[data-go]');
  if (goBtn) {
    const i = Number(goBtn.dataset.go);
    /* En preguntas se proyecta el slide completo, con todos sus pasos a la vista. */
    sync.set({ slide: i, step: SLIDES[i].steps.length, blackout: false });
    setMore(false);
    return;
  }
  const qq = t.closest<HTMLElement>('.qhit .qq');
  if (qq) {
    qq.parentElement!.classList.toggle('open');
    return;
  }
  const dot = t.closest<HTMLElement>('.dots li[data-step]');
  if (dot) {
    sync.set({ step: Number(dot.dataset.step), blackout: false });
    return;
  }
  const li = t.closest<HTMLElement>('.list li');
  if (li) {
    sync.set({ slide: Number(li.dataset.i), step: 0, blackout: false });
    list.hidden = true;
    return;
  }
  if (t.closest('.clock')) return toggleTimer();
  const act = t.closest<HTMLElement>('[data-do]')?.dataset.do;
  if (act === 'next') go(1);
  else if (act === 'prev') go(-1);
  else if (act === 'timer') toggleTimer();
  else if (act === 'blackout') sync.set({ blackout: !sync.get().blackout });
  else if (act === 'projector') sync.set({ projector: !sync.get().projector });
  else if (act === 'connect') void openConnect();
  else if (act === 'reset') {
    if (confirm('¿Volver a la portada y poner el cronómetro en cero en todas las pantallas?')) sync.reset();
  } else if (act === 'list') { list.hidden = !list.hidden; setMore(false); }
  else if (act === 'mini') setPad(pad.hidden);
  else if (act === 'more') setMore(drawer.hidden);
});

/* Gestos swipe en celular sobre el área de notas (solo si el gesto es claramente horizontal). */
let touchX = 0;
let touchY = 0;
$('.now').addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1) return;
  touchX = e.touches[0].clientX;
  touchY = e.touches[0].clientY;
}, { passive: true });
$('.now').addEventListener('touchend', (e) => {
  if (e.changedTouches.length !== 1) return;
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.8) go(dx < 0 ? 1 : -1);
}, { passive: true });

function toggleTimer() {
  const s = sync.get();
  if (s.started) sync.set({ started: null, paused: Date.now() - s.started });
  else sync.set({ started: Date.now() - s.paused });
}

addEventListener('keydown', (e) => {
  if ((e.target as HTMLElement).closest('input, textarea')) {
    if (e.key === 'Escape') (e.target as HTMLInputElement).blur();
    return;
  }
  const k = e.key.toLowerCase();
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(1); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(-1); }
  else if (k === 'b' || e.key === '.') { e.preventDefault(); sync.set({ blackout: !sync.get().blackout }); }
  else if (k === 'p') { e.preventDefault(); sync.set({ projector: !sync.get().projector }); }
  else if (e.key === 'Escape') { list.hidden = true; modal.hidden = true; }
});

sync.on(render);
sync.onStatus((on) => {
  const link = $('.link');
  link.classList.toggle('on', on);
  link.title = on ? 'Conectado con las otras pantallas' : 'Sin servidor: solo sincroniza con ventanas de esta computadora';
});
/* El guion acompaña al clic: el párrafo que toca decir sube a la vista sin tocar la pantalla. */
function followNote(changedSlide: boolean, step: number) {
  const now = $('.now');
  const cur = $('.notes').querySelector<HTMLElement>('li.cur');
  if (!cur) return;
  if (changedSlide && step === 0) {
    now.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const top = cur.getBoundingClientRect().top - now.getBoundingClientRect().top + now.scrollTop - 14;
  now.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

function setPad(on: boolean) {
  pad.hidden = !on;
  frame.src = on ? '/?preview&lite' : 'about:blank';
  $('[data-do="mini"]').textContent = on ? 'Ocultar vista' : 'Mostrar vista';
  localStorage.setItem('turnolab-pad', on ? '1' : '0');
}
function setMore(open: boolean) {
  drawer.hidden = !open;
  root.style.setProperty('--barh', `${$('.bar').getBoundingClientRect().bottom}px`);
  $('.more').setAttribute('aria-expanded', String(open));
  $('.more').textContent = open ? 'Menos' : 'Más';
}

/* Puntero láser: el dedo sobre la vista previa se ve en el proyector. */
{
  const touch = $('.touch');
  let down = false;
  let queued: { x: number; y: number } | null = null;
  let raf = 0;
  const flush = () => {
    raf = 0;
    if (queued) sync.pointer(queued);
  };
  const at = (e: PointerEvent) => {
    const r = touch.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    queued = { x: Math.round(x * 1e4) / 1e4, y: Math.round(y * 1e4) / 1e4 };
    if (!raf) raf = requestAnimationFrame(flush);
  };
  touch.addEventListener('pointerdown', (e) => {
    down = true;
    touch.setPointerCapture(e.pointerId);
    touch.classList.add('on');
    at(e);
  });
  touch.addEventListener('pointermove', (e) => down && at(e));
  const up = () => {
    if (!down) return;
    down = false;
    queued = null;
    touch.classList.remove('on');
    sync.pointer(null);
  };
  touch.addEventListener('pointerup', up);
  touch.addEventListener('pointercancel', up);
}

/* Buscador de preguntas: el banco del grupo más los slides; cada resultado proyecta su apoyo con un toque. */
{
  const input = $<HTMLInputElement>('.qsearch');
  const out = $('.qres');
  const norm = (x: string) => x.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const idx = new Map(SLIDES.map((sl, i) => [sl.id, i]));
  const tag = (i: number) => `${numero(i)} · ${SLIDES[i].label.replace(/^Anexo · /, '')}`;
  const goBtn = (i: number, tags = false) =>
    `<button type="button" data-go="${i}" class="${SLIDES[i].anexo ? 'ax' : ''}">${tag(i)}${tags && SLIDES[i].tags ? `<small>${SLIDES[i].tags!.slice(0, 6).join(' · ')}</small>` : ''}</button>`;
  const items = BANCO.map((x) => {
    const annex = SLIDES.map((sl, i) => (sl.qa?.includes(x.id) ? i : -1)).filter((i) => i >= 0);
    const main = x.slides.map((id) => idx.get(id) ?? -1).filter((i) => i >= 0);
    const targets = [...new Set([...annex, ...main])];
    const hay = norm([x.id, x.cat, x.who, x.q, x.a, x.re, ...targets.map((i) => `${SLIDES[i].label} ${(SLIDES[i].tags ?? []).join(' ')}`)].join(' '));
    return { x, targets, hay };
  });
  const slideHits = SLIDES.map((sl, i) => ({ i, hay: norm(`${numero(i)} ${sl.label} ${sl.act} ${(sl.qa ?? []).join(' ')} ${(sl.tags ?? []).join(' ')}`) }));
  const annexes = SLIDES.map((sl, i) => (sl.anexo ? i : -1)).filter((i) => i >= 0);
  const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const draw = () => {
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    if (!terms.length) {
      out.innerHTML = `<p class="qlabel">Anexos</p><div class="qgo">${annexes.map((i) => goBtn(i, true)).join('')}</div>`;
      return;
    }
    /* Gana quien coincide con más palabras: tolera preguntas dichas a medias. */
    const score = (hay: string) => terms.filter((t) => hay.includes(t)).length;
    const best = Math.max(0, ...items.map((it) => score(it.hay)), ...slideHits.map((h) => score(h.hay)));
    const qs = best ? items.filter((it) => score(it.hay) === best).slice(0, 12) : [];
    const ss = best ? slideHits.filter((h) => score(h.hay) === best).sort((a, b) => Number(!!SLIDES[b.i].anexo) - Number(!!SLIDES[a.i].anexo)).slice(0, 6) : [];
    out.innerHTML =
      (ss.length ? `<p class="qlabel">Slides y anexos</p><div class="qgo">${ss.map((h) => goBtn(h.i, true)).join('')}</div>` : '') +
      (qs.length ? `<p class="qlabel">Preguntas</p>` : '') +
      qs
        .map(
          ({ x, targets }) => `<div class="qhit${qs.length === 1 ? ' open' : ''}">
            <button type="button" class="qq"><small>${x.id} · ${x.cat} · responde ${x.who}${x.prof ? ' · <em>profesor</em>' : ''}</small>${esc(x.q)}</button>
            <div class="qa"><p>${esc(x.a)}</p>${x.re ? `<p class="re"><b>Si repreguntan:</b> ${esc(x.re)}</p>` : ''}</div>
            <div class="qgo">${targets.map((i) => goBtn(i)).join('')}</div>
          </div>`,
        )
        .join('') +
      (!qs.length && !ss.length ? '<p class="qlabel">Sin resultados</p>' : '');
  };
  input.addEventListener('input', draw);
  draw();
}

render();
setInterval(tick, 500);
setPad(localStorage.getItem('turnolab-pad') !== '0');
setMore(false);
addEventListener('resize', () => followNote(false, sync.get().step));

/* Que el celular no se apague mientras se presenta. */
const wake = () => (navigator as Navigator & { wakeLock?: { request(t: string): Promise<unknown> } }).wakeLock?.request('screen').catch(() => {});
wake();
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && wake());
