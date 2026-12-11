import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import gsap from 'gsap';
import { C, FORMATIONS, N, type StateColor, type V3 } from './formations';

/**
 * La escena única que vive detrás de todos los slides (el enfoque del sitio de
 * Sodium: un solo lienzo de three.js, cámara que viaja y vidrio que refracta).
 *
 *  - 700 partículas, una por organización del dataset, que cambian de formación.
 *  - El cristal: un turno. Su núcleo toma el color del estado.
 *  - La traza: la sesión de laboratorio, que se puede cortar.
 */
export interface SceneSpec {
  /** Formación y paso. */
  f: string;
  k?: number;
  cam: V3;
  look?: V3;
  /**
   * Cristal: posición, escala y color de estado. Sin `cr`, se esconde.
   * `dark` lo cambia por el tetraedro de vidrio con materia oscura adentro:
   * lo que todavía no se sabe de ese turno.
   */
  cr?: { p: V3; s: number; c: StateColor; dark?: boolean };
  /** Prisma de vidrio que dispersa la luz: posición y escala. Sin `pr`, se esconde. */
  pr?: { p: V3; s: number };
  /**
   * Vidrio sobre haces de luz: `beams` (0 a 1) enciende franjas diagonales en el
   * cielo, del color del estado; `orb` es una esfera de vidrio que las refracta y
   * las abre en colores por el borde.
   */
  glass?: { beams: number; c?: StateColor | V3; orb?: { p: V3; s: number } };
  /** Traza de osciloscopio: cuánto está dibujada (0–1) y dónde se corta (>1 = no se corta). */
  trace?: { draw: number; cut: number; y?: number };
  /** Lugar del slide en el mundo: todo lo anterior es relativo a este punto. */
  at?: V3;
}

const POINTS_VERT = /* glsl */ `
attribute vec3 aFrom;
attribute vec4 aColFrom;
attribute vec4 aColTo;
attribute float aSeed;
uniform float uMix;
uniform float uTime;
uniform float uPx;
uniform vec3 uOrbC;
uniform float uOrbR;
uniform float uPass;
varying vec3 vCol;
varying float vKeep;
void main() {
  float m = clamp((uMix - aSeed * 0.4) / 0.6, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec3 p = mix(aFrom, position, m);
  float arc = sin(m * 3.14159);
  p += arc * vec3(sin(aSeed * 40.0 + uTime), cos(aSeed * 27.0 + uTime * 0.7), sin(aSeed * 13.0)) * 0.9;
  p += 0.05 * vec3(sin(uTime * 0.7 + aSeed * 50.0), cos(uTime * 0.6 + aSeed * 31.0), sin(uTime * 0.5 + aSeed * 17.0));
  vec4 c = mix(aColFrom, aColTo, m);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(3.0, c.a * uPx / -mv.z);
  vCol = c.rgb * (1.0 + arc * 0.5);
  /* Con la esfera de vidrio: lo que queda detrás de su centro y dentro de su silueta no se dibuja directo,
     se ve refractado a través del vidrio (pasada uPass = 1, que solo dibuja lo de atrás). */
  vKeep = 1.0;
  if (uOrbR > 0.0) {
    vec3 wp = (modelMatrix * vec4(p, 1.0)).xyz;
    vec3 toC = uOrbC - cameraPosition;
    vec3 dir = normalize(wp - cameraPosition);
    bool behind = dot(wp - uOrbC, normalize(toC)) > 0.0;
    bool inside = length(cross(toC, dir)) < uOrbR;
    vKeep = uPass > 0.5 ? (behind ? 1.0 : 0.0) : (behind && inside ? 0.0 : 1.0);
  } else if (uPass > 0.5) vKeep = 0.0;
}`;

const POINTS_FRAG = /* glsl */ `
uniform float uProjector;
varying vec3 vCol;
varying float vKeep;
void main() {
  if (vKeep < 0.5) discard;
  /* Tinta sobre papel: lo que en la paleta es brillante acá es oscuro y presente; lo tenue, gris claro. */
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.36, d);
  if (a < 0.01) discard;
  float L = max(vCol.r, max(vCol.g, vCol.b));
  float sat = (L - min(vCol.r, min(vCol.g, vCol.b))) / max(L, 1e-3);
  vec3 hue = vCol / max(L, 1e-3) * mix(0.5, 0.42, uProjector);
  vec3 ink = mix(vec3(0.06, 0.065, 0.08), hue, smoothstep(0.35, 0.6, sat));
  float prom = clamp(L * mix(1.3, 1.45, uProjector), mix(0.18, 0.24, uProjector), 1.0);
  gl_FragColor = vec4(pow(ink, vec3(2.2)), a * prom);
}`;

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/** Los haces de luz como función de la dirección: los usan el cielo y el vidrio. */
const BEAMS_GLSL = /* glsl */ `
uniform float uBeams;
uniform float uTime;
uniform vec3 uBeamCol;
/* Colores en sRGB; cada shader convierte a lineal al final. */
vec3 paperCol(vec3 d) { return mix(vec3(0.885, 0.885, 0.87), vec3(0.935, 0.935, 0.92), smoothstep(-0.6, 0.8, d.y)); }
float beamAmt(vec3 d, float soft) {
  /* Proyección sobre un plano lejano: los haces quedan rectos, como luz de neón detrás del vidrio. */
  float front = smoothstep(0.15, -0.35, d.z);
  vec2 q = d.xy / max(-d.z, 0.35);
  float u = dot(q, normalize(vec2(1.0, 0.62))) * 5.2 - uTime * 0.09;
  float id = floor(u);
  float f = fract(u);
  float r1 = fract(sin(id * 12.9898) * 43758.5);
  float r2 = fract(sin(id * 78.233) * 9631.7);
  float w = min(0.48, (0.05 + 0.08 * r1) * soft);
  float x = abs(f - 0.5) / w;
  float band = exp(-x * x * 1.6);
  float hot = exp(-x * x * 9.0);
  float lit = step(0.12, r2) * (0.5 + 0.5 * r2) * front;
  return clamp((band * 0.9 + hot * 0.4) * lit / sqrt(soft), 0.0, 1.0);
}
vec3 beamField(vec3 d, float soft) { return mix(paperCol(d), uBeamCol, beamAmt(d, soft)); }`;

/**
 * Vidrio analítico: refracta el rayo de vista contra la esfera (entrada y
 * salida) y evalúa los haces en la dirección que sale, con un índice distinto
 * por canal. De ahí los flecos de color en el borde.
 */
