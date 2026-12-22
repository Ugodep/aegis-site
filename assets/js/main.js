import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';
import { toCreasedNormals } from '../vendor/three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from '../vendor/three/addons/environments/RoomEnvironment.js';
import { buildCamera } from './camera.js?v=58';
import { initProof } from './proof.js?v=58';
import { initI18n, getLang, msg, onLang, fmtNum } from './i18n.js?v=58';

/* ------------------------------------------------------------------ */
const HIDE_PARTS = ['body69062', 'body935', 'body27961'];   // pièces du CAD masquées (splitter PoE hors position, optique, plaque)
const TEAM_EMAIL = 'ugo.deproote@student.umons.ac.be';      // ← destinataire du formulaire de contact
/* ------------------------------------------------------------------ */

const GLB_URL = 'assets/boitier.glb?v=14';   // modèle imprimé : jamais modifié

const qs = new URLSearchParams(location.search);
const SNAP = qs.has('snap');
const PERF = qs.has('perf') ? { t: 0, n: 0 } : null;   // ?perf : expose window.__aegis / __perf pour mesurer le coût du rendu
const DBG = (() => { const r = qs.get('rig'); return r ? r.split(',').map(Number) : null; })();   // debug pose : ?rig=px,py,rx,ry,s,lf,fw,bm,al
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const isMobile = () => innerWidth < 900;

initI18n();

/* ============================ SCROLL FLUIDE ============================ */
let lenis = null;
if (window.Lenis && !reduced && !SNAP) lenis = new Lenis({ lerp: .085, wheelMultiplier: .95 });
const scrollY_ = () => (lenis ? lenis.scroll : window.scrollY);

$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  const el = id.length > 1 ? $(id) : null;
  if (!el) return;
  e.preventDefault();
  document.body.classList.remove('menu');
  lenis && lenis.start();
  // acte 3 : on arrive une fois le recul terminé, poste de travail entièrement visible
  const off = el.id === 'preuve' ? (el.offsetHeight - innerHeight) * .72 : 0;
  if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.7, easing: t => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + off, behavior: reduced ? 'auto' : 'smooth' });
}));

/* ============================ SCÈNE 3D ============================ */
const canvas = $('#gl');
const NOFOV = /[?&]nofov/.test(location.search);   // captures de documentation : sans viseur
let renderer, scene, camera, rig, model, fov, camGroup, ledLight, softLight;
// Le modèle est normalisé au chargement (centré en 0,0,0 ; plus grande dimension = NORM mètres).
const NORM = .225;
// éclaté vertical de l'acte 2 (m) : coque +0,068 · carte Pi 5 + radiateur +0,025 · châssis et caméra -0,035
const XV = { body12167: .105, body31097: -.035, camera: -.035, body55189: .008 };
const ENV_I = .45;   // intensité de l'environnement studio (RoomEnvironment + PMREM) : reflets sur radiateur, chanfreins, châssis
const parts = {};
let glOK = false;

// décalage d'éclaté (mm) par pièce ; la caméra suit le châssis et avance un peu pour se montrer
const EX = {
  body12167: [0, 62, 0],  body31097: [0, -64, 0], body55189: [0, -20, 0], body27961: [0, 0, 58],
  body69062: [0, 16, 52], body935: [-54, -6, 0],  body67541: [0, -38, 0], body67406: [0, -44, 0],
  body67177: [0, -42, 0], body55342: [0, -42, 0], body67291: [0, -42, 0], body67583: [0, -42, 0],
  camera: [26, -64, 0]
};
// Palette « studio hardware » fidèle au rendu SolidWorks. L'orange AEGIS est réservé à la LED et au champ de vision.
const MAT = {
  body12167: { color: 0xcfd4dc, roughness: .34, metalness: .22, clearcoat: .25, clearcoatRoughness: .4, envMapIntensity: .6 },   // coque gris clair satiné
  body31097: { color: 0x2b2e35, roughness: .36, metalness: .5, envMapIntensity: .9 },                                                               // châssis, noir graphite anodisé
  body55189: { color: 0x262a31, roughness: .38, metalness: .55, clearcoat: .5, clearcoatRoughness: .28, envMapIntensity: .9 },                      // Raspberry Pi 5 : noir obsidienne satiné
  body67541: { color: 0xd5dae2, roughness: .22, metalness: .9 },                                                                // radiateur aluminium brossé
  body67406: { color: 0x202228, roughness: .4, metalness: .2, emissive: 0xff5a00, emissiveIntensity: 0 }                        // LED d'état
};

const _lp = new THREE.Vector3(), _ld0 = new THREE.Vector3();
// face avant de l'objectif et direction de visée, en coordonnées monde
const lensWorld = out => out.copy(camGroup.userData.lens).applyMatrix4(camGroup.matrixWorld);
const lensDir = out => out.set(1, 0, 0).transformDirection(camGroup.matrixWorld);

// champ de vision : quatre repères d'angle, comme le viseur d'un appareil photo, à quatre centimètres devant l'objectif (traits de 1 px, aucune lueur)
function buildFov(){
  const D = .04, hz = D * Math.tan(.4), hy = D * Math.tan(.28), k = .26, pos = [];
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b]) => {
    const z = a * hz, y = b * hy;
    pos.push(D, y, z, D, y - b * hy * 2 * k, z, D, y, z, D, y, z - a * hz * 2 * k);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xf5f5f7, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  m.frustumCulled = false; m.visible = false;
  return m;
}

