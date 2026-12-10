# Hilván · presentación TurnoLab (Grupo 5, UADE)

Presentación animada de 24 slides, unos 25 minutos, para tres oradores. La 16 es una demostración en vivo del MVP (https://nico84684.github.io/turnolab-mvp/), de unos 2:15. Al final hay 11 anexos (A1 a A11) que no entran en el recorrido: se abren desde la lista del `/admin` o el mapa (tecla G) si preguntan, y Fin vuelve a la 24.

- **En vivo:** https://presentacion-production-427dc3d3.up.railway.app · modo presentador en `/admin`
- **Guiones por orador:** [GUIONES.md](GUIONES.md)
- **Deploy:** cada push a `main` se despliega solo en Railway.

## Cómo aportar

```
npm install
npm run dev
```

- El contenido de cada slide (texto, pasos y guion) está en `src/slides/pitch.ts`.
- Estilos en `src/styles.css`. Escena 3D en `src/formations.ts` y `src/scene.ts`.
- Trabajá en una rama y abrí un pull request contra `main`.
- Si cambiás un guion, regenerá `GUIONES.md` o avisá para regenerarlo.
