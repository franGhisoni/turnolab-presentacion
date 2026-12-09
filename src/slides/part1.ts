import type { Slide } from '../deck';
import { anchorPos, GRAPH, TYPES, typeCenter } from '../formations';
import { chip, decision, kick, pin, tag, title } from '../ui';

const a = anchorPos();
const NODE_NAMES = [
  'Estudiante', 'Red de acceso', 'Portal web', 'Control de acceso', 'Servicio de solicitudes',
  'Registro: turnos, estados e historial', 'Técnico', 'Correo institucional', 'Planilla del técnico',
];

export const part1: Slide[] = [
  /* ─────────────────────────── 1 · Portada ─────────────────────────── */
  {
    id: 'portada',
    act: 'Apertura',
    label: 'TurnoLab: la propuesta',
    dur: 30,
    steps: ['Once decisiones para ustedes'],
    notes: [
      'Buenos días. Somos TurnoLab: Fernandez, Ferreyra y Ghisoni. Estuvimos en su universidad mirando cómo se gestionan los turnos de laboratorio remoto, y venimos a proponerles algo concreto.',
      'En una frase: un registro liviano para que cada turno de laboratorio remoto tenga un único estado verdadero, que el estudiante, el técnico y la Secretaría vean igual.',
      'Les vamos a mostrar once decisiones. Cada una dice qué les recomendamos, qué no les vamos a vender y qué evidencia nos haría cambiar de opinión.',
    ],
    html: `
      <div class="cover">
        <div class="kicker" data-s="0"><b>Propuesta</b><span>Para el Rectorado y la Secretaría Académica de FU35-0123</span></div>
        <h1 class="title mega" data-s="0" data-a="words">Turno<em>Lab</em></h1>
        <p class="lead" data-s="0">Un solo estado para cada turno<br>de laboratorio remoto.</p>
        <p class="cover-sub" data-s="1" data-a="words">Once decisiones. Cada una, con lo que no les vamos a vender.</p>
      </div>`,
    /* Portada: vidrio sobre haces de luz. El cristal del turno aparece recién en el clic. */
    scene: (k) => ({
      f: k ? 'ring' : 'haze', cam: [0, 0.2, 14], look: [1.4, 0, 0],
      glass: { beams: 1, c: [0.11, 0.23, 1.0], orb: { p: [5.3, 0.2, 0], s: k ? 1.55 : 2.15 } },
      cr: k ? { p: [7.6, 2.4, 1.2], s: 0.7, c: 'amber' } : undefined,
    }),
  },

  /* ─────────────────────────── 2 · 700 organizaciones ─────────────────────────── */
  {
    id: 'mundo',
    act: 'Apertura',
    label: '2035: el contexto, y por qué ustedes',
    dur: 35,
    steps: ['Se agrupan por tipo', 'No es un mercado', 'Elegimos la suya: FU35-0123'],
    notes: [
      'El contexto, 2035: 700 organizaciones educativas y ninguna es dueña de todo. No hay un LMS global ni una base central que resuelva esto desde afuera.',
      'Son siete tipos: universidades, institutos, empleadores, proveedores EdTech, organismos públicos, centros de I+D y organizaciones comunitarias.',
      'Y lo decimos de entrada para no venderles humo: son escenarios sintéticos de la cátedra. No son 700 clientes ni un tamaño de mercado.',
      'De esas 700 elegimos trabajar con una sola: la suya, FU35-0123.',
    ],
    html: `
      <div class="kicker" data-s="0"><b>2035</b><span>El contexto</span></div>
      ${title('700 organizaciones.<br>Ninguna es dueña de todo.')}
      <p class="lead w-m" data-s="0">Sin LMS global ni base central. En su universidad pasa lo mismo: cada turno vive en un correo y en una planilla.</p>
      ${TYPES.map((t, i) => {
        const c = typeCenter(i);
        return `<div class="pinlabel" data-s="1" data-at="3:gone" ${pin([c[0], c[1] + 0.12 * Math.sqrt(t.n) + 0.25, c[2]])}><b>${t.n}</b>${t.name}</div>`;
      }).join('')}
      <p class="callout" data-s="2" data-at="3:soft">${tag('ADVERTENCIA')}No les mostramos un mercado.<br>Son 700 escenarios sintéticos.</p>
      <div class="pinlabel hot" data-s="3" ${pin([a[0], a[1] + 0.45, a[2]])}>FU35-0123</div>
      <p class="pick" data-s="3" data-a="words">Elegimos la suya.</p>`,
    scene: (k) =>
      k < 3
        ? { f: 'cloud', k, cam: [0.6, 0.2, 14.5], look: [1.6, 0, 0] }
        : { f: 'cloud', k, cam: [a[0] - 3.4, a[1] - 0.2, 8.6], look: [a[0] - 1.6, a[1] - 0.3, 0] },
  },

  /* ─────────────────────────── 3 · El ancla ─────────────────────────── */
  {
    id: 'ancla',
    act: 'Apertura',
    label: 'Lo que sabemos de ustedes y lo que vamos a validar',
    dur: 40,
    steps: ['Las dos restricciones', 'Lo que vamos a validar con ustedes'],
    notes: [
      'Esto es lo que sabemos de ustedes por el dato: universidad mediana, necesidad de laboratorios remotos, correo y planilla, madurez baja y criticidad alta.',
      'Dos restricciones mandan en toda la propuesta: la banda ancha de sus estudiantes es variable y el presupuesto es ajustado. Nada de lo que vamos a mostrar las ignora.',
      'El resto lo suponemos y lo marcamos como supuesto, porque lo queremos validar con ustedes: que ya ofrecen prácticas remotas y que un técnico asigna los turnos en una planilla.',
      'Somos honestos con una rareza: una universidad de criticidad alta que gestiona con correo y planilla no es lo común. Por eso diseñamos para eso y no para lo ideal.',
    ],
    html: `
      <div class="kicker" data-s="0"><b>FU35-0123</b><span>Su universidad</span></div>
      ${title('Lo que sabemos de ustedes.<br>Lo que vamos a validar.')}
      <div class="facts" data-s="0" data-a="list">
        <div><small>org_tipo</small><b>Universidad · mediana</b><i>Costa Ficticia</i></div>
        <div><small>necesidad_educativa</small><b>laboratorios_remotos</b></div>
        <div data-at="1:hot"><small>conectividad</small><b>banda_ancha_variable</b></div>
        <div data-at="1:hot"><small>restriccion_presupuesto</small><b>alta</b></div>
        <div><small>sistema_existente</small><b>correo_hoja_calculo</b></div>
        <div><small>madurez · criticidad</small><b>baja · alta</b></div>
      </div>
      <p class="facts-tag" data-s="0">${tag('DATO CSV')} seis atributos sintéticos. Nada más.</p>
      <p class="note hot-note" data-s="1">Dos restricciones que respetamos en toda la propuesta.</p>
      <div class="assume" data-s="2" data-a="list">
        <div>${tag('SUPUESTO S-01')}Ya ofrece prácticas en laboratorios remotos.</div>
        <div>${tag('SUPUESTO S-02')}Un técnico recibe pedidos por correo y asigna turnos en una planilla.</div>
        <div>${tag('SUPUESTO S-03')}Cada cambio de un turno queda en un hilo de correo distinto.</div>
      </div>`,
    scene: (k) => ({ f: 'anchor', cam: [1.2 + k * 0.3, 0.1, 13.2], look: [2.2, 0, 0] }),
  },

  /* ─────────────────────────── 4 · Se corta la práctica ─────────────────────────── */
  {
    id: 'corte',
    act: 'Apertura',
    label: 'La escena: se corta la práctica',
    dur: 40,
    steps: ['Se corta la conexión', 'Tres preguntas', 'Hoy vive en un correo'],
    notes: [
      'Una escena que en su universidad pasa más de lo que se ve. Martes a las diez, un estudiante hace su práctica de osciloscopio a distancia.',
      'Se le corta la conexión. No es mala suerte: es la banda ancha variable de sus estudiantes.',
      'Y aparecen tres preguntas simples que hoy nadie puede contestar rápido: ¿quedó registrado?, ¿se repone?, ¿cuándo?',
      'Hoy la respuesta vive en un hilo de correo y en una planilla que el técnico edita a mano. Ese es el problema que les venimos a resolver.',
    ],
    html: `
      <div class="kicker" data-s="0"><b>La escena</b><span>Martes, 10:00 · Laboratorio 1 · OSC-2</span></div>
      ${title('Una práctica remota.<br><span data-s="1" data-a="words" class="t-red">Se corta.</span>')}
      <div class="pinlabel state" data-s="1" ${pin([2.9, 2.0, 0])}>${chip('INTERRUMPIDO')}</div>
      <ul class="asks" data-s="2" data-a="list">
        <li>¿Quedó registrado?</li>
        <li>¿Se repone?</li>
        <li>¿Cuándo?</li>
      </ul>
      <p class="note bottom" data-s="3">${tag('SUPUESTO')}Hoy, en su universidad, la respuesta vive en un hilo de correo y en una planilla que se edita a mano.</p>`,
    scene: (k) => ({
      f: 'floor',
      cam: k ? [1.6, 0.5, 12] : [0, 0.6, 13.5],
      look: k ? [1.8, 0, 0] : [0.6, 0, 0],
      trace: { draw: 1, cut: k ? 0.63 : 1.5, y: 0.3 },
      cr: { p: [6.3, -1.3, 0.5], s: 1.25, c: k ? 'red' : 'cyan', dark: k >= 1 },
    }),
  },

  /* ─────────────────────────── 5 · H01 problema ─────────────────────────── */
  {
    id: 'h01-problema',
    act: 'La propuesta',
    hito: 'H01',
    label: 'Dos problemas, atacamos el comprobable',
    dur: 55,
    steps: ['B se posterga', 'La hipótesis', 'El alcance y lo que no hace'],
    notes: [
      'Cuando miramos su operación vimos dos problemas. A: nadie sabe con certeza en qué estado está cada turno. B: la sesión remota se corta.',
      'Les proponemos atacar A, porque es un problema de información: se puede comprobar barato y entra en su presupuesto. B depende de infraestructura de red que hoy no conocemos, y no les vamos a vender algo que no podemos medir.',
      'La hipótesis que queremos probar con ustedes: si una sesión se corta, hoy no queda un registro único que diga si la práctica se hizo ni cuándo se repone.',
      'El alcance es chico a propósito: un registro con un único estado por turno. No controla la sesión, no asigna turnos solo y no exige integrarse en tiempo real con sus sistemas.',
    ],
    html: `
      ${kick('H01', 'El problema')}
      ${title('Vimos dos problemas.<br>Atacamos el que se puede probar.')}
      <div class="ab" data-s="0" data-a="list">
        <article data-at="1:pick">
          <small>Candidato A</small><h3>El estado de los turnos</h3>
          <p>Correo y planilla no dan un estado único: turnos perdidos, duplicados y prácticas sin reponer.</p>
          <footer>Problema de información</footer>
        </article>
        <article data-at="1:drop">
          <small>Candidato B</small><h3>La continuidad de la sesión</h3>
          <p>La práctica se corta por la red del estudiante.</p>
          <footer>Problema de infraestructura<em data-s="1"> · se posterga</em></footer>
        </article>
      </div>
      <blockquote class="hyp" data-s="2">${tag('HIPÓTESIS')}Si una sesión se corta, no queda un registro único que diga si la práctica se hizo ni cuándo se repone.</blockquote>
      <div class="scope" data-s="3" data-a="list">
        <b>Un registro liviano. Un único estado por turno.</b>
        <span>No controla la sesión</span><span>No asigna turnos solo</span><span>No se integra en tiempo real</span>
      </div>`,
    scene: (k) => ({ f: 'fork', k: Math.min(k, 1), cam: [0.4, 0.5, 14], look: [2.2, 0.2, 0], cr: { p: [8.5, k ? 2.3 : -0.2, -1], s: 0.75, c: 'cyan' } }),
  },

  /* ─────────────────────────── 6 · H01 actores y rival ─────────────────────────── */
  {
    id: 'h01-rival',
    act: 'La propuesta',
    hito: 'H01',
    label: 'Quién gana, quién paga y el rival: la planilla',
    dur: 55,
    steps: ['El rival: la planilla mejorada', 'Si resuelve el 90 %, no les vendemos', 'D-001'],
    notes: [
      'Quién gana con esto. Lo usa el estudiante y lo opera el técnico. Lo compra y lo paga la Secretaría Académica, porque es un servicio académico y no de sistemas. Y el sponsor natural es la jefatura de laboratorios.',
      'Nuestro competidor real no es otra empresa: es una planilla compartida bien armada, que cuesta casi nada y ustedes ya saben usar.',
      'Se lo decimos por escrito: si esa planilla resuelve el 90 % de los casos, no les vendemos TurnoLab. Y si menos de 1 de cada 10 turnos tiene una discrepancia, tampoco.',
      'Por eso la primera recomendación no es comprar: es medir el problema contra la planilla mejorada.',
    ],
    html: `
      ${kick('H01', 'Quién gana con esto')}
      ${title('¿Quién lo usa, quién lo paga<br>y contra qué compite?')}
      <div class="actors" data-s="0" data-a="list">
        <div><small>Usuario</small><b>El estudiante</b><span>Quiere certeza sobre cuándo practica</span></div>
        <div><small>Operador</small><b>El técnico</b><span>Quiere menos consultas</span></div>
        <div><small>Compra y paga</small><b>Secretaría Académica</b><span>Responde por las prácticas</span></div>
        <div><small>Sponsor</small><b>Jefatura de laboratorios</b><span>Quiere ordenar el proceso</span></div>
      </div>
      <div class="rival" data-s="1">
        <small>El rival</small><h3>La planilla mejorada</h3>
        <p>Compartida, con estados normalizados y un solo editor. Cuesta casi nada y ustedes ya la saben usar.</p>
      </div>
      <p class="bigquote" data-s="2" data-a="words">Si resuelve el <em>90 %</em> de los casos, no les vendemos TurnoLab.</p>
      <p class="note under" data-s="2" data-at="3:gone">${tag('UMBRAL PROPUESTO')}Menos de 1 de cada 10 turnos con discrepancia: tampoco.</p>
      ${decision(3, 'D-001', 'Medir antes de comprar: comparar el problema contra la planilla mejorada.', 'Una plataforma desde el día uno. Sin evidencia de frecuencia sería venderles una apuesta.', 'la comparación muestra que la planilla elimina las discrepancias.')}`,
    scene: (k) => ({ f: 'sheet', k: k >= 2 ? 1 : 0, cam: [0.8, 0.3, 14.2], look: [2.4, 0, 0] }),
  },

  /* ─────────────────────────── 7 · H02 mapa ─────────────────────────── */
  {
    id: 'h02-mapa',
    act: 'La propuesta',
    hito: 'H02',
    label: 'Cómo encaja: 9 piezas, 2 contratos',
    dur: 65,
    steps: ['C2: el pedido del estudiante', 'C1: el CSV de la planilla', 'Avisos y decisión del técnico', 'Fuente de verdad'],
    notes: [
      'Así encaja con lo que ya tienen. Hay nueve piezas y cuatro dueños: el estudiante, un tercero que es la red, TurnoLab y la universidad. Nosotros solo nos hacemos cargo de las cuatro del medio.',
      'Lo crítico es el pedido del estudiante para reponer un turno. Entra por web con un identificador único, y solo le decimos RECIBIDA después de guardarlo.',
      'Para los turnos no les pedimos una integración: el técnico sigue con su planilla y carga un CSV. Se valida entero o no se aplica.',
      'El correo avisa a los dos, y el único que confirma o rechaza es su técnico. La decisión queda en la universidad.',
      'Cada fuente de verdad en lo suyo: la planilla para los turnos asignados, TurnoLab para las solicitudes.',
    ],
    html: `
      <div class="narrow">
        ${kick('H02', 'Cómo encaja con lo que ya tienen')}
        ${title('Nueve piezas.<br>Dos contratos.')}
        <ol class="legend-steps">
          <li data-s="1" class="t-amber"><b>C2 · el pedido</b>HTTPS con <code>id_solicitud</code> único. Responde ${chip('RECIBIDA')} recién después de guardar.</li>
          <li data-s="2" class="t-green"><b>C1 · los turnos</b>Su técnico sigue con su planilla y carga un CSV. Todo o nada.</li>
          <li data-s="3"><b>Avisos y decisión</b>El correo avisa. Solo su técnico confirma o rechaza.</li>
          <li data-s="4" class="t-cyan"><b>Fuente de verdad</b>La planilla, para turnos asignados. TurnoLab, para solicitudes.</li>
        </ol>
      </div>
      ${GRAPH.map((n, i) => `<div class="pinlabel node own-${n.own}" data-s="0" ${pin([n.p[0], n.p[1] - 0.62, n.p[2]])}><i>${i + 1}</i>${NODE_NAMES[i]}</div>`).join('')}
      <div class="owners" data-s="0"><span class="own-U">Usuario</span><span class="own-T">Tercero</span><span class="own-P">TurnoLab</span><span class="own-I">Universidad</span></div>`,
    scene: (k) => ({ f: 'graph', k, cam: [1.9, 0.5, 15.2], look: [2.45, -0.15, 0] }),
  },

  /* ─────────────────────────── 8 · H02 la falla ─────────────────────────── */
  {
    id: 'h02-falla',
    act: 'La propuesta',
    hito: 'H02',
    label: 'La falla: reenvío con el mismo id',
    dur: 45,
    steps: ['El acuse se pierde', 'Reenvía: misma solicitud', 'Deduplicar es tarea nuestra', 'D-002'],
    notes: [
      'La falla que más va a pasar con la conectividad de sus estudiantes: el pedido llega, pero la red se corta antes de la confirmación.',
      'El estudiante no sabe si llegó y lo manda de nuevo. Como el identificador es el mismo, TurnoLab reconoce el pedido y no crea otro.',
      'Resultado: una sola reposición, no dos. Para ustedes un turno de laboratorio es un recurso escaso, y no se lo vamos a duplicar.',
      'Esto no lo resuelve internet solo: un envío web repetido no es seguro por diseño. Deduplicar es responsabilidad nuestra, y la asumimos.',
      'La recomendación: CSV validado más pedidos con identificador único. No les vendemos una API en tiempo real, porque nada de lo que vimos indica que la tengan.',
    ],
    html: `
      ${kick('H02', 'Cuando falla la red')}
      ${title('La red se corta antes del acuse.<br>El estudiante reenvía.')}
      <div class="seq">
        <div class="seq-row" data-s="0"><small>10:02</small><b>Envío</b><code>id_solicitud R-0512</code><span class="arrow"></span><span>guardada</span>${chip('RECIBIDA')}</div>
        <div class="seq-row bad" data-s="1"><small>10:02</small><b>Acuse</b><span class="lost">se pierde: cayó la red del estudiante</span></div>
        <div class="seq-row" data-s="2"><small>10:05</small><b>Reenvío</b><code>id_solicitud R-0512</code><span class="arrow"></span><span>ya existe: devuelve la misma</span>${chip('RECIBIDA')}</div>
      </div>
      <div class="tally" data-s="2">
        <small>Reposiciones creadas</small><b>1</b><s>sin identificador: 2</s>
      </div>
      <p class="note wide" data-s="3">Un POST no es idempotente (RFC 9110 §9.2.2): deduplicar es responsabilidad nuestra, no de ustedes. Y hasta que exista ${chip('CONFIRMADA')} no afirmamos nada.</p>
      ${decision(4, 'D-002', 'CSV validado de solo lectura y solicitudes con identificador único.', 'API en tiempo real: el dato dice <code>correo_hoja_calculo</code> y nada indica que la tengan.', 'ustedes necesitan actualización inmediata o el técnico no sostiene la exportación.')}`,
    scene: (k) => ({ f: 'graph', k: 1, cam: [-2.2, 1.6, 10.5], look: [3.4, -0.2, 0], cr: { p: [6.6, 1.5, 1.5], s: 0.9, c: k === 1 ? 'red' : 'amber', dark: k === 1 } }),
  },

  /* ─────────────────────────── 9 · H03 estados ─────────────────────────── */
  {
    id: 'h03-estados',
    act: 'La propuesta',
    hito: 'H03',
    label: 'Qué cambia para el estudiante',
    dur: 70,
    steps: ['RECIBIDA: automatización', 'CONFIRMADA o RECHAZADA: decisión humana', 'EN_REVISIÓN: conciliar detecta', 'REPUESTO exige REALIZADO', 'D-003'],
    notes: [
      'Cómo lo vive el estudiante: cinco momentos, y el primero pasa fuera de TurnoLab. Cree que la universidad ya sabe del corte, y nadie lo registró.',
      'El malentendido que más cuidamos: confundir enviado con resuelto. Mandar el formulario solo deja la solicitud RECIBIDA.',
      'Qué automatizamos y qué no. Automático: verificar que el turno sea suyo y que no haya otro pedido abierto. Humano: reponer o rechazar, porque TurnoLab no ve la sesión y no sabe de quién fue el corte.',
      'Si la planilla y TurnoLab no coinciden, el pedido pasa a EN_REVISIÓN. El sistema detecta la diferencia; no la corrige por su cuenta.',
      'Y la regla que les garantiza que no les vamos a inflar números: un turno cuenta como REPUESTO solo cuando el nuevo figura REALIZADO. Sin evidencia no hay éxito.',
      'De ahí sale el indicador que les vamos a reportar: tasa de interrupciones repuestas.',
    ],
    html: `
      ${kick('H03', 'Qué cambia para el estudiante')}
      ${title('«Enviado» no es «resuelto».')}
      <ol class="journey" data-s="0" data-a="list">
        <li><i>1</i>Se corta<small>fuera de TurnoLab</small></li>
        <li><i>2</i>Pide la reposición</li>
        <li><i>3</i>Lee el acuse</li>
        <li><i>4</i>Consulta el estado</li>
        <li><i>5</i>Recibe el resultado</li>
      </ol>
      <div class="states">
        <div data-s="1">${chip('RECIBIDA')}<p>Una regla verifica que el turno sea suyo y que no haya otra solicitud abierta.</p>${tag('AUTOMATIZACIÓN')}</div>
        <div data-s="2"><span>${chip('CONFIRMADA')}${chip('RECHAZADA')}</span><p>Reponer lo decide el técnico. TurnoLab no ve la sesión: no sabe de quién fue el corte.</p>${tag('DECISIÓN HUMANA')}</div>
        <div data-s="3">${chip('EN_REVISIÓN')}<p>Si la planilla y TurnoLab no coinciden, la conciliación detecta. No corrige.</p>${tag('EXCEPCIÓN')}</div>
        <div data-s="4"><span>${chip('INTERRUMPIDO')}<em>→</em>${chip('REPUESTO')}</span><p>Solo cuando el turno nuevo figura ${chip('REALIZADO')}. Indicador: <code>tasa_de_interrupciones_repuestas</code>.</p>${tag('SIN ÉXITO SIN EVIDENCIA')}</div>
      </div>
      ${decision(5, 'D-003', 'Solicitud asíncrona con estado compartido e historial. Se automatizan elegibilidad, deduplicación y conciliación.', 'Automatizar la decisión de reponer: no se puede verificar la causa del corte.', 'una planilla con formulario logra la misma tasa o el técnico no sostiene el doble registro.')}`,
    scene: (k) => ({
      f: 'helix', k,
      /* La hélice se corre a la derecha para dejarle aire a las filas de estados. */
      cam: [-2.2, 0.4, 15.5], look: [-0.6, 0, 0],
      cr: { p: [6.6, 0.4, 0], s: 1.2, c: (['red', 'amber', 'green', 'violet', 'green', 'green'] as const)[k] },
    }),
  },
];