function buildScene(gltf){
  model = gltf.scene;
  model.traverse(o => {
    if (!o.isMesh) return;
    o.geometry = toCreasedNormals(o.geometry, .62);
    const def = MAT[o.name] || { color: 0x0f1115, roughness: .35, metalness: .6 };
    o.material = new THREE.MeshPhysicalMaterial({ ...def, envMapIntensity: ENV_I });
    o.userData.ex = new THREE.Vector3(...(EX[o.name] || [0, -30, 0])).multiplyScalar(.001);
    o.geometry.computeBoundingBox();
    o.userData.c = o.geometry.boundingBox.getCenter(new THREE.Vector3());
    parts[o.name] = o;
  });
  HIDE_PARTS.forEach(n => { if (parts[n]) parts[n].visible = false; });
  // normalisation : boîte englobante des pièces visibles → centrée sur l'origine, mise à l'échelle standard (NORM).
  model.position.set(0, 0, 0); model.scale.setScalar(1); model.updateMatrixWorld(true);
  const box = new THREE.Box3();
  Object.values(parts).forEach(m => { if (m.visible) box.union(new THREE.Box3().setFromObject(m)); });
  if (!box.isEmpty()){
    const size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
    const k = NORM / Math.max(size.x, size.y, size.z, 1e-6);
    model.scale.setScalar(k); model.position.copy(ctr).multiplyScalar(-k);
  }
  // caméra infrarouge ajoutée dans le repère du modèle (le GLB lui-même n'est pas modifié)
  camGroup = buildCamera(THREE);
  camGroup.userData.ex = new THREE.Vector3(...EX.camera).multiplyScalar(.001);
  parts.camera = camGroup;
  fov = buildFov(); fov.position.copy(camGroup.userData.lens); camGroup.add(fov);
  model.add(camGroup);
  rig.add(model);
}

function initGL(){
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, .042);
  camera = new THREE.PerspectiveCamera(32, 1, .1, 60);
  camera.position.set(0, 0, 6.5);

  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  // éclairage de studio : une lumière principale, un contre-jour froid pour détacher les arêtes, un léger remplissage. Pas de lumière colorée.
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe7f6, 2.2); rim.position.set(4.5, 1.6, -4); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xdfe7f6, 1.4); rim2.position.set(-4.5, 1.2, -4); scene.add(rim2);
  const fill = new THREE.DirectionalLight(0xffffff, .3); fill.position.set(3, -1.5, 3); scene.add(fill);
  scene.add(new THREE.AmbientLight(0x2a2e36, .45));
  // reflet orange de la LED sur la coque, très court
  ledLight = new THREE.PointLight(0xff5a00, 0, 5, 2); scene.add(ledLight);
  softLight = new THREE.PointLight(0xdfe8ff, 0, 7, 2); scene.add(softLight);

  rig = new THREE.Group(); scene.add(rig);
  resizeGL();
  return true;
}

function resizeGL(){
  if (!renderer) return;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.position.z = camera.aspect < 1 ? 7.4 : 6.5;
  camera.updateProjectionMatrix();
}

/* ============================ KEYFRAMES (scroll → 3D) ============================ */
const S0 = 11;
// lz = plongée dans la lentille · fh = macro sur le radiateur · fw = cadrage sur la LED · ld = LED allumée · lf = coque soulevée · bm = faisceau · al = onde d'alerte
const BASE = { px: 0, py: 0, pz: 0, rx: .5, ry: 3.7, rz: 0, s: 1, ex: 0, al: 0, sc: 0, v: 1, lf: 0, fw: 0, bm: 0, lz: 0, fh: 0, ld: 0, xv: 0, gd: 0 };
// K(section, fraction, desktop, mobile) : le dernier argument ne surcharge que le mobile (< 900 px)
const K = (sec, f, o = {}, mob = {}) => ({ sec, f, ...BASE, ...o, mob });
// Composition : le boîtier n'est jamais derrière le texte (texte à gauche → boîtier à droite, etc.).
const KEYS = [
  // Acte 0 : texte en haut, boîtier 3/4 dans la moitié basse
  K('#hero', .5, { py: -1.0, s: 1.0, rx: .42, ry: 3.78, ld: 1 }, { py: -.95, s: .66 }),
  // Acte 1 : approche continue de l'optique (boîtier à droite), sans palier, qui enchaîne sur l'ouverture
  K('#vision', .02, { px: 1.15, py: -.28, s: 1.2, rx: .36, ry: 4.1, bm: 1, ld: 1 }, { px: 0, py: .7, s: .74 }),
  K('#vision', .45, { lz: 1, px: 1.25, py: -.05, s: 4.0, rx: .14, ry: 4.3, bm: 1, ld: 1 }, { px: 0, py: .78, s: 1.4 }),
  K('#architecture', 0, { xv: .12, px: 1.45, py: -.06, s: 1.4, rx: .34, ry: 3.9, ld: 1 }, { px: 0, py: .8, s: .86 }),
  // Acte 2 : boîtier éclaté dans la moitié droite, texte à gauche
  K('#architecture', .5, { xv: 1, px: 1.6, py: -.1, s: .86, rx: .4, ry: 3.95, rz: -.05, ld: .25 }, { px: 0, py: .62, s: .66 }),
  K('#architecture', .78, { xv: 1, px: 1.6, py: -.1, s: .86, rx: .38, ry: 3.82, rz: -.035, ld: .25 }, { px: 0, py: .62, s: .66 }),
  // Acte 3 (épinglé) : boîtier entier en haut à gauche, lentille tournée vers la droite (vers l'écran), faisceau rasant sur la grille
  K('#preuve', 0, { pin: true, ax: true, px: -1.95, py: .46, s: .6, rx: .3, ry: 5.48, ld: 1, gd: 1 }, { px: -.08, py: 1.52, s: .36 }),
  K('#preuve', 1, { pin: true, ax: true, px: -1.95, py: .46, s: .6, rx: .3, ry: 5.48, ld: 1, gd: 1 }, { px: -.08, py: 1.52, s: .36 }),
  // Acte 4 : au centre de la moitié haute, manipulable à 360°
  K('#boitier', .5, { px: 0, py: .78, s: .95, rx: .6, ry: 3.3 }, { py: 1.0, s: .66 }),
  // le canvas disparaît avant le dossier B2B : le boîtier ne passe jamais derrière le titre
  K('#boitier', .72, { px: 0, py: .78, s: .95, rx: .6, ry: 3.3, v: 0 }, { py: 1.0, s: .66 }),
];
const PROPS = ['px', 'py', 'pz', 'rx', 'ry', 'rz', 's', 'ex', 'al', 'sc', 'v', 'lf', 'fw', 'bm', 'lz', 'fh', 'ld', 'xv', 'gd'];
let anchors = [];
function computeAnchors(){
  const vh = innerHeight, sy = window.scrollY;
  anchors = KEYS.map(k => {
    const el = $(k.sec); if (!el) return null;
    const top = el.getBoundingClientRect().top + sy, h = el.offsetHeight;
    const o = { ...k, ...(isMobile() ? k.mob : {}), y: k.pin ? top + k.f * (h - vh) : top + k.f * h - vh * .5 };
    // acte 3 sur desktop : la position suit le ratio de l'écran pour que la visière ne soit jamais coupée par le bord gauche
    if (k.ax && !isMobile()){ const a = innerWidth / vh / 1.6; o.px *= clamp(a, .74, 1.2); o.s *= clamp(a, .78, 1.08); }
    return o;
  }).filter(Boolean).sort((a, b) => a.y - b.y);
  computeSlopes();
}
// Spline cubique monotone (Fritsch-Carlson) : vitesse continue d'une clé à l'autre, sans dépassement.
// La caméra ne s'arrête que sur les vrais paliers (deux clés identiques) et aux changements de sens.
function hermite(y0, y1, v0, v1, m0, m1, y){
  const d = y1 - y0 || 1, t = clamp((y - y0) / d, 0, 1), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * d * m0 + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * d * m1;
}
function slope(x0, x1, x2, v0, v1, v2){
  const h0 = x1 - x0 || 1, h1 = x2 - x1 || 1, d0 = (v1 - v0) / h0, d1 = (v2 - v1) / h1;
  if (d0 * d1 <= 0) return 0;
  const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
  return (w0 + w1) / (w0 / d0 + w1 / d1);
}
function computeSlopes(){
  anchors.forEach((a, i) => {
    a.m = {};
    const p0 = anchors[i - 1], p2 = anchors[i + 1];
    PROPS.forEach(p => { a.m[p] = p0 && p2 ? slope(p0.y, a.y, p2.y, p0[p], a[p], p2[p]) : 0; });
  });
}
function targetAt(y, out){
  const A = anchors, n = A.length;
  if (!n) return;
  if (y <= A[0].y) { PROPS.forEach(p => out[p] = A[0][p]); return; }
  if (y >= A[n - 1].y) { PROPS.forEach(p => out[p] = A[n - 1][p]); return; }
  let i = 0; while (i < n - 2 && y > A[i + 1].y) i++;
  const a = A[i], b = A[i + 1];
  PROPS.forEach(p => out[p] = hermite(a.y, b.y, a[p], b[p], a.m[p], b.m[p], y));
}

