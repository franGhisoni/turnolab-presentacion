/**
 * Banco de preguntas para la ronda posterior (armado por el grupo).
 * `slides` son ids de slides del recorrido; los anexos se suman solos por su campo `qa`.
 */
export interface QA { id: string; cat: string; who: string; prof: boolean; q: string; a: string; re: string; slides: string[] }

export const BANCO: QA[] = [
  {
    "id": "Q01",
    "cat": "Negocio",
    "who": "Ferreyra",
    "prof": true,
    "q": "¿Por qué invertiríamos en TurnoLab si el técnico termina manteniendo dos sistemas, y cómo demuestran que el beneficio supera ese esfuerzo?",
    "a": "Con dos sistemas no deberían invertir, y por eso cambiamos el diseño. El técnico asigna solo en su planilla y copia un código corto. Para una sola universidad ofrecemos TurnoLab Esencial, dentro de esa misma planilla. El beneficio todavía no está medido: lo comprobamos en un piloto comparando un laboratorio con Esencial contra otro con planilla mejorada. Si no recupera más prácticas o suma minutos al técnico, recomendamos la planilla.",
    "re": "Los minutos del escenario base son estimados y se cronometran en el piloto; con Esencial estimamos cinco horas mensuales del técnico, frente a diez con plataforma completa.",
    "slides": [
      "circuito",
      "piloto"
    ]
  },
  {
    "id": "Q02",
    "cat": "Negocio",
    "who": "Ghisoni",
    "prof": true,
    "q": "Si aprueban todas las reposiciones pero los estudiantes vuelven a sufrir cortes de conexión, ¿hay valor académico real y cómo evitan cargarle más trabajo al técnico?",
    "a": "No: una reposición aprobada que se vuelve a cortar es otra práctica perdida y cuenta cero en nuestro indicador. Solo cuenta la práctica efectivamente realizada. Al segundo corte no repetimos el mismo intento: la jefatura cambia la condición, como otra franja o una conexión del campus. Lo demostramos midiendo dos cifras juntas en el piloto: prácticas realizadas por interrupción y minutos del técnico por práctica repuesta.",
    "re": "Si la mayoría de las reposiciones se vuelve a cortar, el cuello de botella es la conectividad y no la gestión de turnos; en ese caso corresponde reformular la solución, no ampliarla.",
    "slides": [
      "solucion",
      "fallas"
    ]
  },
  {
    "id": "Q03",
    "cat": "Negocio",
    "who": "Ghisoni",
    "prof": false,
    "q": "¿Por qué no nos quedamos simplemente con una planilla compartida y bien ordenada?",
    "a": "Puede alcanzar, y por eso la usamos como vara de comparación. TurnoLab suma tres reglas que una planilla sola no aplica: confirma únicamente si coinciden código, legajo y turno libre; detecta pedidos duplicados; y lista los turnos vencidos sin práctica realizada. El piloto compara ambos caminos en paralelo. Si esas reglas no recuperan más prácticas que la planilla mejorada, recomendamos la planilla.",
    "re": "No comparamos TurnoLab contra el desorden actual sino contra la mejor alternativa gratuita disponible; si esa alternativa resuelve el noventa por ciento de los casos, no corresponde avanzar.",
    "slides": [
      "nada",
      "solucion"
    ]
  },
  {
    "id": "Q04",
    "cat": "Negocio",
    "who": "Ghisoni",
    "prof": false,
    "q": "¿Tienen evidencia concreta de que este problema realmente ocurre hoy en la Universidad de la Costa?",
    "a": "No tenemos mediciones de campo todavía. Partimos de las condiciones conocidas de la universidad —correo y planilla, conectividad variable, servicio crítico y presupuesto ajustado— y armamos una propuesta verificable. Lo primero que confirmamos antes del piloto es cómo operan hoy los laboratorios remotos y cuántas discrepancias existen entre planilla y correos. Si menos de uno de cada diez turnos presenta discrepancias, no avanzamos.",
    "re": "Justamente por no tener cifras medidas no vendemos un contrato largo: proponemos un piloto acotado de dos cortes para decidir con números propios de la universidad.",
    "slides": [
      "partida",
      "nada"
    ]
  },
  {
    "id": "Q05",
    "cat": "Negocio",
    "who": "Fernandez",
    "prof": false,
    "q": "TurnoLab Esencial, ¿no es básicamente una planilla con fórmulas por la que nos cobran?",
    "a": "Se parece mucho, y preferimos decirlo con transparencia. Con Esencial no compran software a medida, sino reglas probadas sobre sus herramientas, indicadores con dueño y cuatro horas mensuales de soporte. Evita pagar servidores y reduce el costo a menos de un cuarto frente a la plataforma completa. Si no supera a una planilla común en el piloto, entregamos el procedimiento y no cobramos producto.",
    "re": "Escalamos a la plataforma completa solo cuando exista una segunda universidad para compartir el costo o cuando la planilla muestre fallas medibles, como ediciones pisadas o exigencias de auditoría.",
    "slides": [
      "costo",
      "una-pagina"
    ]
  },
  {
    "id": "Q06",
    "cat": "Negocio",
    "who": "Ghisoni",
    "prof": false,
    "q": "Concretamente, ¿qué cambia para el estudiante en su experiencia diaria?",
    "a": "Certeza sobre su turno sin perseguir respuestas en hilos de correo. Pide la reposición desde una página liviana pensada para conexiones inestables, obtiene un código único y ve con claridad si su pedido está recibido, en revisión o confirmado. Cuando algo se demora o falla, el estado visible explica por qué espera, eliminando la confusión de creer que enviar un correo equivale a tener turno asignado.",
    "re": "No fijamos nosotros el plazo de respuesta: lo define la Secretaría Académica. Como referencia inicial para medir el piloto proponemos siete días corridos desde la interrupción.",
    "slides": [
      "experiencia"
    ]
  },
  {
    "id": "Q07",
    "cat": "Costos",
    "who": "Fernandez",
    "prof": true,
    "q": "Si no aparece una segunda universidad para compartir la plataforma, ¿cómo hacen viable la propuesta frente a una planilla mejorada?",
    "a": "Sacamos la plataforma propia, no las reglas. Para una sola universidad, la plataforma completa cuesta mil dólares por mes contando al técnico, y no se justifica. Por eso ofrecemos TurnoLab Esencial: corre sobre el formulario y la planilla que ya usan y baja a doscientos veinticinco dólares por mes. Perdemos historial inalterable, reintento automático y aislamiento multiinstitución. Si así tampoco supera a la planilla mejorada, recomendamos la planilla.",
    "re": "La diferencia es más de cuatro veces en costo mensual y baja el empate a menos de dos minutos evitados por pedido; hoy el piloto arrancaría directamente con Esencial.",
    "slides": [
      "costo",
      "una-pagina"
    ]
  },
  {
    "id": "Q08",
    "cat": "Costos",
    "who": "Fernandez",
    "prof": false,
    "q": "¿Cuánto nos cuesta exactamente por mes y qué conceptos todavía no están incluidos en ese número?",
    "a": "En el escenario base de trescientos pedidos mensuales a veinticinco dólares la hora, TurnoLab Esencial cuesta doscientos veinticinco dólares por mes: ciento veinticinco de cinco horas del técnico y cien de soporte. La plataforma para una sola universidad cuesta mil dólares y no la recomendamos. Quedan afuera la puesta en marcha —armado y capacitación—, que cotizamos con el piloto, y licencias si no las tuvieran.",
    "re": "Tampoco incluye en esa cifra base la continuidad de la plataforma (sesenta y cinco dólares mensuales adicionales) ni los minutos extra de ajustes de prioridad y conciliación, que medimos en el piloto.",
    "slides": [
      "costo",
      "una-pagina"
    ]
  },
  {
    "id": "Q09",
    "cat": "Costos",
    "who": "Fernandez",
    "prof": false,
    "q": "¿Cuál es el ahorro concreto o el retorno de inversión que podemos presentar al directorio?",
    "a": "No prometemos un ahorro ni un retorno porque todavía no los medimos. Sí les damos el punto de equilibrio: con Esencial alcanza con evitar menos de dos minutos de trabajo por pedido para empatar el costo; con la plataforma sola serían ocho minutos. El argumento central no es el ahorro de horas, sino recuperar prácticas interrumpidas sin aumentar la carga del técnico. Eso es lo que mide el piloto.",
    "re": "Hoy estimamos hasta quinientos minutos mensuales del técnico cargando pedidos por correo como cota superior, pero esa línea de base real recién se conoce midiéndola en los dos cortes.",
    "slides": [
      "una-pagina",
      "nada"
    ]
  },
  {
    "id": "Q10",
    "cat": "Costos",
    "who": "Fernandez",
    "prof": false,
    "q": "¿Por qué la plataforma completa depende de sumar otra universidad y cuánto pagaríamos si aparece?",
    "a": "Porque la plataforma en la nube tiene un costo fijo de infraestructura y operación que una sola universidad no amortiza bien: setecientos cincuenta dólares mensuales de servicio, más doscientos cincuenta del técnico. Compartida con otra institución, el servicio total con tres réplicas cuesta novecientos treinta dólares mensuales. La cuota exacta de cada universidad se define recién cuando exista una segunda institución comprometida por escrito; hasta entonces operamos con Esencial.",
    "re": "Conviene aclarar que compartir la plataforma reparte el costo del servicio en la nube, pero no reparte las horas de operación de su propio técnico de laboratorio.",
    "slides": [
      "fases",
      "costo"
    ]
  },
  {
    "id": "Q11",
    "cat": "Costos",
    "who": "Fernandez",
    "prof": false,
    "q": "Si activan las reglas de conciliación y prioridad de conflictos, ¿cuánto trabajo adicional puede sumarse al escenario base?",
    "a": "Hasta ciento setenta y cinco minutos mensuales adicionales del técnico en nuestro escenario estimado: cien minutos por conciliación acotada a diez casos mensuales y setenta y cinco minutos por atender conflictos con prioridad. No consolidamos ese extra en una nueva tarifa porque depende de cuántos cortes y conflictos existan realmente en sus laboratorios. El piloto cronometra tanto el circuito base como esos ajustes antes de cualquier ampliación.",
    "re": "Preferimos declarar esa cota en minutos y medirla en campo en lugar de presentar un costo consolidado todavía no validado.",
    "slides": [
      "una-pagina",
      "costo"
    ]
  },
  {
    "id": "Q12",
    "cat": "Tecnología",
    "who": "Ferreyra",
    "prof": false,
    "q": "Tenemos área de TI propia: ¿por qué no instalamos TurnoLab en nuestros servidores?",
    "a": "Pueden hacerlo, pero les sumaría unas treinta horas mensuales de operación entre servidores, parches, respaldos y guardias, contra unas doce horas en nube gestionada. En nuestra comparación de referencia, servidores propios cuestan mil ochenta dólares mensuales frente a setecientos cincuenta del servicio gestionado. No descartamos la instalación local por falta de equipo de TI, sino por costo y horas ocupadas. Si tienen capacidad ociosa, rehacemos la cuenta con sus números.",
    "re": "Como la plataforma corre en contenedores y base PostgreSQL estándar, una migración futura a infraestructura propia es técnicamente viable sin reescribir el producto.",
    "slides": [
      "nube"
    ]
  },
  {
    "id": "Q13",
    "cat": "Tecnología",
    "who": "Ferreyra",
    "prof": false,
    "q": "¿Por qué intercambian una exportación diaria de la planilla en lugar de integrarse en tiempo real por API?",
    "a": "Porque hoy los turnos viven en una planilla, sin una interfaz programable confirmada, y no queremos obligar a su área de TI a construir integraciones antes de validar el valor. El archivo diario se valida completo con una fila de cierre: si llega cortado, se rechaza entero. La arquitectura usa un núcleo único con conector configurable: si más adelante disponen de una API, cambiamos el conector sin cambiar el producto.",
    "re": "Procesar la exportación diaria de tres laboratorios lleva unos doce segundos en día normal y veinticuatro en día pico; si hace falta confirmar un turno para el mismo día, se sube una exportación extra.",
    "slides": [
      "nube",
      "circuito"
    ]
  },
  {
    "id": "Q14",
    "cat": "Tecnología",
    "who": "Ferreyra",
    "prof": false,
    "q": "¿La arquitectura aguanta si después sumamos más laboratorios, sedes o carreras?",
    "a": "Sí, con margen amplio. Cada réplica atiende ciento veinte usuarios simultáneos y estimamos un pico de cuarenta para la Universidad de la Costa: una réplica alcanza con holgura. En plataforma compartida, tres réplicas atienden hasta trescientos sesenta simultáneos dentro del tope de novecientos cincuenta dólares; desde la cuarta se supera ese presupuesto. Además, el volumen estimado es pequeño: doscientos noventa y tres megabytes por cuatrimestre.",
    "re": "Son cálculos de diseño y no una prueba de carga todavía; cuando el crecimiento acerque el uso al límite de trescientos sesenta simultáneos, se revisa el presupuesto antes de escalar.",
    "slides": [
      "nube",
      "fases"
    ]
  },
  {
    "id": "Q15",
    "cat": "Tecnología",
    "who": "Ferreyra",
    "prof": false,
    "q": "¿Cómo inician sesión los estudiantes y el personal? ¿Se integra con nuestro inicio de sesión institucional?",
    "a": "Para arrancar sin fricción ni proyectos de integración, el acceso funciona con un enlace de un solo uso enviado al correo institucional del estudiante. La pertenencia a la universidad se valida siempre desde ese correo verificado y nunca desde el navegador. Si la universidad cuenta con inicio de sesión unificado estándar, la plataforma admite conectarlo por configuración en una fase posterior sin modificar el núcleo.",
    "re": "La dependencia clave es que cada estudiante tenga cuenta de correo institucional activa, algo que verificamos junto con TI antes de iniciar el piloto.",
    "slides": [
      "nube",
      "datos"
    ]
  },
  {
    "id": "Q16",
    "cat": "Tecnología",
    "who": "Fernandez",
    "prof": false,
    "q": "Los avisos por correo a estudiantes y técnicos, ¿salen de nuestros servidores o de un servicio externo?",
    "a": "Salen de un servicio de correo externo autorizado por su área de TI, para no cargar sus servidores ni mezclar correos operativos con cuentas personales. Por eso la autorización de avisos es uno de los tres requisitos previos al piloto. Si un envío falla, el sistema consulta el estado del envío antes de reintentar para no inundar casillas, y el texto del aviso es siempre fijo.",
    "re": "Si el área de correo no autoriza el envío externo, ese punto se resuelve antes de arrancar o se ajusta el canal de notificación durante la definición del piloto.",
    "slides": [
      "piloto",
      "nube"
    ]
  },
  {
    "id": "Q17",
    "cat": "Tecnología",
    "who": "Ferreyra",
    "prof": false,
    "q": "Si al estudiante se le corta internet al enviar el pedido y reintenta varias veces, ¿se duplica el turno?",
    "a": "No. En la plataforma cada pedido lleva un identificador único generado al abrir el formulario: si la red se corta y el estudiante reenvía, TurnoLab devuelve el mismo pedido sin duplicarlo, y solo muestra «recibido» después de guardarlo. En TurnoLab Esencial, que corre sobre su planilla, perdemos el reintento automático de red pero una fórmula marca de inmediato cualquier pedido duplicado del mismo turno antes de asignarlo.",
    "re": "Las pantallas están diseñadas livianas justamente porque la conectividad variable es una condición central de la universidad.",
    "slides": [
      "fallas",
      "experiencia"
    ]
  },
  {
    "id": "Q18",
    "cat": "Seguridad",
    "who": "Fernandez",
    "prof": false,
    "q": "¿Qué datos personales salen de la universidad, dónde se alojan y quién puede verlos?",
    "a": "Guardamos lo mínimo indispensable: legajo, código de turno, equipo, fechas y estados. Nunca guardamos nombre, documento ni el motivo del corte, y los datos se borran al cerrar el período de reclamos. En la plataforma compartida, cada universidad queda aislada en la base con control por fila y prueba automática de acceso cruzado en cada versión. El modelo analítico ni siquiera guarda el legajo.",
    "re": "Si la política institucional impide sacar el legajo, usamos un identificador seudónimo reversible solo por el técnico; si tampoco se permite, no avanzamos con la plataforma en la nube.",
    "slides": [
      "datos"
    ]
  },
  {
    "id": "Q19",
    "cat": "Seguridad",
    "who": "Fernandez",
    "prof": false,
    "q": "¿Qué proveedor de nube eligen y qué certificaciones de seguridad respaldan la plataforma?",
    "a": "Todavía no atamos el producto a una marca comercial única, precisamente para mantener independencia. La condición obligatoria para contratar cualquier proveedor de plataforma gestionada es que publique certificaciones de seguridad propias —como SOC 2 o ISO 27001—, permita elegir la región donde residen los datos y demuestre su capacidad de restauración. Que el servicio corra encima de un gran proveedor conocido no alcanza por sí solo.",
    "re": "Antes de pasar a fase de plataforma compartida, revisamos el informe de cumplimiento vigente del proveedor junto con su área de TI y definimos la región aceptada.",
    "slides": [
      "datos"
    ]
  },
  {
    "id": "Q20",
    "cat": "Seguridad",
    "who": "Fernandez",
    "prof": false,
    "q": "¿Qué pasa si decidimos dejar TurnoLab o si Hilván deja de operar? ¿Quedamos atados al proveedor?",
    "a": "No pierden un solo turno ni quedan encerrados. La planilla de sus laboratorios sigue siendo siempre la fuente de los turnos asignados, así que pueden volver al circuito anterior en cualquier momento. Si dan de baja el servicio, exportan todos sus pedidos e historial en formato estándar, mantenemos un resguardo de noventa días tras la baja y luego borramos todo. Además, ensayamos la restauración aislada cada trimestre.",
    "re": "El mismo principio aplica al gobierno diario: la Secretaría Académica puede suspender todas las confirmaciones en un clic y operar de inmediato con planilla y correo.",
    "slides": [
      "datos"
    ]
  },
  {
    "id": "Q21",
    "cat": "Seguridad",
    "who": "Ferreyra",
    "prof": false,
    "q": "Si habilitan la lectura de correos con IA, ¿los mensajes de los estudiantes salen hacia un proveedor externo?",
    "a": "Solo bajo cuatro condiciones estrictas. Primero, lee únicamente un buzón dedicado a reposiciones, sin adjuntos. Segundo, no extrae el motivo del corte para evitar datos de salud. Tercero, el proveedor firma no guardar ni entrenar con los textos, en región aceptada. Cuarto, el modelo no tiene permisos: solo arma un borrador que aprueba el técnico. Sin esas garantías, usamos plantilla y reglas locales.",
    "re": "Además, la IA no entra en el piloto inicial: solo se evalúa en una fase posterior si supera a la plantilla con reglas con cero errores críticos y con el contrato de privacidad firmado.",
    "slides": [
      "ia",
      "datos"
    ]
  },
  {
    "id": "Q22",
    "cat": "Datos e IA",
    "who": "Ferreyra",
    "prof": true,
    "q": "Si el técnico solo registra interrupciones cuando alguien reclama, ¿cómo miden la efectividad real sin excluir a quienes nunca pidieron reposición?",
    "a": "No partimos de los pedidos, sino de la planilla. Todo turno asignado que vence sin marca de realizado queda «sin cierre» y TurnoLab le pregunta al estudiante qué pasó, sin sumar registro manual al técnico. Si el estudiante no responde, no lo borramos: proponemos publicar el indicador como rango, donde el piso lo cuenta como práctica perdida y el techo lo excluye, acompañado de la tasa de respuesta.",
    "re": "El rango no distingue si quien no respondió tuvo un corte o simplemente faltó; distinguirlo exigiría revisar caso por caso a mano, y decidimos no trasladar esa carga al técnico.",
    "slides": [
      "medicion"
    ]
  },
  {
    "id": "Q23",
    "cat": "Datos e IA",
    "who": "Ferreyra",
    "prof": true,
    "q": "Si logran reponer todos los turnos solicitados pero se siguen cortando por conectividad, ¿cómo demuestran que recuperan oportunidades de práctica y no solo gestionan reservas?",
    "a": "Con nuestra regla, reponer todos los turnos y que se vuelvan a cortar da cero: solo cuenta la práctica terminada, cada turno una vez. Proponemos publicar tres cifras juntas por laboratorio: reservas gestionadas, prácticas recuperadas e intentos por práctica recuperada. Si sube la primera y no la segunda, queda a la vista. Al segundo corte decide la jefatura otra condición, comparando siempre contra la planilla mejorada.",
    "re": "Si más de una de cada cinco reposiciones se corta en dos cortes seguidos, proponemos dejar de ofrecer esa misma franja remota; además hablamos de oportunidades recuperadas, no de aprendizaje, porque no evaluamos notas.",
    "slides": [
      "medicion",
      "fallas"
    ]
  },
  {
    "id": "Q24",
    "cat": "Datos e IA",
    "who": "Ferreyra",
    "prof": true,
    "q": "Si priorizar conflictos hace esperar más a estudiantes que piden por primera vez y tienen un examen próximo, ¿cómo ajustan la regla de prioridad?",
    "a": "Proponemos cambiar «conflictos primero» por «vencimiento primero». Cada pedido tendría fecha límite: el plazo de reposición o el examen que declara el estudiante, lo que ocurra antes. Cada mañana iría primero quien vence en dos días hábiles o menos, sea conflicto o primera vez; luego los conflictos, hasta dos por día; y después orden de llegada. Además reemplazaríamos la espera promedio por la proporción realizada antes de su fecha límite.",
    "re": "La fecha declarada solo ordena la cola y nunca confirma ni rechaza un turno; si la Secretaría publica el calendario de exámenes, la tomamos de ahí y si no hay hueco antes del vencimiento decide la jefatura ese mismo día.",
    "slides": [
      "medicion",
      "fallas"
    ]
  },
  {
    "id": "Q25",
    "cat": "Datos e IA",
    "who": "Ferreyra",
    "prof": false,
    "q": "¿Por qué no usan inteligencia artificial para decidir las reposiciones en lugar de cinco reglas fijas?",
    "a": "Porque hoy no existen datos históricos ni etiquetas de causas de corte para entrenar un modelo, y en una decisión académica cada estado tiene que ser completamente explicable. Cinco reglas fijas y en orden resuelven la confirmación con trazabilidad exacta de qué regla se aplicó. Reservamos la IA únicamente para leer correos de reposición y armar borradores, pero solo si supera a una plantilla con reglas y con aprobación humana.",
    "re": "El criterio de entrada para el lector de correos con IA es estricto: al menos setenta y cinco por ciento de aciertos y cero errores críticos en una prueba de cincuenta correos de evaluación.",
    "slides": [
      "ia"
    ]
  },
  {
    "id": "Q26",
    "cat": "Datos e IA",
    "who": "Ferreyra",
    "prof": false,
    "q": "¿Por qué no ponen un agente autónomo de IA que lea el pedido, busque el turno y lo reserve solo?",
    "a": "Evaluamos agentes autónomos y los descartamos por dos razones. Primero, el ahorro real vendría de escribir directo en la planilla por API, y esa API no existe; si existiera, un flujo fijo haría lo mismo sin imprevisibilidad. Segundo, reservar equipo escaso exige supervisión humana, y aprobar cada reserva devolvería los minutos ahorrados. Mantenemos siete componentes fijos, uno solo con IA que propone, y reserva únicamente el técnico.",
    "re": "Además sumamos un freno automático: si una exportación diaria manda más del veinte por ciento de los pedidos a revisión, el sistema se detiene y no confirma ninguno hasta intervención humana.",
    "slides": [
      "ia"
    ]
  },
  {
    "id": "Q27",
    "cat": "Datos e IA",
    "who": "Ferreyra",
    "prof": false,
    "q": "¿Quién atiende a tiempo a los estudiantes que tuvieron un corte pero nunca pidieron reponer su turno?",
    "a": "Separamos atender de medir. Al detectar un turno vencido sin práctica realizada o un corte sin pedido, TurnoLab escribe al estudiante ese mismo día con el enlace para pedir reposición, llegando a todos sin tiempo del técnico. Aparte, el técnico revisa pocos casos por semana —priorizando vía asistida y mayor antigüedad— para saber qué pasó; lo no revisado sigue figurando como desconocido en el indicador.",
    "re": "Repartir esa revisión por semana en lugar de hacerlo a fin de mes permite alcanzar al estudiante mientras todavía está dentro del plazo de reposición, manteniendo el mismo tope de cien minutos mensuales.",
    "slides": [
      "medicion"
    ]
  },
  {
    "id": "Q28",
    "cat": "Implementación",
    "who": "Fernandez",
    "prof": false,
    "q": "¿Cómo comprobamos que TurnoLab funciona antes de comprometernos a desplegarlo en toda la universidad?",
    "a": "Con un piloto controlado y reversible de dos cortes mensuales en dos laboratorios comparables: uno opera con TurnoLab Esencial y el otro con una planilla mejorada. Medimos cuatro criterios: más prácticas recuperadas por interrupción, sin aumentar los minutos del técnico, cero confirmaciones sobre turno ocupado y menos del diez por ciento en revisión. Si falla cualquiera de las dos primeras metas, recomendamos la planilla mejorada y no cobramos el producto.",
    "re": "Antes de arrancar hacemos una prueba de mesa con siete casos de verificación y solo necesitamos tres insumos de la universidad: exportación de prueba, buzón dedicado y autorización de avisos.",
    "slides": [
      "piloto",
      "pedido"
    ]
  },
  {
    "id": "Q29",
    "cat": "Implementación",
    "who": "Ghisoni",
    "prof": false,
    "q": "En el trabajo diario, ¿cuánta carga real le agrega TurnoLab al técnico de laboratorio?",
    "a": "Frente a una planilla mejorada, sí suma pasos concretos: copiar un código corto por pedido —estimado en medio minuto— y revisar excepciones. En Esencial estimamos cinco horas mensuales del técnico, sin exportaciones diarias porque trabaja en el mismo libro; en plataforma completa son diez horas, contra más de treinta del diseño inicial. Solo se justifica si reduce consultas y recupera más prácticas, y lo cronometra el piloto.",
    "re": "El técnico no tiene que registrar cada interrupción por separado: solo anota las prácticas realizadas, como ya hace, y TurnoLab detecta los turnos vencidos sin cierre.",
    "slides": [
      "experiencia",
      "costo"
    ]
  },
  {
    "id": "Q30",
    "cat": "Implementación",
    "who": "Ferreyra",
    "prof": false,
    "q": "¿Quién decide si corresponde reponer una práctica y qué pasa si un día el técnico olvida subir la exportación?",
    "a": "La decisión siempre queda en el técnico, porque TurnoLab no conoce la causa del corte. El sistema valida pertenencia, evita duplicados y concilia contra la planilla. Si el técnico olvida subir la exportación diaria, los pedidos se siguen recibiendo con normalidad, pero no se confirma ninguno sobre datos viejos: la pantalla muestra la fecha de la última planilla recibida y la jefatura reclama a primera hora.",
    "re": "Tampoco se publican los indicadores mensuales si falta la exportación de algún laboratorio: preferimos un dato bloqueado a un número incompleto.",
    "slides": [
      "fallas",
      "circuito"
    ]
  },
  {
    "id": "Q31",
    "cat": "Riesgos",
    "who": "Ferreyra",
    "prof": true,
    "q": "Si durante el modo degradado se confirma una reposición sobre un turno ya ocupado, ¿cómo resuelven el conflicto y qué le comunican al estudiante?",
    "a": "Eliminamos esa contradicción en el diseño: mientras la importación está pausada en modo esencial, TurnoLab no emite confirmaciones nuevas. Si igual apareciera un turno ocupado, lo conserva quien lo tenía antes. El afectado no vuelve a empezar: su pedido pasa a revisión con su fecha original y prioridad en cola, y el técnico le reserva otro hueco antes de ofrecérselo. Le decimos con claridad que fue error nuestro.",
    "re": "No le quitamos el turno a un tercero que no tuvo nada que ver; si no hay hueco disponible antes del vencimiento, la jefatura resuelve ese mismo día.",
    "slides": [
      "zona",
      "fallas"
    ]
  },
  {
    "id": "Q32",
    "cat": "Riesgos",
    "who": "Ferreyra",
    "prof": true,
    "q": "Si un estudiante completó su práctica de reposición pero una falla pierde el registro, ¿cómo lo reconstruyen sin contar dos veces ni perjudicarlo?",
    "a": "La práctica realizada nace en la planilla y guardamos cada exportación diaria con su huella. Si falla nuestra base, restauramos la copia independiente y reprocesamos los archivos. Si se borró de la planilla tras exportarse, proponemos que un realizado aceptado no se revierta solo y pase a revisión. No duplica porque el indicador cuenta turnos originales distintos, nunca filas, y al estudiante no se le pide repetir nada.",
    "re": "Si nunca llegó a anotarse ni exportarse, queda «sin cierre», consultamos al estudiante y si afirma haberla hecho no se lo trata como ausente, contando solo en el techo del rango hasta verificación; mientras reconstruimos, el indicador no se publica.",
    "slides": [
      "zona",
      "medicion"
    ]
  },
  {
    "id": "Q33",
    "cat": "Riesgos",
    "who": "Ferreyra",
    "prof": false,
    "q": "¿Qué ocurre si la plataforma se cae en plena semana de exámenes? ¿Cuánto tiempo y datos podemos perder?",
    "a": "Si cae una zona, entra el modo esencial por sesenta y cinco dólares mensuales adicionales: siguen pedidos y consultas, mientras se pausan importaciones y confirmaciones. Si cae la base completa, vuelven a planilla y correo sin perder turnos. Declaramos dos brechas: estimamos cuarenta y tres minutos para volver contra cuarenta de objetivo, y veinticinco minutos de datos contra diez. Exigimos restauración probada y ensayos trimestrales.",
    "re": "Con automatización de detección y validación apuntamos a treinta y seis minutos de recuperación, y los pedidos perdidos en esa ventana se reconstruyen con las copias de los acuses enviados por correo; falta ensayarlo.",
    "slides": [
      "zona"
    ]
  },
  {
    "id": "Q34",
    "cat": "Riesgos",
    "who": "Ferreyra",
    "prof": false,
    "q": "Si confirman usando la exportación de ayer a las seis de la tarde, ¿cómo garantizan que el equipo siga libre y operativo hoy?",
    "a": "No lo garantizamos en tiempo real, y proponemos que el aviso informe la fecha y hora de la planilla consultada. Como el técnico reserva solo en su planilla, el riesgo se limita a cambios entre la última carga y el turno. Proponemos revalidar los turnos confirmados futuros en cada carga diaria: si aparece otro estudiante, vuelve primero a revisión. Si el equipo falla ese día, entra como nuevo corte.",
    "re": "Agregar el estado técnico de cada equipo al archivo diario le sumaría carga manual al técnico; preferimos que un equipo roto simplemente no quede marcado como realizado y dispare la regla del segundo corte.",
    "slides": [
      "fallas",
      "circuito"
    ]
  }
];
