import type { Slide } from '../deck';
import { BAR_BASE, barH, BARS, PIPE_X, PIPE_Y } from '../formations';
import { chip, count, decision, kick, pin, tag, title } from '../ui';

const RECON = 'La ficha entregada de este hito no está en el vault. El slide está reconstruido con las ideas de arranque y con lo que citan H08, H10 y H11: confirmalo contra la entrega.';

const dot = (d: number, row: number, cls = '') =>
  `<circle class="${cls}" cx="${60 + d * 42}" cy="${150 - row * 34}" r="13" />`;

export const part2: Slide[] = [
  /* ─────────────────────────── 10 · H04 madureces ─────────────────────────── */
  {
    id: 'h04-nucleo',
    act: 'Costo y continuidad',
    hito: 'H04',
    label: 'Un núcleo, dos madureces: pool con RLS',
    dur: 55,
    steps: ['El núcleo común', 'Pool con RLS por org_id', 'Prueba de acceso cruzado'],
    notes: [
      'Dónde corre. El mismo producto les sirve hoy y les sirve si mañana maduran, sin pagar una versión a medida.',
      'Hoy ustedes son el perfil A: sin API, CSV validado y acceso con un enlace al correo. El perfil B es hipotético: una institución con API e identidad federada.',
      'El código es el mismo. Solo cambian por configuración el conector, la identidad y los plazos.',
      'Sus datos van aislados: la plataforma es compartida, pero cada fila lleva su institución y la base filtra por eso.',
      'Si sistemas pregunta quién puede cambiar de institución: nadie desde el navegador. Sale de la identidad verificada, y el alta la hacemos nosotros con doble aprobación.',
    ],
    html: `
      ${kick('H04', 'Dónde corre')}
      ${title('Crece con ustedes.<br>Sin versión a medida.')}
      <table class="vs" data-s="0">
        <thead><tr><th></th><th>Hoy · FU35-0123</th><th>Cuando maduren ${tag('HIPÓTESIS')}</th></tr></thead>
        <tbody>
          <tr><td>Turnos</td><td>La planilla del técnico, validada</td><td>Conexión directa; la planilla queda de respaldo</td></tr>
          <tr><td>Acceso</td><td>Un enlace a su correo institucional</td><td>El login único de la universidad</td></tr>
          <tr><td>Conectividad</td><td>Variable</td><td>Estable</td></tr>
          <tr><td>A la vez</td><td>40 personas</td><td>240 personas</td></tr>
        </tbody>
      </table>
      <p class="note core" data-s="1"><b>Mismo producto.</b> Si maduran, se cambia la configuración, no se reprograma. No pagan una versión a medida.</p>
      <p class="note core" data-s="2"><b>Sus datos, aislados.</b> La plataforma es compartida, pero cada dato lleva su institución y la base filtra por eso (Row-Level Security).</p>
      <p class="note core" data-s="3"><b>En cada versión,</b> una prueba de acceso cruzado: sus estudiantes nunca ven datos de otra institución.</p>
      <div class="pinlabel layer" data-s="1" ${pin([7.9, 2.75, 0])}>Portal web</div>
      <div class="pinlabel layer" data-s="1" ${pin([7.9, 0.65, 0])}>Pedidos y planilla</div>
      <div class="pinlabel layer" data-s="1" ${pin([7.9, -1.45, 0])}>Base de datos<span data-s="2"><br>aislada por institución</span></div>`,
    scene: (k) => ({ f: 'layers', k, cam: [1.2, 4.6, 14.6], look: [2.3, 0.1, 0] }),
  },

  /* ─────────────────────────── 11 · H04 costos ─────────────────────────── */
  {
    id: 'h04-costo',
    act: 'Costo y continuidad',
    hito: 'H04',
    label: 'G contra M: 750, 1.080, 840 y 1.150',
    dur: 55,
    steps: ['Los cuatro costos', 'El presupuesto: USD 950', 'Lo que la factura no muestra', 'D-004'],
    notes: [
      'Cuánto cuesta. Comparamos dos formas de operarlo para la misma demanda, con las cifras didácticas de la guía. G es un servicio gestionado en la nube. M son servidores propios.',
      'La cuenta es simple: los usuarios concurrentes definen cuántas copias del servicio hacen falta. Hoy, una. Con el perfil B, dos.',
      'G cuesta 750 y 840. M cuesta 1.080 y 1.150. Con un presupuesto de 950, G entra con margen y M se pasa por 200.',
      'Lo que le importa a administración: en M el 65 % del costo es gente operando servidores. Treinta horas por mes que hoy nadie de su equipo tiene.',
      'Y lo que la factura no muestra: las horas del técnico por la doble carga. Siendo honestos, 750 dólares por mes solo se sostienen si compartimos la plataforma con otra institución.',
      'Si preguntan qué costo dejamos afuera: correo transaccional, capacitación y la doble carga del técnico.',
      'Lo revisamos si la demanda pasa de 400 concurrentes, si la operación pasa de 20 horas por mes o si no aparece otra institución.',
    ],
    html: `
      <div class="narrow wide">
        ${kick('H04', 'Cuánto cuesta')}
        ${title('La misma demanda.<br>Dos facturas.')}
        <p class="formula" data-s="0">Hoy: 40 personas a la vez → 1 servidor<br>Si crecen: 240 a la vez → 2 servidores<br>Costo = servicio + servidores + horas de gente</p>
        <p class="keys" data-s="0"><span class="k-g">G · Nube</span><span class="k-m">M · Propios</span>${tag('DATO DIDÁCTICO')}</p>
        <p class="note" data-s="2"><b>La nube gestionada entra</b> con USD 110 de margen. <b class="t-red">Servidores propios se pasan por 200.</b><br>Y ahí el 65 % del costo es gente operando.</p>
        <p class="note" data-s="3" data-at="4:gone"><b>Lo que la factura no muestra:</b> las horas de su técnico. Y siendo nuestro primer cliente, USD 750 por mes se sostienen cuando se sume una segunda institución.</p>
      </div>
      ${BARS.map((b, i) => `
        <div class="pinlabel val" data-s="1" ${pin([b.x, BAR_BASE + barH(b.v) + 0.5, 0])}>${count(b.v, { pre: 'USD ' })}</div>
        <div class="pinlabel base ${i % 2 ? 'k-m' : 'k-g'}" data-s="0" ${pin([b.x, BAR_BASE - 0.4, 0])}>${i % 2 ? 'M' : 'G'}</div>`).join('')}
      <div class="pinlabel group" data-s="0" ${pin([3.15, BAR_BASE - 0.85, 0])}>Hoy · 1 servidor</div>
      <div class="pinlabel group" data-s="0" ${pin([6.55, BAR_BASE - 0.85, 0])}>Si crecen · 2 servidores</div>
      <div class="pinlabel budget" data-s="2" ${pin([6.55, BAR_BASE + barH(950), 0])}><span>Presupuesto · USD 950</span></div>
      ${decision(4, 'D-004', 'Nube gestionada, plataforma compartida con sus datos aislados, y conexión según su madurez.', 'Servidores propios (30 h por mes, fuera de presupuesto) e instalación en el campus.', 'la demanda pasa de 400 concurrentes o no aparece otra institución.')}`,
    scene: (k) => ({ f: 'bars', k: Math.min(k, 2), cam: [0.9, 0.4, 15], look: [2.1, -0.3, 0] }),
  },

  /* ─────────────────────────── 12 · H05 capacidad ─────────────────────────── */
  {
    id: 'h05-nodo',
    act: 'Costo y continuidad',
    hito: 'H05',
    label: 'Se cae un nodo: modo esencial',
    dur: 55,
    steps: ['Se pierde un nodo', 'Modo esencial', '¿Y un tercer nodo?'],
    warn: 'H05 la entregó un compañero y esa versión no está en el vault. Estos números son del borrador propio (los de la consigna): confirmalos contra la entrega.',
    notes: [
      'Qué pasa en el peor momento: un pico académico, y se cae uno de los dos servidores. Tenemos 150 dólares extra por mes para cubrirlo.',
      'En normal sobra capacidad. Si se cae uno, faltan 7 CPU y 22 GiB.',
      'La respuesta es pasar a modo esencial: entra en un solo servidor. Muy justo, así que lo que se apaga está decidido de antemano.',
      'Qué sigue funcionando para sus estudiantes: pedir, consultar el estado y que el técnico confirme o rechace. Qué se suspende: reportes, exportaciones, la carga del CSV (queda en cola) y los recordatorios.',
      'Un tercer servidor cuesta 190, más que el presupuesto, y no cubre lo que de verdad se cae junto: la base, el almacenamiento o la red.',
    ],
    html: `
      <div class="narrow wide">
        ${kick('H05', 'Qué pasa en el pico')}
        ${title('Semana de parciales.<br>Se cae un servidor.')}
        <table class="cap">
          <thead data-s="0"><tr><th></th><th>Capacidad</th><th>Demanda</th><th>Margen</th></tr></thead>
          <tbody>
            <tr data-s="0"><td>Normal</td><td>20 CPU · 96 GiB</td><td>17 · 70</td><td class="t-green">+3 · +26</td></tr>
            <tr data-s="1"><td>Sin un servidor</td><td>10 · 48</td><td>17 · 70</td><td class="t-red">−7 · −22</td></tr>
            <tr data-s="2"><td>Modo esencial</td><td>10 · 48</td><td>9 · 32</td><td class="t-green">+1 · +16</td></tr>
          </tbody>
        </table>
        <div class="keep" data-s="2" data-a="list">
          <div><small class="t-green">Sigue</small>Registrar la solicitud · consultar el estado · confirmar o rechazar</div>
          <div><small class="t-red">Se suspende</small>Reportes · exportaciones · importación del CSV (en cola) · recordatorios</div>
        </div>
        <p class="note" data-s="3"><b>¿Un tercer servidor?</b> <s>USD 190</s> supera los 150 de presupuesto, y no cubre lo que se cae junto: la base, el almacenamiento o la red.</p>
      </div>
      <div class="pinlabel node" data-s="0" ${pin([3.6, 2.2, 0])}>Servidor 1 · 10 CPU · 48 GiB</div>
      <div class="pinlabel node" data-s="0" data-at="1:dead" ${pin([6.9, 2.2, 0])}>Servidor 2</div>`,
    scene: (k) => ({ f: 'nodes', k: Math.min(k, 2), cam: [2.2, 0.6, 12.4], look: [3.4, -0.1, 0] }),
  },

  /* ─────────────────────────── 13 · H05 RPO y RTO ─────────────────────────── */
  {
    id: 'h05-rpo',
    act: 'Costo y continuidad',
    hito: 'H05',
    label: 'RPO y RTO: 25 > 10 y 43 > 40',
    dur: 45,
    steps: ['RPO con PITR: 5 minutos', 'RTO rediseñado: 36 minutos', 'D-005'],
    warn: 'H05 la entregó un compañero y esa versión no está en el vault. Los números y el texto de D-005 son del borrador propio: confirmalos contra la entrega.',
    notes: [
      'Las dos preguntas que hace cualquier directorio: cuántos datos pueden perder y cuánto tardamos en volver.',
      'Datos: el objetivo son 10 minutos y como estaba diseñado perdían 25. No cumplía. Con restauración a un punto en el tiempo baja a 5, más un backup diario en otra cuenta.',
      'Tiempo: el objetivo son 40 minutos y la secuencia sumaba 43. Rediseñada da 36, y se lo decimos como es: estimado, no medido.',
      'Si el ensayo da más de 40, lo renegociamos con la Secretaría antes de firmar nada.',
      'La recomendación: modo esencial más recuperación, 65 más 85 dólares, dentro de los 150.',
    ],
    html: `
      ${kick('H05', 'Qué pueden perder')}
      ${title('¿Cuánto pueden perder?<br>¿Cuánto tardamos en volver?')}
      <div class="tl" style="--u: 15px">
        <h3 data-s="0">Datos que pueden perder <small>RPO · objetivo: 10 min</small></h3>
        <div class="track" data-s="0"><i class="goal" style="--at: 10"></i>
          <span class="seg bad" data-a="grow" data-s="0" style="--w: 25">último punto a 25 min</span></div>
        <div class="track" data-s="1"><i class="goal" style="--at: 10"></i>
          <span class="seg ok" data-a="grow" data-s="1" style="--w: 5"></span><em>≤ 5 min con restauración a un punto en el tiempo, más un backup diario en otra cuenta ${tag('S-15')}</em></div>
        <h3 data-s="0">Tiempo para volver <small>RTO · objetivo: 40 min</small></h3>
        <div class="track" data-s="0"><i class="goal" style="--at: 40"></i>
          <span class="seg bad" data-a="grow" data-s="0" style="--w: 6">6 det.</span><span class="seg bad" data-a="grow" data-s="0" style="--w: 22">22 restaurar</span><span class="seg bad" data-a="grow" data-s="0" style="--w: 15">15 validar</span><em class="t-red">= 43 min</em></div>
        <div class="track" data-s="2"><i class="goal" style="--at: 40"></i>
          <span class="seg ok" data-a="grow" data-s="2" style="--w: 3">3</span><span class="seg ok" data-a="grow" data-s="2" style="--w: 18">18 restaurar</span><span class="seg ok" data-a="grow" data-s="2" style="--w: 15">15 validar</span><em class="t-green">= 36 min, estimado y no medido</em></div>
      </div>
      ${decision(3, 'D-005', 'Modo esencial en el pico (USD 65) y recuperación a un punto en el tiempo, con copia en otra cuenta (hasta USD 85).', 'Un tercer servidor, y usar la copia en vivo como respaldo.', 'la Secretaría necesita reportes durante el pico o el proveedor no demuestra la recuperación.')}`,
    scene: (k) => ({ f: 'wave', cam: [0.3, 1.1, 13.6], look: [1.2, 0, 0], cr: { p: [7.6, 2.0, 0], s: 1.05, c: (['red', 'amber', 'green', 'green'] as const)[k] } }),
  },

  /* ─────────────────────────── 14 · H06 KPI ─────────────────────────── */
  {
    id: 'h06-kpi',
    act: 'Cómo se mide',
    hito: 'H06',
    label: 'Tres KPI, dos denominadores, alerta bloqueada',
    dur: 55,
    steps: ['El otro denominador', 'Tres KPI con contrato', 'La fuente llega tarde', 'D-006'],
    warn: RECON,
    notes: [
      'El número que va a mirar el directorio. Y el problema no es técnico, es de significado: dos áreas suyas miden lo mismo de forma distinta.',
      'La Secretaría divide por los turnos interrumpidos con pedido. La jefatura, por los turnos asignados. Dos porcentajes distintos y los dos «correctos».',
      'Y ninguno cuenta al estudiante que abandonó sin pedir. Se lo decimos antes de que lo descubran.',
      'Les proponemos tres indicadores con contrato: qué cuenta, de dónde sale, cada cuánto y quién responde. El principal es la tasa de interrupciones repuestas.',
      'Y una regla de higiene: si el CSV del técnico no llegó, no hay alerta. Mostramos de cuándo es el dato y no decidimos sobre datos viejos.',
    ],
    html: `
      ${kick('H06', 'Un solo número para el directorio')}
      ${title('Un número para el directorio.<br>Hoy tienen dos.')}
      <div class="fracs">
        <div class="frac" data-s="0" data-at="1:mute"><b>turnos repuestos</b><i></i><span>turnos interrumpidos <em>con solicitud</em></span><small>Secretaría Académica</small></div>
        <div class="frac" data-s="1"><b>turnos repuestos</b><i></i><span>turnos <em>asignados</em></span><small>Jefatura de laboratorios</small></div>
        <p class="note" data-s="1">Dos porcentajes, los dos «correctos».<br>Y ninguno cuenta a quien abandonó sin pedir.</p>
      </div>
      <div class="kpis" data-s="2" data-a="list">
        <div><small>K1 · mensual · jefatura</small><b>Interrupciones repuestas</b></div>
        <div><small>diario · técnico</small><b>Planillas cargadas a tiempo</b></div>
        <div><small>semanal · técnico</small><b>Pedidos trabados en revisión</b></div>
      </div>
      <p class="note late" data-s="3" data-at="4:gone"><b>No llegó la planilla del técnico.</b> No hay alerta y se muestra de cuándo es el dato: <q>turnos según planilla al 09/12 18:00</q>.</p>
      ${decision(4, 'D-006', 'Una sola definición del indicador, escrita y versionada. Sin dato fresco, no hay alerta.', 'Publicar un porcentaje con la fuente atrasada.', 'la Secretaría no acepta la definición única (S-20).')}`,
    scene: (k) => ({ f: 'rings', k: [0, 1, 3, 2, 3][k], cam: [-1.2, 0.9, 14.4], look: [0.3, 0.5, 0], pr: { p: [5.6, 0, 0], s: 1.15 } }),
  },

  /* ─────────────────────────── 15 · H07 flujo ─────────────────────────── */
  {
    id: 'h07-flujo',
    act: 'Cómo se mide',
    hito: 'H07',
    label: 'El CSV diario con manifiesto',
    dur: 55,
    steps: ['No es Big Data', 'La falla: cuarentena', 'El costo es humano', 'D-007'],
    warn: RECON,
    notes: [
      'El costo de tener el dato a tiempo. Sin API, lo natural es un CSV diario.',
      'El técnico exporta su planilla con una fila final de control. Entra, se valida entera o no se aplica, y recién ahí cuenta.',
      'Lo dimensionamos alto a propósito: tres laboratorios, dos mil filas, cuarenta y cinco pedidos por día en el pico. No es Big Data, y no les vamos a cobrar como si lo fuera.',
      'Si llega un CSV duplicado o cortado, no coincide el control y queda en cuarentena. Reprocesarlo no rompe nada.',
      'El costo real es de personas: unos 110 minutos por mes por laboratorio. Y si eso no les cierra, existe TurnoLab Esencial, formulario y planilla con fórmulas, sin plataforma.',
      'Como el CSV es diario no les prometemos minutos. El pedido del estudiante sí es inmediato, porque entra por el portal.',
    ],
    html: `
      ${kick('H07', 'El costo de tener el dato a tiempo')}
      ${title('¿Cuánto cuesta que el dato<br>llegue a tiempo?')}
      ${['Planilla', 'Exportación<br>con control', 'Recepción', 'Validación<br>todo o nada', 'Listo para usar'].map((n, i) =>
        `<div class="pinlabel station" data-s="0" ${pin([PIPE_X[i], PIPE_Y - 0.75, 0])}>${n}</div>`).join('')}
      <div class="pinlabel station bad" data-s="2" ${pin([PIPE_X[3] + 1.1, -1.25, 0])}>Cuarentena</div>
      <div class="flow-notes">
        <div class="sizing" data-s="1" data-a="list">
          <div>${count(3)}<small>laboratorios</small></div>
          <div>${count(2000)}<small>filas por planilla</small></div>
          <div>${count(45)}<small>solicitudes por día en pico</small></div>
          <p><b>No es Big Data,</b> y no se lo cobramos como si lo fuera. ${tag('SUPUESTO S-23')}</p>
        </div>
        <p class="note" data-s="2"><b>Planilla duplicada o cortada:</b> el control no cierra y queda en cuarentena. Volver a cargarla no rompe nada.</p>
        <p class="note" data-s="3" data-at="4:gone"><b>El costo es humano:</b> unos 110 min por mes por laboratorio. Si no les cierra: TurnoLab Esencial, formulario y planilla con fórmulas, sin plataforma.</p>
      </div>
      ${decision(4, 'D-007', 'Una carga diaria con control. Su técnico sigue asignando en un solo lugar: la planilla.', 'Frescura de minutos y arquitectura distribuida: su volumen no lo pide.', 'ustedes necesitan actualización inmediata.')}`,
    scene: (k) => ({ f: 'pipe', k, cam: [3.4, 0.45, 13], look: [3.6, 0.45, 0] }),
  },

  /* ─────────────────────────── 16 · H08 rango ─────────────────────────── */
  {
    id: 'h08-rango',
    act: 'Cómo se mide',
    hito: 'H08',
    label: 'Cobertura desigual: K1 es un rango',
    dur: 65,
    steps: ['Cobertura: 60 % contra 90 %', 'Piso y techo', 'Se publica 52,5 a 75 %, preliminar'],
    notes: [
      'Una pregunta que nos imaginamos de la Secretaría: ¿podemos cerrar la atención por correo y mostrador? Y la otra: ¿qué número le mostramos al directorio?',
      'El ejemplo, con datos ficticios: 120 turnos interrumpidos en un mes. 50 llegaron por correo o mostrador y 70 por el portal.',
      'La cobertura es desigual: por la vía asistida solo el 60 % deja el pedido registrado, por el portal el 90 %.',
      'Por eso no les vamos a dar un número: les damos un rango. De los que no registraron no sabemos el final. El piso supone que ninguno se repuso, el techo que todos.',
      'Total: entre 52,5 y 75 %. Se publica como rango, marcado PRELIMINAR y sin alerta, porque una vía tiene cobertura menor al 80 %.',
      'Y cuidamos el detalle: 97 envíos no son 93 turnos. Cuatro eran reenvíos, y contarlos les inflaba el número.',
    ],
    html: `
      <div class="narrow wide">
        ${kick('H08', 'Qué número les vamos a mostrar')}
        ${title('No les vamos a dar un número.<br>Les damos un rango.')}
        <p class="lead sm" data-s="0">Un mes con 120 turnos interrumpidos, según por dónde pidió el estudiante. ${tag('FICTICIO')}</p>
        <div class="cover2" data-s="1" data-a="list">
          <div><small>Correo y mostrador · con pedido</small>${count(60, { suf: ' %' })}</div>
          <div><small>Portal · con pedido</small>${count(90, { suf: ' %' })}</div>
        </div>
        <div class="ranges" data-s="2" data-a="list">
          <div><small>Correo y mostrador</small><span class="rtrack"><i style="--a: 36; --b: 76"></i></span><b>36 – 76 %</b></div>
          <div><small>Portal</small><span class="rtrack"><i style="--a: 64.3; --b: 74.3"></i></span><b>64,3 – 74,3 %</b></div>
          <div class="tot"><small>Total</small><span class="rtrack"><i style="--a: 52.5; --b: 75"></i></span><b>52,5 – 75 %</b></div>
        </div>
        <p class="note" data-s="3">Se muestra el rango, ${chip('PRELIMINAR')} y sin alerta: una vía registra menos del 80 %.<br>Y 97 envíos no son 93 turnos: cuatro eran reenvíos.</p>
      </div>
      <div class="pinlabel side" data-s="0" ${pin([7.55, 1.8, 0])}><b>50</b>correo y mostrador</div>
      <div class="pinlabel side" data-s="0" ${pin([7.55, -1.55, 0])}><b>70</b>portal</div>
      <div class="pinlabel legend" data-s="2" ${pin([5.0, -3.55, 0])}><span class="t-green">repuesto verificado</span><span class="t-amber">pidió, sin reponer</span><span class="t-violet">desenlace desconocido</span></div>`,
    scene: (k) => ({ f: 'matrix', k: Math.min(k, 2), cam: [1.5, 0.1, 13.6], look: [2.6, -0.2, 0] }),
  },

  /* ─────────────────────────── 17 · H08 atípico ─────────────────────────── */
  {
    id: 'h08-atipico',
    act: 'Cómo se mide',
    hito: 'H08',
    label: 'El 20 que pasa la cerca y el segundo corte',
    dur: 45,
    steps: ['Mediana, media y cerca', 'El segundo corte', 'El esfuerzo y la minería', 'D-008'],
    notes: [
      'Cuánto tarda en reponerse una práctica. Ocho casos: 2, 3, 3, 4, 5, 5, 6 y 20 días.',
      'El promedio dice 6, pero la mitad se resuelve en 4,5. Un solo caso arrastra el promedio, y ese caso de 20 días es el que el técnico investiga.',
      'La señal que más le importa a lo académico: de 9 intentos, uno se volvió a cortar. Esa reposición va a revisión y la jefatura cambia la condición: otra franja, la conexión del campus o una instancia presencial.',
      'Un caso no prueba una causa. No les vamos a vender minería de datos con ocho casos; la evaluamos cuando haya 30 segundos cortes.',
      'Si preguntan si diez casos por mes alcanzan: es un tope de esfuerzo de 100 minutos por mes del técnico. Si no alcanza, se sube.',
    ],
    html: `
      ${kick('H08', 'Lo que el promedio esconde')}
      ${title('Un 20 entre los 4.')}
      <svg class="dotplot" viewBox="0 0 1060 250" data-s="0">
        <line class="axis" x1="40" y1="194" x2="1020" y2="194" />
        ${[0, 5, 10, 15, 20].map((d) => `<line class="tick" x1="${60 + d * 42}" y1="194" x2="${60 + d * 42}" y2="204" /><text x="${60 + d * 42}" y="232">${d}</text>`).join('')}
        ${dot(2, 0)}${dot(3, 0)}${dot(3, 1)}${dot(4, 0)}${dot(5, 0)}${dot(5, 1)}${dot(6, 0)}
        <circle cx="${60 + 20 * 42}" cy="150" r="13" data-at="1:out" />
        <g data-s="1">
          <line class="mark med" x1="${60 + 4.5 * 42}" y1="42" x2="${60 + 4.5 * 42}" y2="194" /><text class="lbl" x="${60 + 4.5 * 42 - 12}" y="34" text-anchor="end">mediana 4,5</text>
          <line class="mark" x1="${60 + 6 * 42}" y1="78" x2="${60 + 6 * 42}" y2="194" /><text class="lbl" x="${60 + 6 * 42 + 12}" y="72">media 6</text>
          <line class="mark fence" x1="${60 + 9.25 * 42}" y1="22" x2="${60 + 9.25 * 42}" y2="194" /><text class="lbl fence" x="${60 + 9.25 * 42 + 14}" y="34">cerca 9,25 = Q3 + 1,5 × IQR</text>
          <text class="lbl out" x="${60 + 20 * 42}" y="112" text-anchor="middle">se investiga (20 d)</text>
        </g>
      </svg>
      <p class="plot-cap" data-s="0">Días hasta la práctica repuesta · 8 casos ${tag('FICTICIO')}</p>
      <div class="twocol">
        <p class="note" data-s="2"><b>1 de 9 intentos se volvió a interrumpir.</b> Pasa a ${chip('EN_REVISIÓN')} y la jefatura cambia la condición: otra franja, conexión del campus o instancia presencial.</p>
        <p class="note" data-s="3"><b>Un caso no prueba una causa.</b> El técnico revisa hasta 10 turnos sin respuesta: 100 min por mes. Minería de datos, recién con 30 segundos cortes.</p>
      </div>
      ${decision(4, 'D-008', 'Mantener la atención por correo y mostrador, mostrar el indicador como rango y derivar el segundo corte a la jefatura.', 'Cerrar la atención por correo y mostrador, un data warehouse y la minería de asociación.', 'ambas vías superan el 90 % de cobertura en dos cortes.')}`,
    scene: (k) => ({ f: 'wave', cam: [-0.4, 1.3, 13.2], look: [0.8, 0, 0], cr: { p: [7.3, 1.9, 0], s: 0.9, c: k >= 2 ? 'violet' : 'cyan', dark: k >= 2 } }),
  },
];