const st = { ...BASE, s: .3, v: 0, ry: -2.4, rx: .9 };
const tg = { ...BASE };
let mx = 0, my = 0, smx = 0, smy = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

const _v = new THREE.Vector3(), _lw = new THREE.Vector3(), _ld = new THREE.Vector3();

let hlPart = null;
const HL_PARTS = ['body12167', 'body55189', 'body31097'];
const setHL = (part, el) => { hlPart = part; $$('[data-part].hl').forEach(x => x.classList.remove('hl')); if (part) $$(`.pin[data-part="${part}"], .pill[data-part="${part}"]`).forEach(x => x.classList.add('hl')); };
$$('.pill[data-part], .pin .pt').forEach(el => {
  const part = el.dataset.part || el.parentElement.dataset.part;
  ['pointerenter', 'focus'].forEach(ev => el.addEventListener(ev, () => setHL(part)));
  ['pointerleave', 'blur'].forEach(ev => el.addEventListener(ev, () => setHL(null)));
});

// annotations de l'acte 2 : libellés en colonne à gauche du boîtier, ordre strict haut → bas, écart vertical garanti,
// reliés à leur pièce par une ligne brisée de 1 px terminée par un point lumineux
const MIN_GAP = 54;
const pinSvg = $('#pinSvg'), SVGNS = 'http://www.w3.org/2000/svg';
const pinEls = $$('.pin').map(el => {
  const pt = (el.dataset.pt || '').split(',').map(Number);
  const g = document.createElementNS(SVGNS, 'g'), line = document.createElementNS(SVGNS, 'polyline'),
    halo = document.createElementNS(SVGNS, 'circle'), dot = document.createElementNS(SVGNS, 'circle');
  halo.setAttribute('r', '6'); halo.setAttribute('class', 'ph'); dot.setAttribute('r', '3'); dot.setAttribute('class', 'pd');
  g.append(line, halo, dot); g.style.opacity = 0; pinSvg.appendChild(g);
  return { el, g, line, halo, dot, part: el.dataset.part, pt: pt.length === 3 ? new THREE.Vector3(...pt) : null, edge: el.dataset.edge === 'left', samples: null, x: 0, y: 0 };
});
function project(v, m){
  _v.copy(v); m.localToWorld(_v); _v.project(camera);
  return [(_v.x * .5 + .5) * innerWidth, (-_v.y * .5 + .5) * innerHeight];
}
function hidePins(){
  pinEls.forEach(p => { if (p.on){ p.el.style.opacity = 0; p.g.style.opacity = 0; p.el.classList.remove('live'); p.on = false; } });
}
function updatePins(vis){
  const show = !isMobile() && innerWidth >= 1100 && vis > .01;
  const k = show ? clamp((st.xv - .6) / .4, 0, 1) * vis : 0;
  if (k < .01 || pinEls.some(p => !parts[p.part])){ hidePins(); return; }
  pinEls.forEach(p => {
    const m = parts[p.part];
    if (p.edge){
      // ancre sur la silhouette réelle : le sommet de la pièce le plus à gauche à l'écran (échantillon de ~300 sommets)
      if (!p.samples){
        const pos = m.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 300));
        p.samples = []; for (let i = 0; i < pos.count; i += step) p.samples.push(new THREE.Vector3().fromBufferAttribute(pos, i));
      }
      let best = 1e9;
      p.samples.forEach(v => { const [x, y] = project(v, m); if (x < best){ best = x; p.x = x; p.y = y; } });
    } else [p.x, p.y] = project(p.pt || m.userData.c, m);
  });
  // colonne des libellés (bord droit), et positions verticales : ordre du HTML conservé, écart minimal garanti
  const col = Math.max(innerWidth * .555, innerWidth * .38 + 240);
  const ys = pinEls.map(p => p.y);
  for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + MIN_GAP);
  const overflow = ys[ys.length - 1] - (innerHeight - 48);
  if (overflow > 0) for (let i = 0; i < ys.length; i++) ys[i] -= overflow;
  ys[0] = Math.max(ys[0], 96);
  for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + MIN_GAP);
  pinEls.forEach((p, i) => {
    p.on = true;
    const ly = ys[i], elbow = Math.max(col + 10, Math.min(col + 28, p.x - 14));
    p.el.style.transform = `translate3d(${col.toFixed(1)}px,${ly.toFixed(1)}px,0)`;
    p.line.setAttribute('points', `${(col + 3).toFixed(1)},${ly.toFixed(1)} ${elbow.toFixed(1)},${ly.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    [p.dot, p.halo].forEach(c => { c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); });
    p.el.style.opacity = p.g.style.opacity = k.toFixed(2);
    p.el.classList.toggle('live', k > .6);
  });
}

const TAU = Math.PI * 2;
let userEx = 0, stageW = 0, yawO = 0, yawV = 0, pitO = 0, dragging = false;
let ready = false, lastT = performance.now(), time = 0;

// Transitions des boutons « Vue éclatée / Assembler / Recentrer » : power3.out sur 650 ms.
// Toute prise en main manuelle (souris, doigt, clavier) annule l'interpolation automatique.
const TW = 650, ease3 = t => 1 - Math.pow(1 - t, 3);
let exAnim = null, rstAnim = null;
const cancelAnims = () => { exAnim = rstAnim = null; };
function stepAnims(dt){
  if (exAnim){
    exAnim.t += dt * 1000;
    const k = Math.min(1, exAnim.t / TW);
    userEx = exAnim.from + (exAnim.to - exAnim.from) * ease3(k);
    if (k >= 1) exAnim = null;
  }
  if (rstAnim){
    rstAnim.t += dt * 1000;
    const k = Math.min(1, rstAnim.t / TW), e = ease3(k);
    yawO = rstAnim.y0 + (rstAnim.y1 - rstAnim.y0) * e; pitO = rstAnim.p0 * (1 - e); yawV = 0;
    if (k >= 1) rstAnim = null;
  }
}

let locked = false;
const smooth = t => t * t * (3 - 2 * t);
// cycle de détection (6,4 s) : flux calme, puis bref passage à l'ambre quand un oubli d'EPI est signalé
function detection(){
  const c = time % 6.4;
  return { c, lock: smooth(clamp((c - 3.6) / .6, 0, 1)) * (1 - smooth(clamp((c - 5.4) / .7, 0, 1))) };
}
// arc optique fin entre la lentille et le bord gauche du Studio Display, dessiné en 2D (géométrie de l'écran mise en cache)
const linkCv = $('#a3Link'), linkCtx = linkCv.getContext('2d'), packet = $('#packet');
let linkOn = false;
function clearLink(){
  if (!linkOn) return;
  linkOn = false; linkCtx.clearRect(0, 0, linkCv.width, linkCv.height); packet.style.opacity = 0;
}
// Reproduit la transformation CSS du poste : perspective(1700px) scale() rotateY() rotateX(), origine au milieu du bord droit.
// (lx, ly) : point en coordonnées de mise en page du poste ; renvoie sa position réelle à l'écran, sans lecture de layout par frame.
function windowPoint(lx, ly){
  const g = M.st, sc = 1.15 - .15 * pullQ, rad = Math.PI / 180;
  const a = 0, b = 0, k = reduced ? 1 : sc;
  const x = lx - g.w, y = ly - g.h / 2;
  const y1 = y * Math.cos(b), z1 = y * Math.sin(b);                          // rotateX
  const x2 = x * Math.cos(a) + z1 * Math.sin(a), z2 = -x * Math.sin(a) + z1 * Math.cos(a);   // rotateY
  const f = reduced ? 1 : 1700 / (1700 - z2);                                // scale puis perspective
  return [g.l + g.w + x2 * k * f, g.t - .02 * g.h + y1 * k * f];             // -.02 h : translate(0,-52 %) du poste
}
// boîte englobante à l'écran du boîtier : la pilule ne passe jamais sur la visière
const _c = new THREE.Vector3();
function deviceBox(shift){
  const r = { right: 0, bottom: 0 };
  for (let i = 0; i < 8; i++){
    _c.set((i & 1 ? 1 : -1) * NORM / 2, (i & 2 ? 1 : -1) * .023, (i & 4 ? 1 : -1) * .04).applyMatrix4(rig.matrixWorld).project(camera);
    r.right = Math.max(r.right, (_c.x * .5 + .5) * innerWidth);
    r.bottom = Math.max(r.bottom, (-_c.y * .5 + .5) * innerHeight - shift);
  }
  return r;
}

function drawLink(y){
  const { c, lock } = detection();
  const isLock = st.gd > .85 && c > 5.15 && c < 5.9;   // la notification arrive quand l'impulsion atteint l'écran
  if (isLock && !locked && proof) proof.pulse();
  locked = isLock;
  if (isMobile() || st.gd < .05 || !M.st || activeSec !== 3){ clearLink(); return; }   // jamais d'arc sans fenêtre visible
  linkOn = true;
  const top3 = M.secTops[3], shift = y < top3 ? top3 - y : Math.min(0, top3 + M.a3Len - y);   // décalage de la section épinglée
  camGroup.updateWorldMatrix(true, true); lensWorld(_v).project(camera);
  const x0 = (_v.x * .5 + .5) * innerWidth, y0 = (-_v.y * .5 + .5) * innerHeight - shift;
  const g = M.st;
  // hauteur de la liaison = celle de la lentille ; on cherche le point du bord gauche de la fenêtre à cette même hauteur
  const yTop = windowPoint(g.wl, g.wt)[1], yBot = windowPoint(g.wl, g.wt + g.wh)[1];
  const ly = clamp(y0, yTop + 24, yBot - 24);
  const x2 = windowPoint(g.wl, g.wt + g.wh * clamp((ly - yTop) / (yBot - yTop || 1), 0, 1))[0];
  const ctx = linkCtx, dpr = Math.min(devicePixelRatio || 1, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
  const a = st.gd * Math.min(1, st.v);
  if (x2 - x0 < 12){ clearLink(); return; }
  const yy = Math.round(ly) + .5;                       // trait net de 1 px
  const base = ctx.createLinearGradient(x0, 0, x2, 0);
  base.addColorStop(0, 'rgba(245,245,247,.12)'); base.addColorStop(.5, 'rgba(245,245,247,.34)'); base.addColorStop(1, 'rgba(245,245,247,.2)');
  ctx.globalAlpha = a; ctx.fillStyle = base; ctx.fillRect(x0, yy - .5, x2 - x0, 1);
  // impulsion discrète, uniquement à l'envoi du signal (elle atteint la fenêtre à c = 5,2 s, avec la notification)
  const q = (c - 3.95) / 1.25;
  if (q > 0 && q < 1){
    const head = x0 + (x2 - x0) * smooth(q), tail = Math.max(x0, head - 70);
    const pg = ctx.createLinearGradient(tail, 0, head, 0);
    pg.addColorStop(0, 'rgba(255,90,0,0)'); pg.addColorStop(1, 'rgba(255,138,61,.95)');
    ctx.globalAlpha = a * Math.min(1, q * 8, (1 - q) * 10);
    ctx.fillStyle = pg; ctx.fillRect(tail, yy - 1, head - tail, 2);
    ctx.shadowColor = '#FF5A00'; ctx.shadowBlur = 9; ctx.fillStyle = '#ffd2b0';
    ctx.beginPath(); ctx.arc(head, yy, 1.8, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
  // pilule au milieu de l'espace libre, à droite du boîtier, juste au-dessus du trait ;
  // si l'espace est trop étroit (autre format d'écran), elle passe sous le boîtier plutôt que sur lui
  const box = deviceBox(shift), left = box.right + 8, right = x2 - 10;
  let px, py;
  if (right - left >= g.pw){ px = (left + right - g.pw) / 2; py = yy - g.ph - 14; }
  else { px = Math.max(12, right - g.pw); py = Math.max(yy, box.bottom) + 14; }
  py = clamp(py, 66, g.titleTop - g.ph - 14);
  packet.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`;
  packet.style.opacity = a.toFixed(2);
  packet.classList.toggle('amber', lock > .5);
}

function renderGL(dt, y){
  stepAnims(dt);
  targetAt(y, tg);
  tg.ex = Math.max(tg.ex, userEx * stageW);
  const k = SNAP ? 1 : 1 - Math.exp(-dt * (ready ? 5.2 : 2.4));
  PROPS.forEach(p => st[p] += (tg[p] - st[p]) * k);
  if (DBG){ const [a, b, c, d, e, f = 0, g = 0, h = 0, i = 0, j = 0, k = 0] = DBG; Object.assign(st, { px: a, py: b, rx: c, ry: d, s: e, lf: f, fw: g, bm: h, al: i, lz: j, xv: k, v: 1, ex: 0 }); }

  const mob = isMobile();
  const pk = 1 - Math.exp(-dt * 3.8);   // ≈ lerp 0,06 par frame à 60 FPS
  smx += ((dragging ? 0 : mx) - smx) * pk; smy += ((dragging ? 0 : my) - smy) * pk;
  const exK = clamp(st.ex, 0, 1);   // vue éclatée : le modèle rétrécit pour rester dans le cadre, sous le titre et la barre
  const px = st.px, py = st.py - exK * .02, s = st.s * (1 - .36 * exK);
  const vis = ready ? Math.min(st.v, tg.v) : 0;   // la disparition suit le scroll sans retard (avant le dossier B2B)
  canvas.style.opacity = vis.toFixed(3);
  if (vis < .01 || !glOK || !camGroup){ updatePins(0); clearLink(); return; }

  const bx = px, by = py + Math.sin(time * 1.1) * .004 * S0 * s;   // respiration ±0,004 m
  rig.position.set(bx, by, st.pz);
  if (!dragging && !rstAnim){ yawV *= .94; yawO += yawV; if (stageW < .05){ const tgt = Math.round(yawO / TAU) * TAU; yawO += (tgt - yawO) * .08; pitO += (0 - pitO) * .08; } }
  rig.rotation.set(st.rx + pitO + smy * .12, st.ry + yawO + Math.sin(time * .45) * .1 + smx * .28, st.rz);
  rig.scale.setScalar(S0 * s);

  const ex = st.ex, lf = st.lf;
  for (const n in parts){ const m = parts[n]; m.position.copy(m.userData.ex).multiplyScalar(ex); m.rotation.x = 0; if (st.xv > .001) m.position.y += st.xv * ((XV[n] ?? .025) + Math.sin(time * 1.05 + (n === 'body12167' ? 0 : (n === 'body31097' || n === 'camera') ? 4.2 : 2.1)) * .0022); }
  HL_PARTS.forEach(n => {   // pièce mise en valeur par le survol d'une annotation ou d'une pilule
    const m = parts[n]; if (!m) return;
    m.userData.hl = (m.userData.hl || 0) + (((hlPart === n && st.xv > .3) ? 1 : 0) - (m.userData.hl || 0)) * (1 - Math.exp(-dt * 9));
    m.material.emissive.setHex(0x2f7ddb); m.material.emissiveIntensity = m.userData.hl * (.34 + .12 * Math.sin(time * 6));
  });
  const shell = parts.body12167;                      // vue éclatée de la coque seule : montée verticale (+Y) avec léger tilt
  if (shell){ shell.position.y += lf * .1; shell.rotation.x = -lf * .2; }
  if (parts.body31097) parts.body31097.position.y -= lf * .03;   // le châssis descend un peu : les annotations ne se chevauchent plus
  camGroup.position.y -= lf * .03;
  const led = parts.body67406;
  const alarm = st.gd * detection().lock;
  const pulse = .82 + .18 * Math.sin(time * (alarm > .5 ? 14 : 2.4));
  const ledK = clamp(st.ld * .85 + alarm * .4, 0, 1) * pulse;
  if (led) led.material.emissiveIntensity = 2.2 * ledK;   // LED d'état orange

  // cadrages : un point d'intérêt (lentille, LED, radiateur) vient se placer au point visé (px, py)
  rig.updateMatrixWorld(true);
  const focus = (v, w) => { rig.position.x -= (v.x - bx) * w; rig.position.y -= (v.y - by) * w; rig.position.z -= (v.z - st.pz) * w; rig.updateMatrixWorld(true); };
  camGroup.updateWorldMatrix(true, true);
  if (st.lz > .001){ lensWorld(_v); focus(_v, st.lz); }
  if (led && st.fw > .001){ _v.copy(led.userData.c); led.localToWorld(_v); focus(_v, st.fw); }
  const hs = parts.body55189;   // Raspberry Pi 5 (+ radiateur)
  if (hs && st.fh > .001){ _v.copy(hs.userData.c); hs.localToWorld(_v); focus(_v, st.fh); }
  // champ de vision de la caméra (étape « caméra ») : lignes fines, aucune lueur
  const fovA = NOFOV ? 0 : st.bm * clamp((st.lz - .7) / .3, 0, 1);
  fov.visible = fovA > .01; fov.material.opacity = fovA;
  // reflet orange de la LED, court : il éclaire seulement la coque devant l'objectif
  {
    const ls = clamp(s / .9, .5, 1.6);
    lensWorld(_lw); lensDir(_ld);
    ledLight.position.copy(_lw).addScaledVector(_ld, .3 * ls);
    ledLight.distance = .95 * ls;
  }
  ledLight.intensity = 0;
  softLight.intensity = 7 * st.gd;
  if (st.gd > .02){ lensWorld(_lw); const k = clamp(s / .7, .45, 1.2); softLight.position.set(_lw.x - 1.1 * k, _lw.y + 1.2 * k, _lw.z + 1.6); }
  camera.lookAt(0, 0, 0);
  scene.updateMatrixWorld(true);
  renderer.render(scene, camera);
  updatePins(vis);
  drawLink(y);
}

/* ============================ UI : état du scroll ============================ */
const nav = $('#nav');
const SEC_IDS = ['hero', 'vision', 'architecture', 'preuve', 'boitier', 'dossier'];
const sections = SEC_IDS.map(id => $('#' + id));
const acts = $$('.act');
const navLinks = $$('.links a');
let activeSec = -1, shPrev = 0;
const stageEl = $('#boitier'), exBtn = $('#exBtn');
const station = $('#station'), a3Fade = $('#a3Fade');
let pullQ = 0, pullPrev = -1, fadePrev = -1, inA4 = false;

// Mesures de layout mises en cache : recalculées au resize / changement de langue, jamais par frame.
const M = { secTops: [], stageC: 0, doc: 1, a3Len: 1 };
function measure(){
  const sy = window.scrollY, abs = el => el.getBoundingClientRect().top + sy;
  M.secTops = sections.map(s => s ? abs(s) : Infinity);
  const sr = stageEl.getBoundingClientRect(); M.stageC = sr.top + sy + sr.height / 2;
  M.doc = document.documentElement.scrollHeight - innerHeight;
  M.a3Len = Math.max(1, sections[3].offsetHeight - innerHeight);
  station.style.setProperty('--open', '1'); $('#macLid').classList.add('open'); openPrev = -1;   // mesures faites portable ouvert
  const win = $('.glass-win', station), pk = $('#packet');
  { const pin = $('.a3-pin'), keep = station.style.transform; station.style.transform = 'none';
    const r = station.getBoundingClientRect(), pr = pin.getBoundingClientRect(), gw = $('.glass-win', station).getBoundingClientRect();
    // origine de la transformation = milieu du bord droit du poste ; (gx, gy) = centre de la fenêtre d'application seule (sans la légende)
    M.stc = { ox: r.right - pr.left, oy: r.top + r.height / 2 - pr.top, gx: gw.left + gw.width / 2 - pr.left, gy: gw.top + gw.height / 2 - pr.top,
              cover: Math.min((pr.width - 24) / gw.width, (pr.height - 52 - 20) / gw.height), pw: pr.width, ph: pr.height };
    station.style.transform = keep; }
  M.st = { l: station.offsetLeft, t: station.offsetTop, w: station.offsetWidth, h: station.offsetHeight,
    wl: win.offsetLeft, wt: win.offsetTop, wh: win.offsetHeight, pw: pk.offsetWidth || 250, ph: pk.offsetHeight || 34, titleTop: $('#preuve .act-t').offsetTop };
  const cv = $('#a3Link'), dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
  if (cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; }
  pullPrev = -1;
}
let proof = null;
let divePrev = -1, tourIdx = 0, openPrev = -1;
const TOUR = ['over', 'report', 'plan', 'alerts'];

function updateUI(y){
  const vh = innerHeight, doc = M.doc;
  nav.classList.toggle('sc', y > 30);
  nav.classList.toggle('light', y > M.secTops[5] - 30);   // le dossier est clair : la barre passe en clair
  let a = 0; M.secTops.forEach((t, i) => { if (t - y <= vh * .5) a = i; });
  if (a !== activeSec){
    activeSec = a;
    const nid = a === 0 ? null : '#' + SEC_IDS[a];
    navLinks.forEach(l => l.classList.toggle('on', l.getAttribute('href') === nid));
    acts.forEach((el, i) => el.classList.toggle('on', i === a));
  }
  stageW = clamp(1 - Math.abs((M.stageC - y) - vh / 2) / (vh * .55), 0, 1);
  const on4 = y > M.secTops[4] - vh * .4 && y < M.secTops[4] + vh * .16;
  if (on4 !== inA4 || !stageEl.dataset.ready){
    inA4 = on4; stageEl.dataset.ready = '1'; stageEl.classList.toggle('out', !on4);
    if (!on4) dragging = false;
  }
  // acte 3 : l'écran démarre en gros plan, la caméra recule, puis on entre dans l'écran : le tableau de bord remplit la fenêtre et se parcourt onglet par onglet
  const top3 = M.secTops[3], L = M.a3Len, mob = isMobile();
  const q = smooth(clamp((y - top3) / (L * .2), 0, 1));
  const d = (mob || reduced) ? 0 : smooth(clamp((y - top3 - L * .28) / (L * .3), 0, 1));
  pullQ = q;
  const o = reduced ? 1 : smooth(clamp((y - top3 + vh * .45) / (L * .2 + vh * .45), 0, 1));
  if (Math.abs(o - openPrev) > .002){ openPrev = o; station.style.setProperty('--open', o.toFixed(3)); $('#macLid').classList.toggle('open', o > .998); }
  if (Math.abs(q - pullPrev) > .001 || Math.abs(d - divePrev) > .001){
    pullPrev = q; divePrev = d;
    const sc0 = mob ? 1.06 - .06 * q : 1.15 - .15 * q;
    if (reduced) station.style.transform = 'none';
    else if (d > 0 && M.stc){
      const g = M.stc, s = 1 + d * (g.cover - 1);
      const tx = g.gx + d * (g.pw / 2 - g.gx), ty = g.gy + d * ((g.ph + 52) / 2 - g.gy);   // le centre de la fenêtre glisse vers le centre de l'écran
      station.style.transform = `translate(${(tx - g.ox - s * (g.gx - g.ox)).toFixed(1)}px,${(ty - g.oy - s * (g.gy - g.oy)).toFixed(1)}px) scale(${s.toFixed(4)})`;
    } else station.style.transform = `scale(${sc0.toFixed(4)})`;
    const r = (14 - 6 * d).toFixed(1) + 'px';
    station.style.setProperty('--wr', r); station.style.setProperty('--ws', (1 - .6 * d).toFixed(2));
    sections[3].classList.toggle('dive', d > .02);
  }
  // visite guidée du tableau de bord pendant que l'écran est plein cadre
  if (!mob && !reduced){
    const idx = clamp(Math.floor((y - top3 - L * .6) / (L * .09)) + 1, 0, 3);
    if (idx !== tourIdx){ tourIdx = idx; const b = document.querySelector(`.dx-tabs button[data-tab="${TOUR[idx]}"]`); if (b && !b.classList.contains('on')) b.click(); }
  }
  // le titre et l'écran s'effacent dès que la section quitte l'écran : le boîtier ne traverse jamais le texte
  const fade = 1 - clamp((y - top3 - M.a3Len) / (vh * .26), 0, 1);
  if (Math.abs(fade - fadePrev) > .01){ fadePrev = fade; a3Fade.style.opacity = fade.toFixed(2); a3Fade.style.visibility = fade < .02 ? 'hidden' : ''; }
}

/* ============================ simulateur de retour sur investissement ============================ */
// première année : 3 800 € par boîtier (pack de 10 = 20 000 € d'installation + 12 × 1 500 € = 38 000 €) ; un accident grave évité = 200 000 € (hypothèse prudente)
{
  const n = $('#roiN'), nv = $('#roiNv'), inv = $('#roiInv'), acc = $('#roiAcc'), net = $('#roiNet'), pay = $('#roiPay');
  const UNIT = 3800, ACC = 200000, eur = v => fmtNum(v) + '\u00a0€';
  const sim = () => {
    const c = +n.value, I = c * UNIT, N = ACC - I, mo = I / (ACC / 12);
    n.style.setProperty('--p', ((c - 2) / 48 * 100).toFixed(1) + '%');
    nv.textContent = c; inv.textContent = eur(I); acc.textContent = eur(ACC);
    net.textContent = (N < 0 ? '−' : '') + eur(Math.abs(N));
    pay.textContent = mo.toFixed(1).replace('.', getLang() === 'en' ? '.' : ',');
  };
  n.addEventListener('input', sim); onLang(sim); sim();
}

$('#burger').addEventListener('click', () => {
  const on = document.body.classList.toggle('menu');
  lenis && (on ? lenis.stop() : lenis.start());
});

// formulaire → mailto
const form = $('#form'), formMsg = $('#formMsg');
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(form), nom = (f.get('nom') || '').trim(), email = (f.get('email') || '').trim();
  const okN = nom.length > 1, okE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  form.nom.classList.toggle('err', !okN); form.email.classList.toggle('err', !okE);
  if (!okN || !okE){ formMsg.textContent = msg('err'); formMsg.style.color = '#d70015'; return; }
  const body = `Nom : ${nom}\nEmail : ${email}\nEntreprise : ${f.get('entreprise') || '-'}\n\n${f.get('message') || ''}`;
  location.href = `mailto:${TEAM_EMAIL}?subject=${encodeURIComponent('Demande de démo AEGIS — ' + nom)}&body=${encodeURIComponent(body)}`;
  formMsg.textContent = msg('ok'); formMsg.style.color = 'var(--ink2)';
});