const GLASS_VERT = /* glsl */ `
varying vec3 vWorld;
varying vec3 vN;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const GLASS_FRAG = /* glsl */ `
${BEAMS_GLSL}
uniform vec3 uCenter;
uniform float uRadius;
uniform float uSphere;
uniform float uOpacity;
uniform float uBend;
uniform sampler2D tPts;
uniform float uPtsOn;
uniform mat4 uVP;
uniform vec2 uRes;
varying vec3 vWorld;
varying vec3 vN;
vec2 toScreen(vec3 q) {
  vec4 c = uVP * vec4(q, 1.0);
  return c.xy / c.w * 0.5 + 0.5;
}
vec3 through(vec3 v, vec3 n, float ior) {
  vec3 r1 = refract(v, n, 1.0 / ior);
  if (uSphere < 0.5) return r1;
  float t = -2.0 * uRadius * dot(r1, n);
  vec3 p2 = vWorld + r1 * t;
  vec3 n2 = normalize(p2 - uCenter);
  vec3 r2 = refract(r1, -n2, ior);
  r2 = dot(r2, r2) < 1e-4 ? reflect(r1, -n2) : r2;
  /* Lente suave: una esfera real es un ojo de pez; mezclada con el rayo directo se lee como vidrio grueso. */
  float edge = 1.0 - abs(dot(v, n));
  return normalize(mix(v, r2, uBend * (1.0 - edge * edge * 0.75)));
}
void main() {
  vec3 v = normalize(vWorld - cameraPosition);
  vec3 n = normalize(uSphere > 0.5 ? vWorld - uCenter : vN);
  if (dot(n, v) > 0.0) n = -n;
  float rim = pow(1.0 - abs(dot(v, n)), 2.0);
  /* Dispersión: cada canal ve las franjas con otro índice, y en el borde se separan en colores. */
  float spread = 0.012 + 0.07 * rim;
  float soft = 1.3 + rim * 2.0;
  vec3 dG = through(v, n, 1.47);
  float aR = beamAmt(through(v, n, 1.47 - spread), soft) * uBeams;
  float aG = beamAmt(dG, soft) * uBeams;
  float aB = beamAmt(through(v, n, 1.47 + spread), soft) * uBeams;
  vec3 base = paperCol(dG);
  vec3 col = vec3(mix(base.r, uBeamCol.r, aR), mix(base.g, uBeamCol.g, aG), mix(base.b, uBeamCol.b, aB));
  vec3 r = reflect(v, n);
  float fres = 0.04 + 0.96 * pow(1.0 - abs(dot(v, n)), 5.0);
  col = mix(col, mix(paperCol(r), uBeamCol, beamAmt(r, 1.4) * uBeams), fres * 0.8);
  /* Sobre papel el vidrio se lee por el borde oscuro y el brillo. */
  col *= 1.0 - 0.42 * pow(rim, 3.0);
  col += pow(max(dot(r, normalize(vec3(-0.45, 0.6, 0.65))), 0.0), 70.0) * 0.9;
  vec3 lin = pow(clamp(col, 0.0, 1.0), vec3(2.2));
  if (uPtsOn > 0.5) {
    /* Las partículas de atrás, vistas a través del vidrio como por una lente: el centro casi igual,
       el borde comprime lo que hay alrededor; cada canal con su factor, como los haces. */
    vec2 c = toScreen(uCenter) * uRes;
    vec3 side = normalize(cross(uCenter - cameraPosition, vec3(0.0, 1.0, 0.0)));
    float rs = length(toScreen(uCenter + side * uRadius) * uRes - c);
    vec2 d = gl_FragCoord.xy - c;
    float q = clamp(length(d) / rs, 0.0, 1.0);
    float f = 0.82 + 0.75 * q * q;
    float df = 0.05 * q * q;
    vec4 sR = texture2D(tPts, (c + d * (f - df)) / uRes);
    vec4 sG = texture2D(tPts, (c + d * f) / uRes);
    vec4 sB = texture2D(tPts, (c + d * (f + df)) / uRes);
    float k = 1.0 - fres * 0.6;
    lin = lin * (1.0 - vec3(sR.a, sG.a, sB.a) * k) + vec3(sR.r, sG.g, sB.b) * k;
  }
  gl_FragColor = vec4(lin, uOpacity);
}`;

/**
 * Losa de vidrio grueso para las tarjetas: entra por la cara (o el canto
 * redondeado) y sale por la cara trasera, plana. En el centro el rayo sale
 * derecho y el texto se lee; en los cantos se dobla y abre los rayos en colores.
 */
const SLAB_VERT = /* glsl */ `
varying vec3 vWorld;
varying vec3 vN;
varying vec2 vLocal;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vLocal = position.xy;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const SLAB_FRAG = /* glsl */ `
${BEAMS_GLSL}
uniform vec3 uBack;
uniform vec3 uX;
uniform vec3 uY;
uniform vec2 uHalf;
uniform float uRad;
uniform vec4 uTint;
uniform float uSweep;
uniform float uOpacity;
uniform float uProjector;
varying vec3 vWorld;
varying vec3 vN;
varying vec2 vLocal;
vec3 through(vec3 v, vec3 n, float ior) {
  vec3 r1 = refract(v, n, 1.0 / ior);
  vec3 r2 = refract(r1, -uBack, ior);
  return dot(r2, r2) < 1e-4 ? reflect(r1, -uBack) : normalize(r2);
}
void main() {
  vec3 v = normalize(vWorld - cameraPosition);
  /* Normal analítica de una almohada: no depende de la malla, así no hay costuras entre cara y canto.
     En el centro mira de frente; hacia el borde se inclina de a poco hasta ponerse de perfil. */
  vec2 q = vLocal / uHalf;
  vec2 ed2 = max(uHalf - abs(vLocal), 0.0);
  float ed = min(ed2.x, ed2.y);
  /* La curva ocupa una franja fija del borde; el texto vive adentro, en la zona plana. */
  float band = min(uRad * 1.1, min(uHalf.x, uHalf.y) * 0.45);
  float face = smoothstep(0.0, band, ed);
  float rim = 1.0 - face;
  vec2 w8 = vec2(exp(-ed2.x / (band * 0.45)), exp(-ed2.y / (band * 0.45)));
  vec2 od = sign(vLocal) * w8;
  vec3 outW = normalize(uX * od.x + uY * od.y + 1e-5 * uX);
  float th = pow(rim, 1.8) * 1.35;
  vec3 n = normalize(-uBack * cos(th) + outW * sin(th) + (uX * q.x + uY * q.y) * 0.05);
  float spread = 0.024 + 0.12 * rim;
  vec3 dG = through(v, n, 1.5);
  float soft = 1.0 + rim * 2.6;
  float beamScale = uBeams * mix(1.0, 0.55, uProjector);
  float aR = beamAmt(through(v, n, 1.5 - spread), soft) * beamScale;
  float aG = beamAmt(dG, soft) * beamScale;
  float aB = beamAmt(through(v, n, 1.5 + spread), soft) * beamScale;
  vec3 base = paperCol(dG);
  vec3 col = vec3(mix(base.r, uBeamCol.r, aR), mix(base.g, uBeamCol.g, aG), mix(base.b, uBeamCol.b, aB));
  /* Cara plana: vidrio esmerilado alabastro de alto contraste para lectura en proyector. */
  col = mix(col, vec3(0.986, 0.986, 0.98), face * mix(0.66, 0.86, uProjector));
  /* Vidrio teñido: el estado de la tarjeta (rival, regla, confirmada) le da color al cristal. */
  vec3 tint = pow(uTint.rgb, vec3(0.8));
  col *= mix(vec3(1.0), tint, uTint.a * (0.14 + 0.34 * rim));
  vec3 r = reflect(v, n);
  float fres = 0.04 + 0.96 * pow(1.0 - abs(dot(v, n)), 5.0);
  col = mix(col, vec3(1.0), fres * mix(0.45, 0.25, uProjector));
  /* Canto óptico: densidad de borde borosilicato (grafito-cobalto sutil) para que la losa se recorte nítida sobre papel. */
  vec3 edgeInk = mix(vec3(0.74, 0.77, 0.84), tint * 0.72, uTint.a * 0.7);
  col = mix(col, col * edgeInk, pow(rim, 1.55) * mix(0.58, 0.85, uProjector) * (1.0 - fres * 0.45));
  /* Sombra direccional inferior-derecha y filo de luz superior-izquierda: dan volumen físico real. */
  float bevelLit = clamp(dot(normalize(od + vec2(1e-4)), normalize(vec2(-0.6, 0.8))), -1.0, 1.0);
  col *= 1.0 - max(0.0, -bevelLit) * pow(rim, 1.8) * mix(0.22, 0.34, uProjector);
  col += max(0.0, bevelLit) * pow(rim, 2.2) * 0.14;
  col += pow(max(dot(r, normalize(vec3(-0.45, 0.6, 0.65))), 0.0), 42.0) * 0.68;
  /* Filo óptico exterior sutil: asegura contorno legible incluso en proyectores de bajo contraste. */
  float outerLine = smoothstep(0.82, 0.98, rim) * (1.0 - smoothstep(0.98, 1.0, rim));
  col *= 1.0 - outerLine * mix(0.16, 0.3, uProjector);
  /* Destello de llegada: una franja diagonal de luz cruza la tarjeta, con borde prismático. */
  if (uSweep > 0.0 && uSweep < 1.0) {
    float d = (q.x * 0.8 - q.y * 0.6) - mix(-1.8, 1.8, uSweep);
    float band = exp(-d * d * 14.0);
    col += vec3(exp(-pow(d + 0.06, 2.0) * 30.0), exp(-d * d * 30.0), exp(-pow(d - 0.06, 2.0) * 30.0)) * 0.2 + band * 0.22;
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), uOpacity);
}`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uAccent;
uniform float uProjector;
${BEAMS_GLSL}
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  vec3 col = mix(paperCol(d), vec3(0.955, 0.955, 0.945), uProjector * 0.7);
  vec2 uv = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1.0, 1.0))) * 8.0;
  vec2 g = abs(fract(uv) - 0.5);
  float line = smoothstep(0.482, 0.5, max(g.x, g.y));
  col = mix(col, vec3(0.07), line * 0.035 * (1.0 - uBeams * 0.8) * (1.0 - uProjector * 0.5));
  /* Franjas diagonales que se deslizan. El fondo es opaco, así que el vidrio las refracta. */
  if (uBeams > 0.001) col = mix(col, uBeamCol, beamAmt(d, 1.0) * uBeams * mix(1.0, 0.55, uProjector));
  gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
}`;

const TRACE_VERT = /* glsl */ `
uniform float uTime;
uniform float uCut;
varying float vX;
varying float vV;
float wave(float x, float t) {
  return sin(x * 2.6 + t * 3.2) * 0.62 + sin(x * 6.1 - t * 5.0) * 0.2 + sin(x * 13.0 + t * 9.0) * 0.06;
}
void main() {
  vX = uv.x;
  vV = uv.y;
  float alive = 1.0 - smoothstep(uCut - 0.012, uCut + 0.012, uv.x);
  float burst = exp(-pow((uv.x - uCut) * 26.0, 2.0)) * step(uCut, 1.0);
  vec3 p = position;
  p.y += wave(position.x, uTime) * alive;
  p.y += burst * sin(position.x * 90.0 + uTime * 40.0) * 0.5;
  p.y += (1.0 - alive) * sin(position.x * 60.0 + uTime * 30.0) * 0.012;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const TRACE_FRAG = /* glsl */ `
uniform float uDraw;
uniform float uCut;
uniform vec3 uColor;
varying float vX;
varying float vV;
void main() {
  if (vX > uDraw) discard;
  float a = 1.0 - smoothstep(0.22, 0.34, abs(vV - 0.5));
  float dead = smoothstep(uCut - 0.012, uCut + 0.012, vX);
  vec3 col = mix(vec3(0.07, 0.075, 0.085), vec3(0.82, 0.12, 0.08), dead);
  gl_FragColor = vec4(pow(col, vec3(2.2)), a);
}`;

/* Piso: una grilla de tinta que se desvanece con la distancia. Da escala y paralaje al viajar. */
const FLOOR_VERT = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FLOOR_FRAG = /* glsl */ `
varying vec3 vW;
float grid(vec2 p, float s, float w) {
  vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s);
  return 1.0 - min(min(g.x, g.y) / w, 1.0);
}
void main() {
  float d = distance(vW.xz, cameraPosition.xz);
  float fade = exp(-d * 0.018);
  float a = max(grid(vW.xz, 4.0, 1.0) * 0.22, grid(vW.xz, 20.0, 1.6) * 0.42) * fade;
  gl_FragColor = vec4(pow(vec3(0.07, 0.075, 0.085), vec3(2.2)), a);
}`;

export function createScene(canvas: HTMLCanvasElement) {
  const low = new URLSearchParams(location.search).has('lite');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 1.5));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 200);
  const camPos = new THREE.Vector3(0, 0, 14);
  const camLook = new THREE.Vector3(0, 0, 0);
  /** Dónde está el slide actual en el mundo. */
  const A = new THREE.Vector3();

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;

  /* Cielo: opaco, para que el cristal lo refracte. */
  const uProjector = { value: 0 };
  const skyU = { uAccent: { value: new THREE.Color(0.3, 0.6, 1) }, uBeams: { value: 0 }, uTime: { value: 0 }, uBeamCol: { value: new THREE.Color(0.11, 0.23, 1) }, uProjector };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(90, 48, 32),
    new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: skyU, side: THREE.BackSide, depthWrite: false }),
  );
  sky.renderOrder = -10;
  scene.add(sky);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({ vertexShader: FLOOR_VERT, fragmentShader: FLOOR_FRAG, transparent: true, depthWrite: false }),
  );
  floor.position.set(200, -7.5, -150);
  floor.renderOrder = -6;
  scene.add(floor);

  /* ── Partículas ── */
  const to = new Float32Array(N * 3);
  const from = new Float32Array(N * 3);
  const colTo = new Float32Array(N * 4);
  const colFrom = new Float32Array(N * 4);
  const seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = Math.sin(i * 91.7) * 43758.5453;
    seed[i] = x - Math.floor(x);
  }
  const geo = new THREE.BufferGeometry();
  const aTo = new THREE.BufferAttribute(to, 3);
  const aFrom = new THREE.BufferAttribute(from, 3);
  const aColTo = new THREE.BufferAttribute(colTo, 4);
  const aColFrom = new THREE.BufferAttribute(colFrom, 4);
  geo.setAttribute('position', aTo);
  geo.setAttribute('aFrom', aFrom);
  geo.setAttribute('aColTo', aColTo);
  geo.setAttribute('aColFrom', aColFrom);
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const pU = { uMix: { value: 1 }, uTime: { value: 0 }, uPx: { value: 60 }, uProjector, uOrbC: { value: new THREE.Vector3() }, uOrbR: { value: 0 }, uPass: { value: 0 } };
  const points = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      vertexShader: POINTS_VERT, fragmentShader: POINTS_FRAG, uniforms: pU,
      blending: THREE.NormalBlending, depthWrite: false, depthTest: false, transparent: true,
    }),
  );
  points.frustumCulled = false;
  scene.add(points);
  /* Copia de las partículas que solo dibuja las que quedan detrás de la esfera, en una textura aparte que el vidrio refracta. */
  const ptsBehind = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      vertexShader: POINTS_VERT, fragmentShader: POINTS_FRAG, uniforms: { ...pU, uPass: { value: 1 } },
      blending: THREE.NormalBlending, depthWrite: false, depthTest: false, transparent: true,
    }),
  );
  ptsBehind.frustumCulled = false;
  const ptsScene = new THREE.Scene();
  ptsScene.add(ptsBehind);
  const ptsRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const clearTmp = new THREE.Color();

  let formKey = '';
  function setFormation(name: string, k: number, instant: boolean) {
    const key = `${name}:${k}:${A.x},${A.y},${A.z}`;
    if (key === formKey) return;
    formKey = key;
    const mix = pU.uMix.value;
    /* Lo que se ve ahora pasa a ser el punto de partida. */
    for (let i = 0; i < N; i++) {
      let m = Math.min(1, Math.max(0, (mix - seed[i] * 0.4) / 0.6));
      m = m * m * (3 - 2 * m);
      for (let a = 0; a < 3; a++) from[i * 3 + a] += (to[i * 3 + a] - from[i * 3 + a]) * m;
      for (let a = 0; a < 4; a++) colFrom[i * 4 + a] += (colTo[i * 4 + a] - colFrom[i * 4 + a]) * m;
    }
    (FORMATIONS[name] ?? FORMATIONS.ring)(k, (i, x, y, z, c, s = 1) => {
      to[i * 3] = x + A.x; to[i * 3 + 1] = y + A.y; to[i * 3 + 2] = z + A.z;
      colTo[i * 4] = c[0]; colTo[i * 4 + 1] = c[1]; colTo[i * 4 + 2] = c[2]; colTo[i * 4 + 3] = s;
    });
    aTo.needsUpdate = aFrom.needsUpdate = aColTo.needsUpdate = aColFrom.needsUpdate = true;
    gsap.killTweensOf(pU.uMix);
    if (instant) pU.uMix.value = 1;
    else gsap.fromTo(pU.uMix, { value: 0 }, { value: 1, duration: 2.4, ease: 'power2.inOut' });
  }

  /* Polvo de fondo, para que el viaje de la cámara tenga paralaje. */
  const dustPos = new Float32Array(2600 * 3);
  for (let i = 0; i < 2600; i++) {
    const r = (n: number) => { const x = Math.sin(i * 7.13 + n * 3.7) * 9631.7; return x - Math.floor(x); };
    dustPos[i * 3] = (r(1) - 0.5) * 70;
    dustPos[i * 3 + 1] = (r(2) - 0.5) * 34;
    dustPos[i * 3 + 2] = 8 - r(3) * 70;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.08, color: new THREE.Color('#2b2d33'), opacity: 0.32, depthWrite: false, transparent: true,
  });
  scene.add(new THREE.Points(dustGeo, dustMat));

  /* ── El cristal: un turno ── */
  const crystal = new THREE.Group();
  const shell = new THREE.IcosahedronGeometry(1, 0);
  const glass = new THREE.MeshPhysicalMaterial({
    transmission: 1, thickness: 1.5, ior: 1.52, roughness: 0.04, metalness: 0, dispersion: 6,
    iridescence: 0.6, iridescenceIOR: 1.3, clearcoat: 1, clearcoatRoughness: 0.05, flatShading: true,
    attenuationColor: new THREE.Color(1, 1, 1), attenuationDistance: 2.6, envMapIntensity: 1,
  });
  const icoG = new THREE.Group();
  crystal.add(icoG);
  icoG.add(new THREE.Mesh(shell, glass));
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(shell),
    new THREE.LineBasicMaterial({ color: new THREE.Color('#111215'), transparent: true, opacity: 0.55 }),
  );
  icoG.add(edges);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x111215 });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), coreMat);
  icoG.add(core);

  /* ── La variante oscura (piezas del sitio de Sodium): tetraedro de vidrio y,
     adentro, un orbe líquido casi negro cuyo borde toma el color del estado. ── */
  const darkG = new THREE.Group();
  crystal.add(darkG);
  const tetraGeo = new THREE.TetrahedronGeometry(1.25, 0);
  tetraGeo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 1, 0)));
  const tetraMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0.9, 0.94, 1), metalness: 0, roughness: 0.08, transmission: 1, thickness: 1.1, ior: 1.45,
    dispersion: low ? 0 : 6, attenuationColor: new THREE.Color(0.75, 0.85, 0.96), attenuationDistance: 4,
    specularIntensity: 1, envMapIntensity: 3.6, flatShading: true,
  });
  const edgeGlow = new THREE.LineBasicMaterial({ color: new THREE.Color('#111215'), transparent: true, opacity: 0.8, depthWrite: false });
  const tetra = new THREE.Mesh(tetraGeo, tetraMat);
  tetra.add(new THREE.LineSegments(new THREE.EdgesGeometry(tetraGeo), edgeGlow));
  const orbRim = { value: new THREE.Color(0.22, 0.48, 0.95) };
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0.008, 0.009, 0.012), metalness: 0.2, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.2,
  });
  /* Deformación líquida y borde frío en GPU (cero cómputo de vértices en CPU por cuadro). */
  orbMat.onBeforeCompile = (shader) => {
    shader.uniforms.uRim = orbRim;
    shader.uniforms.uOrbTime = pU.uTime;
    shader.vertexShader =
      `uniform float uOrbTime;
      float orbDisp(vec3 p, float t) {
        return 1.0 + 0.11 * sin(p.x * 3.1 + t * 1.3) * sin(p.y * 2.7 - t * 1.1)
          + 0.07 * sin(p.z * 4.3 + t * 1.7 + p.x * 2.0)
          + 0.04 * sin((p.x + p.y + p.z) * 6.0 - t * 2.2);
      }\n` +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>
          float _e = 0.02;
          vec3 _p0 = normalize(position);
          vec3 _t1 = normalize(abs(_p0.y) < 0.9 ? cross(_p0, vec3(0.0, 1.0, 0.0)) : cross(_p0, vec3(1.0, 0.0, 0.0)));
          vec3 _t2 = cross(_p0, _t1);
          vec3 _q0 = position * orbDisp(position, uOrbTime);
          vec3 _p1 = normalize(position + _t1 * _e);
          vec3 _p2 = normalize(position + _t2 * _e);
          vec3 _q1 = _p1 * orbDisp(_p1, uOrbTime);
          vec3 _q2 = _p2 * orbDisp(_p2, uOrbTime);
          objectNormal = normalize(cross(_q1 - _q0, _q2 - _q0));`,
        )
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed = position * orbDisp(position, uOrbTime);`,
        );
    shader.fragmentShader = 'uniform vec3 uRim;\n' + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      float orbFres = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4);
      totalEmissiveRadiance += uRim * orbFres * 0.65;`,
    );
  };
  const icoSrc = new THREE.IcosahedronGeometry(1, low ? 5 : 8);
  icoSrc.deleteAttribute('uv');
  icoSrc.deleteAttribute('normal');
  const orbGeo = mergeVertices(icoSrc);
  icoSrc.dispose();
  orbGeo.computeVertexNormals();
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.scale.setScalar(0.33);
  darkG.add(tetra, orb);
  darkG.scale.setScalar(0.0001);

  /* ── El prisma: una pieza de vidrio que abre la luz en colores. ── */
  const prismShape = new THREE.Shape();
  [90, 210, 330].forEach((deg, i) => {
    const a = (deg * Math.PI) / 180;
    if (i === 0) prismShape.moveTo(Math.cos(a) * 0.91, Math.sin(a) * 0.91);
    else prismShape.lineTo(Math.cos(a) * 0.91, Math.sin(a) * 0.91);
  });
  prismShape.closePath();
  /* Sin bisel: los triángulos degenerados del bisel daban normales NaN y el bloom lo esparcía por toda la pantalla. */
  const prismGeo = new THREE.ExtrudeGeometry(prismShape, { depth: 0.9, bevelEnabled: false });
  prismGeo.translate(0, 0, -0.45);
  /* El prisma usa el mismo vidrio que la burbuja, sin la salida esférica: abre los rayos en colores. */
  const prismU = { uBeams: skyU.uBeams, uTime: skyU.uTime, uBeamCol: skyU.uBeamCol, uCenter: { value: new THREE.Vector3() }, uRadius: { value: 1 }, uSphere: { value: 0 }, uOpacity: { value: 1 }, uBend: { value: 1 }, tPts: { value: null }, uPtsOn: { value: 0 }, uVP: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2(1, 1) } };
  const prism = new THREE.Mesh(prismGeo.toNonIndexed(), new THREE.ShaderMaterial({ vertexShader: GLASS_VERT, fragmentShader: GLASS_FRAG, uniforms: prismU }));
  prism.geometry.computeVertexNormals();
  prism.add(new THREE.LineSegments(new THREE.EdgesGeometry(prismGeo, 30), edgeGlow));
  prism.visible = false;
  scene.add(prism);
  const prS = { v: 0 };

  /* ── La esfera de vidrio: refracción con dispersión sobre los haces. ── */
  const orbU = {
    uBeams: skyU.uBeams, uTime: skyU.uTime, uBeamCol: skyU.uBeamCol,
    uCenter: { value: new THREE.Vector3() }, uRadius: { value: 1 }, uSphere: { value: 1 }, uOpacity: { value: 1 }, uBend: { value: 0.75 },
    tPts: { value: ptsRT.texture }, uPtsOn: { value: 1 }, uVP: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2(1, 1) },
  };
  const orbGlassMat = new THREE.ShaderMaterial({ vertexShader: GLASS_VERT, fragmentShader: GLASS_FRAG, uniforms: orbU });
  const glassOrb = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), orbGlassMat);
  glassOrb.visible = false;
  scene.add(glassOrb);

  /* ── Tarjetas de vidrio: losas alineadas con las tarjetas HTML de cada panel. ── */
  const slabGeo = new Map<string, THREE.BufferGeometry>();
  const slabPool: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];
  /* Losa gruesa con cantos de media caña: radio = medio espesor, el borde es un tubo como el de la burbuja. */
  const SLAB_DEPTH = 96;
  function slabMesh(i: number) {
    while (slabPool.length <= i) {
      const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
        vertexShader: SLAB_VERT, fragmentShader: SLAB_FRAG, transparent: true, depthWrite: false,
        uniforms: {
          uBeams: skyU.uBeams, uTime: skyU.uTime, uBeamCol: skyU.uBeamCol, uProjector, uBack: { value: new THREE.Vector3() },
          uX: { value: new THREE.Vector3() }, uY: { value: new THREE.Vector3() }, uHalf: { value: new THREE.Vector2(1, 1) }, uRad: { value: 30 }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uSweep: { value: 0 }, uOpacity: { value: 1 },
        },
      }));
      m.matrixAutoUpdate = false;
      m.renderOrder = 2;
      m.visible = false;
      scene.add(m);
      slabPool.push(m);
    }
    return slabPool[i];
  }
  const sX = new THREE.Vector3(), sY = new THREE.Vector3(), sZ = new THREE.Vector3(), sP = new THREE.Vector3();
  const sNX = new THREE.Vector3(), sNY = new THREE.Vector3(), sSc = new THREE.Vector3();
  /**
   * `frame`: esquinas del panel en el mundo. Cada tarjeta: rectángulo en px del
   * panel (1920×1080), radio de esquina y opacidad.
   */
  function setSlabs(list: { frame: THREE.Vector3[]; x: number; y: number; w: number; h: number; r: number; o: number; k: number; sw: number; t: number[] }[]) {
    list.forEach((c, i) => {
      const m = slabMesh(i);
      const [tl, tr, , bl] = c.frame;
      sX.subVectors(tr, tl).divideScalar(1920);
      sY.subVectors(bl, tl).divideScalar(1080);
      const px = sX.length();
      const w = Math.round(c.w), h = Math.round(c.h);
      const rad = Math.min(Math.max(c.r, 46), w / 2 - 1, h / 2 - 1, SLAB_DEPTH / 2 - 0.5);
      const key = `${w}x${h}x${Math.round(c.r)}`;
      let g = slabGeo.get(key);
      if (!g) {
        if (slabGeo.size > 64) {
          const oldest = slabGeo.keys().next().value;
          if (oldest) { slabGeo.get(oldest)?.dispose(); slabGeo.delete(oldest); }
        }
        g = new RoundedBoxGeometry(w, h, SLAB_DEPTH, 10, rad);
        slabGeo.set(key, g);
      }
      m.geometry = g;
      sP.copy(tl).addScaledVector(sX, c.x + c.w / 2).addScaledVector(sY, c.y + c.h / 2);
      sNX.copy(sX).normalize();
      sNY.copy(sY).normalize().negate();
      sZ.crossVectors(sNX, sNY).normalize();
      sP.addScaledVector(sZ, (-SLAB_DEPTH / 2) * px);
      const ks = px * c.k;
      m.matrix.makeBasis(sNX, sNY, sZ).scale(sSc.set(ks, ks, ks)).setPosition(sP);
      m.matrixWorldNeedsUpdate = true;
      m.material.uniforms.uBack.value.copy(sZ).negate();
      m.material.uniforms.uX.value.copy(sNX);
      m.material.uniforms.uY.value.copy(sNY);
      m.material.uniforms.uHalf.value.set(w / 2, h / 2);
      m.material.uniforms.uRad.value = rad;
      m.material.uniforms.uOpacity.value = c.o;
      m.material.uniforms.uTint.value.fromArray(c.t);
      m.material.uniforms.uSweep.value = c.sw;
      m.visible = c.o > 0.01;
    });
    for (let i = list.length; i < slabPool.length; i++) slabPool[i].visible = false;
  }
  const goS = { v: 0 };
  function setGlass(g: SceneSpec['glass'], instant: boolean) {
    const beamColor = g?.c ? new THREE.Color(...((typeof g.c === 'string' ? C[g.c] : g.c) as V3)) : null;
    if (beamColor) gsap.to(skyU.uBeamCol.value, { r: beamColor.r, g: beamColor.g, b: beamColor.b, duration: instant ? 0 : 0.8 });
    gsap.killTweensOf([skyU.uBeams, goS, glassOrb.position]);
    const d = instant ? 0 : 1.6;
    gsap.to(skyU.uBeams, { value: g?.beams ?? 0, duration: d, ease: 'power2.inOut' });
    const o = g?.orb;
    if (!o) {
      gsap.to(goS, { v: 0, duration: instant ? 0 : 0.7, ease: 'power2.in' });
      return;
    }
    if (goS.v < 0.01) glassOrb.position.set(o.p[0] + A.x, o.p[1] - 1.2 + A.y, o.p[2] + A.z);
    gsap.to(glassOrb.position, { x: o.p[0] + A.x, y: o.p[1] + A.y, z: o.p[2] + A.z, duration: d * 1.2, ease: 'power3.out' });
    gsap.to(goS, { v: o.s, duration: d, ease: 'expo.out' });
  }
  function setPrism(pr: SceneSpec['pr'], instant: boolean) {
    gsap.killTweensOf([prism.position, prS]);
    if (!pr) {
      gsap.to(prS, { v: 0, duration: instant ? 0 : 0.6, ease: 'power2.in' });
      return;
    }
    if (prS.v < 0.01) prism.position.set(pr.p[0] + A.x, pr.p[1] + A.y, pr.p[2] + A.z);
    gsap.to(prism.position, { x: pr.p[0] + A.x, y: pr.p[1] + A.y, z: pr.p[2] + A.z, duration: instant ? 0 : 1.7, ease: 'power3.inOut' });
    gsap.to(prS, { v: pr.s, duration: instant ? 0 : 1.4, ease: 'expo.out' });
  }
  const glow = new THREE.PointLight(0xffffff, 2.5, 10, 1.8);
  crystal.add(glow);
  crystal.scale.setScalar(0.0001);
  crystal.visible = false;
  scene.add(crystal);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-4, 6, 8);
  scene.add(key);

  const tint = new THREE.Color(...(C.bone as V3));
  const crS = { v: 0 };
  const darkMix = { v: 0 };
  const qWant = new THREE.Quaternion();
  const eWant = new THREE.Euler();
  function setCrystal(cr: SceneSpec['cr'], instant: boolean) {
    const d = instant ? 0 : 1.4;
    gsap.killTweensOf([crystal.position, tint, crS]);
    if (!cr) {
      gsap.to(crS, { v: 0, duration: instant ? 0 : 0.6, ease: 'power2.in' });
      return;
    }
    crystal.visible = true;
    const c = C[cr.c];
    gsap.to(crystal.position, { x: cr.p[0] + A.x, y: cr.p[1] + A.y, z: cr.p[2] + A.z, duration: d * 1.5, ease: 'power3.inOut' });
    if (crS.v < 0.01) crystal.position.set(cr.p[0] + A.x, cr.p[1] + A.y, cr.p[2] + A.z);
    gsap.to(crS, { v: cr.s, duration: d, ease: 'expo.out' });
    gsap.to(tint, { r: c[0], g: c[1], b: c[2], duration: instant ? 0 : 0.9, ease: 'power2.out' });
    gsap.to(darkMix, { v: cr.dark ? 1 : 0, duration: instant ? 0 : 1.1, ease: 'power3.inOut', overwrite: true });
  }

  /* ── La traza: la sesión de laboratorio ── */
  const tU = { uTime: pU.uTime, uCut: { value: 1.5 }, uDraw: { value: 0 }, uColor: { value: new THREE.Color(0.35, 0.9, 1) } };
  const trace = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 0.22, 900, 1),
    new THREE.ShaderMaterial({
      vertexShader: TRACE_VERT, fragmentShader: TRACE_FRAG, uniforms: tU,
      blending: THREE.NormalBlending, depthWrite: false, depthTest: false, transparent: true, side: THREE.DoubleSide,
    }),
  );
  trace.frustumCulled = false;
  scene.add(trace);
  function setTrace(t: SceneSpec['trace'], instant: boolean) {
    gsap.killTweensOf([tU.uDraw, tU.uCut, trace.position]);
    if (!t) {
      gsap.to(tU.uDraw, { value: 0, duration: instant ? 0 : 0.5 });
      return;
    }
    if (tU.uDraw.value < 0.01 || instant) trace.position.set(A.x, (t.y ?? 0) + A.y, A.z);
    else gsap.to(trace.position, { x: A.x, y: (t.y ?? 0) + A.y, z: A.z, duration: 1.6, ease: 'power3.inOut' });
    gsap.to(tU.uDraw, { value: t.draw, duration: instant ? 0 : 2.4, ease: 'power1.inOut' });
    if (t.cut < 1 && tU.uCut.value > 1) tU.uCut.value = t.cut; // el corte es seco, no se anima
    else gsap.to(tU.uCut, { value: t.cut, duration: instant ? 0 : 1.6, ease: 'power2.inOut' });
  }

  /* ── Posproceso ── */
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: low ? 0 : 4 }));
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());

  let vw = 1;
  let vh = 1;
  function resize(w: number, h: number) {
    vw = w;
    vh = h;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    const pr = renderer.getPixelRatio();
    ptsRT.setSize(Math.round(w * pr), Math.round(h * pr));
    orbU.uRes.value.set(Math.round(w * pr), Math.round(h * pr));
    const aspect = w / h;
    camera.aspect = aspect;
    /* El encuadre 16:9 del escenario siempre entra completo. */
    const v = THREE.MathUtils.degToRad(38);
    camera.fov = aspect >= 16 / 9 ? 38 : THREE.MathUtils.radToDeg(2 * Math.atan((Math.tan(v / 2) * (16 / 9)) / aspect));
    camera.updateProjectionMatrix();
    pU.uPx.value = h * renderer.getPixelRatio() * 0.15;
  }

  /* Vuelo de cámara: una curva que se abre hacia atrás y hacia arriba, más larga cuanto más lejos. */
  const fl = { u: 1 };
  let flightFar = false;
  const f0 = { p: new THREE.Vector3(), l: new THREE.Vector3() };
  const f1 = { p: new THREE.Vector3(), l: new THREE.Vector3() };
  const ctrl = { p: new THREE.Vector3(), l: new THREE.Vector3() };
  const bez = (a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, u: number, out: THREE.Vector3) =>
    out.set(0, 0, 0).addScaledVector(a, (1 - u) * (1 - u)).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(b, u * u);

  function apply(spec: SceneSpec, instant = false) {
    const at = spec.at ?? [0, 0, 0];
    A.set(at[0], at[1], at[2]);
    setFormation(spec.f, spec.k ?? 0, instant);
    setCrystal(spec.cr, instant);
    setPrism(spec.pr, instant);
    /* Los rayos quedan siempre encendidos, suaves: son lo que el vidrio distorsiona. */
    setGlass(spec.glass ?? { beams: 0.55 }, instant);
    setTrace(spec.trace, instant);
    const look = spec.look ?? [spec.cam[0] * 0.2, 0, 0];
    gsap.killTweensOf(fl);
    f0.p.copy(camPos);
    f0.l.copy(camLook);
    f1.p.set(spec.cam[0] + A.x, spec.cam[1] + A.y, spec.cam[2] + A.z);
    f1.l.set(look[0] + A.x, look[1] + A.y, look[2] + A.z);
    if (instant) {
      fl.u = 1;
      camPos.copy(f1.p);
      camLook.copy(f1.l);
      return;
    }
    const dist = f0.p.distanceTo(f1.p);
    const far = dist > 8;
    flightFar = far;
    /* Lejos: se aleja, sube y mira hacia donde va. Cerca: un paneo suave. */
    ctrl.p.lerpVectors(f0.p, f1.p, 0.5).add(new THREE.Vector3(0, far ? Math.min(9, dist * 0.12) : 0, far ? Math.min(22, dist * 0.28) : 0));
    ctrl.l.lerpVectors(f0.l, f1.l, far ? 0.75 : 0.5);
    fl.u = 0;
    gsap.to(fl, {
      u: 1, duration: far ? Math.min(3.4, 2.1 + dist * 0.012) : 2.2, ease: far ? 'power2.inOut' : 'power3.inOut',
      onUpdate: () => {
        bez(f0.p, ctrl.p, f1.p, fl.u, camPos);
        bez(f0.l, ctrl.l, f1.l, fl.u, camLook);
      },
    });
  }

  /** Cartel tipográfico en el espacio: el nombre de un acto o de un hito, enorme y en tinta. */
  function addSign(text: string, pos: V3, opt: { h?: number; alpha?: number; color?: string; rotY?: number; flat?: boolean } = {}) {
    const h = opt.h ?? 6;
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d')!;
    const font = `800 220px "Archivo Variable"`;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: opt.alpha ?? 0.14, depthWrite: false, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    /* `flat`: acostado sobre el piso, se lee al pasar volando por encima. */
    if (opt.flat) mesh.rotation.x = -Math.PI / 2;
    else mesh.rotation.y = opt.rotY ?? 0;
    mesh.renderOrder = -4;
    scene.add(mesh);
    const draw = () => {
      ctx.font = font;
      const w = Math.ceil(ctx.measureText(text).width) + 40;
      cv.width = w;
      cv.height = 260;
      ctx.font = font;
      ctx.fontStretch = 'condensed';
      ctx.fillStyle = opt.color ?? '#111215';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(text, 20, 205);
      tex.needsUpdate = true;
      mesh.scale.set((h * w) / 260, h, 1);
    };
    document.fonts.load(font).then(draw, draw);
  }

  const v = new THREE.Vector3();
  /** Posición en pantalla (px del viewport) de un punto del mundo. */
  function project(x: number, y: number, z: number) {
    v.set(x + A.x, y + A.y, z + A.z).project(camera);
    return { x: (v.x * 0.5 + 0.5) * vw, y: (-v.y * 0.5 + 0.5) * vh, behind: v.z > 1 };
  }

  const clock = new THREE.Clock();
  let lastX = 0;
  let bank = 0;
  const frameListeners: Array<() => void> = [];
  function frame() {
    const t = clock.getElapsedTime();
    pU.uTime.value = t;
    /* Sin balanceo: en reposo el panel del slide coincide píxel a píxel con la pantalla. */
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    /* Se inclina en las curvas, como un avión: según la velocidad lateral. */
    const vx = camPos.x - lastX;
    lastX = camPos.x;
    bank += (THREE.MathUtils.clamp(-vx * 0.06, -0.12, 0.12) - bank) * 0.08;
    camera.rotateZ(bank);
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);

    crystal.scale.setScalar(Math.max(0.0001, crS.v));
    crystal.visible = crS.v > 0.002;
    crystal.rotation.set(t * 0.21, t * 0.33, Math.sin(t * 0.4) * 0.2);
    /* Cristal claro u oscuro: uno se achica mientras el otro crece. */
    const dm = darkMix.v;
    icoG.scale.setScalar(Math.max(0.0001, 1 - dm));
    icoG.visible = dm < 0.995;
    darkG.scale.setScalar(Math.max(0.0001, dm));
    darkG.visible = dm > 0.005;
    glow.intensity = 0.6 * (1 - dm);
    if (darkG.visible) {
      /* Gira por su cuenta, sin heredar el giro del cristal claro. */
      qWant.setFromEuler(eWant.set(0.42 + Math.sin(t * 0.3) * 0.1, t * 0.25, Math.sin(t * 0.2) * 0.08));
      darkG.quaternion.copy(crystal.quaternion).invert().multiply(qWant);
      orbRim.value.setRGB(tint.r * 0.9, tint.g * 0.9, tint.b * 0.9);
    }
    glassOrb.scale.setScalar(Math.max(0.0001, goS.v));
    glassOrb.visible = goS.v > 0.002;
    glassOrb.position.y += Math.sin(t * 0.8) * 0.0015;
    orbU.uCenter.value.copy(glassOrb.position);
    orbU.uRadius.value = glassOrb.scale.x;
    skyU.uTime.value = t;
    prism.scale.setScalar(Math.max(0.0001, prS.v));
    prism.visible = prS.v > 0.002;
    prism.rotation.set(0.35 + Math.sin(t * 0.27) * 0.12, t * 0.3, Math.sin(t * 0.21) * 0.1);
    core.rotation.set(-t * 0.9, t * 0.6, 0);
    core.scale.setScalar(1 + Math.sin(t * 2.4) * 0.08);
    coreMat.color.setRGB(tint.r * 0.32, tint.g * 0.32, tint.b * 0.32);
    glow.color.copy(tint);
    glass.attenuationColor.setRGB(0.55 + tint.r * 0.45, 0.55 + tint.g * 0.45, 0.55 + tint.b * 0.45);
    skyU.uAccent.value.lerp(tint, 0.03);

    /* Las partículas de atrás de la esfera, a su textura; el vidrio las muestra deformadas. */
    pU.uOrbR.value = glassOrb.visible ? glassOrb.scale.x : 0;
    pU.uOrbC.value.copy(glassOrb.position);
    if (glassOrb.visible) {
      camera.updateMatrixWorld();
      orbU.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const cc = renderer.getClearColor(clearTmp);
      const ca = renderer.getClearAlpha();
      renderer.setRenderTarget(ptsRT);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(ptsScene, camera);
      renderer.setRenderTarget(null);
      renderer.setClearColor(cc, ca);
    }
    composer.render();
    for (const fn of frameListeners) fn();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  if (import.meta.env.DEV) (window as unknown as { orbU: typeof orbU }).orbU = orbU;
  /* ── Paneles: el cuadro 16:9 de la pantalla, puesto en el mundo a la distancia del contenido. ── */
  const PANEL_D = 12;
  const restCam = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 200);
  const up = new THREE.Vector3(0, 1, 0);
  /** Las cuatro esquinas (sup. izq., sup. der., inf. der., inf. izq.) del cuadro visto desde `from` mirando a `to`. */
  function frameAt(from: THREE.Vector3, to: THREE.Vector3, roll = 0) {
    const F = to.clone().sub(from).normalize();
    const R = F.clone().cross(up).normalize();
    const U = R.clone().cross(F);
    if (roll) { R.applyAxisAngle(F, roll); U.applyAxisAngle(F, roll); }
    const C = from.clone().addScaledVector(F, PANEL_D);
    const hh = PANEL_D * Math.tan(THREE.MathUtils.degToRad(19));
    const hw = (hh * 16) / 9;
    return [
      C.clone().addScaledVector(R, -hw).addScaledVector(U, hh),
      C.clone().addScaledVector(R, hw).addScaledVector(U, hh),
      C.clone().addScaledVector(R, hw).addScaledVector(U, -hh),
      C.clone().addScaledVector(R, -hw).addScaledVector(U, -hh),
    ];
  }
  /** Cuadro donde está la cámara ahora (para dejar atrás el slide que se va). */
  const frameNow = () => frameAt(camPos, camLook);
  /** Cuadro donde va a quedar la cámara al terminar el vuelo (para el slide que llega). */
  const frameTarget = () => frameAt(f1.p, f1.l);
  const _camDir = new THREE.Vector3();
  const _tmpTo = new THREE.Vector3();
  /** Punto del mundo a píxeles de la ventana, con la cámara real. */
  function toScreen(p: THREE.Vector3) {
    v.copy(p).project(camera);
    camera.getWorldDirection(_camDir);
    const behind = v.z > 1 || _tmpTo.subVectors(p, camera.position).dot(_camDir) < 0.2;
    return { x: (v.x * 0.5 + 0.5) * vw, y: (-v.y * 0.5 + 0.5) * vh, behind };
  }
  /** Como `project`, pero desde donde la cámara va a quedar: para los rótulos del slide que llega. */
  function projectRest(x: number, y: number, z: number) {
    restCam.aspect = camera.aspect;
    restCam.fov = camera.fov;
    restCam.updateProjectionMatrix();
    restCam.position.copy(f1.p);
    restCam.lookAt(f1.l);
    restCam.updateMatrixWorld();
    v.set(x + A.x, y + A.y, z + A.z).project(restCam);
    return { x: (v.x * 0.5 + 0.5) * vw, y: (-v.y * 0.5 + 0.5) * vh, behind: v.z > 1 };
  }
  const flying = () => flightFar && fl.u < 1;

  /** Polvo repartido alrededor de los lugares del recorrido. */
  function scatterDust(anchors: V3[]) {
    const n = dustPos.length / 3;
    for (let i = 0; i < n; i++) {
      const r = (k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
      const a = anchors[Math.floor(r(0) * anchors.length)];
      dustPos[i * 3] = a[0] + (r(1) - 0.5) * 60;
      dustPos[i * 3 + 1] = a[1] + (r(2) - 0.5) * 26;
      dustPos[i * 3 + 2] = a[2] + 6 - r(3) * 60;
    }
    dustGeo.getAttribute('position').needsUpdate = true;
    dustGeo.computeBoundingSphere();
  }
  function setProjector(on: boolean, instant = false) {
    gsap.killTweensOf(uProjector);
    gsap.to(uProjector, { value: on ? 1 : 0, duration: instant ? 0 : 0.45, ease: 'power2.out' });
    dustMat.opacity = on ? 0.12 : 0.32;
  }
  return { apply, resize, project, projectRest, setSlabs, setProjector, toScreen, frameNow, frameTarget, flying, addSign, scatterDust, onFrame: (fn: () => void) => frameListeners.push(fn) };
}
export type Scene3D = ReturnType<typeof createScene>;
