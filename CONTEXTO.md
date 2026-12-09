# TurnoLab · Presentación final

Contexto para quien retome este proyecto, persona o IA.

## Para qué es

Es la presentación final del proyecto **TurnoLab** de Tendencias Tecnológicas (UADE, 3.4.220, Startup Lab «Future University 2035»). La arma el Grupo 5: Fernandez, Ferreyra y Ghisoni.

La nota es 60 % rigor de ingeniería y 40 % impacto de negocio, con defensa individual. Dura unos 20 minutos.

## El encuadre: es una venta

Actuamos como **TurnoLab, la empresa**. Ya estuvimos en la universidad FU35-0123 y le presentamos la solución a todo su C-level:

| Rol | Qué le importa |
|---|---|
| Rectorado | El problema académico y el riesgo |
| Secretaría Académica | Compra y paga: el servicio es académico, no de TI |
| Administración | Costo mensual y horas de su gente |
| Sistemas | Cómo encaja, seguridad y aislamiento de datos |
| Jefatura de laboratorios | Sponsor: quiere ordenar el proceso |

La voz es **les proponemos / no les vendemos / lo revisamos si**. Cada hito termina en un panel RECOMENDACIÓN D-00X.

El argumento central es la honestidad: decimos qué no les vamos a vender y qué evidencia nos haría cambiar de opinión. El rival real es una planilla compartida bien armada, no otra empresa. Si la planilla resuelve el 90 % de los casos, no les vendemos TurnoLab.

**El producto en una frase:** un registro liviano para que cada turno de laboratorio remoto tenga un único estado verdadero.

## Reglas de contenido (de la cátedra, no se negocian)

- Las etiquetas **DATO CSV / SUPUESTO / HIPÓTESIS / FICTICIO / DATO DIDÁCTICO** van siempre visibles. Los supuestos se presentan como «lo que vamos a validar con ustedes».
- Los 700 registros del CSV son escenarios sintéticos. **Nunca** se presentan como demanda real, clientes o tamaño de mercado.
- Las cifras de costos son las didácticas de la guía.
- Los códigos H01 a H11 quedan visibles en los encabezados porque la cátedra evalúa por hito.
- La fuente de verdad del contenido es el vault de Obsidian (`Facultad/Tendencias Tecnológicas/`), y es **solo lectura**. No se copian datos de contactos, claves ni archivos `.env`.

## Estructura (24 slides)

| # | Acto | Hito | Qué cuenta |
|---|---|---|---|
| 1 | Apertura | | Portada: propuesta para el Rectorado |
| 2 | Apertura | | 2035: 700 organizaciones, elegimos la suya |
| 3 | Apertura | | Lo que sabemos de ustedes y lo que vamos a validar |
| 4 | Apertura | | La escena: se corta la práctica |
| 5 a 6 | La propuesta | H01 | El problema, quién paga y el rival (D-001) |
| 7 a 8 | La propuesta | H02 | Cómo encaja, y la falla de red (D-002) |
| 9 | La propuesta | H03 | Qué cambia para el estudiante (D-003) |
| 10 a 11 | Costo y continuidad | H04 | Dónde corre y cuánto cuesta (D-004) |
| 12 a 13 | Costo y continuidad | H05 | El pico y qué pueden perder (D-005) |
| 14 | Cómo se mide | H06 | Un solo número para el directorio (D-006) |
| 15 | Cómo se mide | H07 | El costo de tener el dato a tiempo (D-007) |
| 16 a 17 | Cómo se mide | H08 | K1 es un rango, y lo que el promedio esconde (D-008) |
| 18 | Cómo se mide | H09 | Cuando nos equivocamos (D-009) |
| 19 a 20 | Qué decide solo | H10 | Cinco reglas, ninguna IA (D-010) |
| 21 a 22 | Qué decide solo | H11 | Dónde sí usamos IA, y si vale lo que cuesta (D-011) |
| 23 | El pedido | | La objeción más dura (la pregunta docente de H08) |
| 24 | El pedido | | Lo que no les vendemos y lo que les pedimos |

**Pendiente:** se agregan los hitos H12 a H15 cuando estén.

**A confirmar contra las entregas:**
- H05 (slides 12 y 13) usa números del borrador propio, no de la entrega del compañero.
- H06, H07 y H09 (slides 14, 15 y 18) están reconstruidos con lo que citan otros hitos.
- La respuesta del slide 23 figura como pendiente en el vault.

Esos slides muestran un aviso en la vista del presentador.

## Cómo se usa

```powershell
cd C:\Users\ghiso\Desktop\code\turnolab-presentacion
npm install
npm run presentar
```

`npm run presentar` compila y levanta el servidor. Por defecto usa el puerto 5180, y se puede cambiar con la variable `PORT`; hoy está corriendo en 5190.

- **Proyector:** `http://localhost:<puerto>`
- **Presentador:** `http://localhost:<puerto>/admin`, con notas, siguiente slide, reloj y saltos.
- **Desde el celular,** en la misma red: la consola imprime la IP. Cambia según la red.

Las dos ventanas se sincronizan: por BroadcastChannel en la misma compu y por WebSocket para el celular. `?solo` aísla una ventana para pruebas.

Para trabajar en vivo: `npm run dev` (Vite en `--host`).

## Cómo está hecho

- **Stack:** Vite, TypeScript, three.js y GSAP. Tipografías Archivo Variable y JetBrains Mono. Escenario fijo de 1920 × 1080 escalado.
- **Estética:** papel y tinta con un solo acento cobalto. Está pensada para un proyector malo, cerca de 1080p, en un aula iluminada. Nada de «AI slop».
- **Navegación:** la cámara viaja por una escena 3D. Cada slide es un panel en el mundo, y el texto espera a que la cámara llegue.
- **Vidrio:** las piezas protagonistas son losas de vidrio. Son decisiones, rivales, burbujas, reglas, actores, KPI y fracciones, con refracción de los haces, tinte por estado y un destello al llegar.
  - Los márgenes se miden desde donde termina la curva del canto. Cada card usa `--gpad` para ese desborde.
  - Las filas y tablas no llevan vidrio.
- **Motion design:** seis coreografías de título y seis salidas distintas que rotan por slide. Además, la palabra clave golpea, la prosa entra palabra por palabra y las cards tienen su propia entrada.
- **Piso:** el nombre del acto y el del hito están escritos en el piso 3D.

### Archivos

| Archivo | Qué tiene |
|---|---|
| `src/slides/part1.ts` · `part2.ts` · `part3.ts` | Contenido, pasos, notas del orador y escena 3D de cada slide |
| `src/ui.ts` | Piezas repetidas: kicker, título, chips de estado, etiquetas, panel de recomendación |
| `src/deck.ts` | Tipos y lista de actos |
| `src/main.ts` | Escenario, paneles 3D, vidrio de las cards y navegación |
| `src/scene.ts` | three.js: formaciones, haces, shaders de vidrio, cartel del piso |
| `src/kinetic.ts` | Animaciones de texto, entradas, salidas y foco en la decisión |
| `src/formations.ts` | Posiciones de partículas y gráficos 3D |
| `src/styles.css` | Estilos |
| `src/admin.ts` · `admin.css` | Vista del presentador |
| `server.mjs` · `relay.mjs` | Servidor de producción y relay de sincronización |
| `capturas/` | Videos de muestra |