/* ============================ boîtier interactif ============================ */
{
  let last = null;
  stageEl.addEventListener('pointerdown', e => { if (e.target.closest('button,a,.fcard')) return; dragging = true; cancelAnims(); exBtn.classList.toggle('on', userEx > .5); last ={ x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' }; try { stageEl.setPointerCapture(e.pointerId); } catch (_) {} });
  stageEl.addEventListener('pointermove', e => {
    if (!dragging || !last) return;
    const dx = e.clientX - last.x, dy = e.clientY - last.y; last.x = e.clientX; last.y = e.clientY;
    yawO += dx * .009; yawV = dx * .009;
    if (!last.touch) pitO = clamp(pitO + dy * .005, -.9, .9);
    $('.drag-badge').style.opacity = 0;
  });
  const up = () => { dragging = false; last = null; };
  stageEl.addEventListener('pointerup', up); stageEl.addEventListener('pointercancel', up);
  stageEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft'){ rstAnim = null; yawV -= .06; e.preventDefault(); }
    if (e.key === 'ArrowRight'){ rstAnim = null; yawV += .06; e.preventDefault(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target === stageEl){ exBtn.click(); e.preventDefault(); }
  });
  exBtn.addEventListener('click', () => {
    const to = (exAnim ? exAnim.to : userEx) > .5 ? 0 : 1;
    exAnim = reduced ? null : { t: 0, from: userEx, to };
    if (reduced) userEx = to;
    exBtn.classList.toggle('on', !!to);
  });
  $('#rstBtn').addEventListener('click', () => {
    yawV = 0;
    const y1 = Math.round(yawO / TAU) * TAU;
    if (reduced){ yawO = y1; pitO = 0; return; }
    rstAnim = { t: 0, y0: yawO, y1, p0: pitO };
  });
}

/* ============================ tableau de bord du chef de prévention ============================ */
// panneaux « points forts » : points de navigation synchronisés avec le défilement horizontal
(function initHighlights(){
  const tr = $('#hlTrack'), dots = [...document.querySelectorAll('#hlDots .hl-d')], ps = [...tr.children];
  if (!tr) return;
  const pp = $('#hlPP'), dotsEl = $('#hlDots'); let userPause = false, inView = false;
  const sync = () => dotsEl.classList.toggle('paused', userPause || !inView);
  pp.addEventListener('click', () => { userPause = !userPause; pp.setAttribute('aria-pressed', userPause); sync(); });
  if (reduced){ userPause = true; pp.setAttribute('aria-pressed', 'true'); }
  new IntersectionObserver(es => { inView = es[0].isIntersecting; sync(); }, { threshold: .45 }).observe(tr);
  dotsEl.addEventListener('animationend', () => { const cur = dots.findIndex(d => d.classList.contains('on')); go((cur + 1) % ps.length); });
  ['pointerdown', 'focusin'].forEach(ev => tr.addEventListener(ev, () => { userPause = true; pp.setAttribute('aria-pressed', 'true'); sync(); }));
  sync();
  const go = i => tr.scrollTo({ left: ps[i].offsetLeft - parseFloat(getComputedStyle(tr).paddingLeft), behavior: reduced ? 'auto' : 'smooth' });
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  tr.addEventListener('scroll', () => {
    const x = tr.scrollLeft + tr.clientWidth / 3;
    let a = 0; ps.forEach((p, i) => { if (p.offsetLeft <= x) a = i; });
    dots.forEach((d, i) => d.classList.toggle('on', i === a));
  }, { passive: true });
  tr.addEventListener('keydown', e => {
    const cur = dots.findIndex(d => d.classList.contains('on'));
    if (e.key === 'ArrowRight' && cur < ps.length - 1){ e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft' && cur > 0){ e.preventDefault(); go(cur - 1); }
  });
})();

proof = initProof({ root: $('#station'), getLang });
onLang(() => proof.refresh());

/* ============================ mode Cinéma : parcours automatique ~18 s, Hero → Acte 4 ============================ */
let cineTick = null;
{
  const btn = $('#cine');
  let run = null;
  const go = y => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); };
  const stop = () => { run = null; btn.classList.remove('on'); };
  btn.addEventListener('click', () => {
    if (run) return stop();
    document.body.classList.remove('menu'); lenis && lenis.start();
    measure(); computeAnchors();
    const T = M.secTops, vh = innerHeight, d = vh * .07;
    // [temps (s), position] : autour de chaque acte le défilement ralentit sans jamais s'arrêter
    const k = [[0, 0], [1, d], [3.6, T[1] - d], [5, T[1] + d], [7.2, T[2] - d], [8.8, T[2] + d],
      [11, T[3] + M.a3Len * .3], [14.2, T[3] + M.a3Len * .74], [15.4, T[3] + M.a3Len * .9], [18, T[4]]];
    const m = k.map((p, i) => i && i < k.length - 1 ? slope(k[i - 1][0], p[0], k[i + 1][0], k[i - 1][1], p[1], k[i + 1][1]) : 0);
    run = { t: 0, k, m };
    btn.classList.add('on'); go(0);
  });
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(ev => addEventListener(ev, e => {
    if (run && !(e.target.closest && e.target.closest('#cine'))) stop();
  }, { passive: true, capture: true }));
  cineTick = dt => {
    if (!run) return;
    run.t += dt;
    const { k, m } = run, end = k[k.length - 1];
    if (run.t >= end[0]){ go(end[1]); return stop(); }
    let i = 0; while (i < k.length - 2 && run.t > k[i + 1][0]) i++;
    go(hermite(k[i][0], k[i + 1][0], k[i][1], k[i + 1][1], m[i], m[i + 1], run.t));
  };
}

/* ============================ démarrage ============================ */
glOK = initGL();
computeAnchors();
const remeasure = () => { computeAnchors(); measure(); };
addEventListener('resize', () => { resizeGL(); remeasure(); });
new ResizeObserver(remeasure).observe(document.body);

function start(){
  document.body.classList.add('ready');
  $('#loader').classList.add('done');
  remeasure();
  ready = true;
  let y = qs.get('y');
  const at = qs.get('at'); // debug : ?at=solution:.38
  if (at){ const [id, f] = at.split(':'), el = $('#' + id); y = el.getBoundingClientRect().top + window.scrollY + (+f) * el.offsetHeight - innerHeight * .5; }
  if (y !== null){ const go = () => { window.scrollTo(0, +y); lenis && lenis.scrollTo(+y, { immediate: true }); }; SNAP ? setTimeout(go, 1500) : go(); }
}

function loop(now){
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; time += dt;
  cineTick && cineTick(dt);
  lenis && lenis.raf(now);
  const y = scrollY_();
  updateUI(y);
  if (document.hidden === false){
    if (PERF){ const t0 = performance.now(); renderGL(dt, y); PERF.t += performance.now() - t0; PERF.n++; window.__perf = PERF; window.__aegis = { renderer, camera, rig, parts, st }; }
    else renderGL(dt, y);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

new GLTFLoader().loadAsync(GLB_URL)
  .then(g => {
    if (glOK) buildScene(g);
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => setTimeout(start, 300));
  })
  .catch(err => { console.error(err); glOK = false; start(); });
