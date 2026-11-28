/* scrollsearch — real 3D universe wireframe.
   Three.js via ESM CDN. No build step, no app code, no corpus data. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('scene');
const shell = document.getElementById('scene-shell');
const labelLayer = document.getElementById('labels');
const fallback = document.getElementById('fallback');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function palette() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return dark
    ? { bg: 0x080d1b, star: 0xdcebff, core: 0x7dc2f0, line: 0x7d9dd0, passage: 0x7dc2f0, concept: 0xe9b18b, work: 0x85d3bf, group: 0xa7b6e0 }
    : { bg: 0xf3f1ec, star: 0x8090a8, core: 0x2b6d9b, line: 0x9aa8bd, passage: 0x4e90bb, concept: 0xc5835d, work: 0x4d9b89, group: 0x7486b4 };
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (err) {
  shell.style.display = 'none';
  fallback.hidden = false;
  throw err;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(palette().bg, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 2, 36);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 9;
controls.maxDistance = 50;
controls.autoRotate = !reduced;
controls.autoRotateSpeed = 0.28;

scene.add(new THREE.AmbientLight(0xffffff, 1.4));
const key = new THREE.PointLight(palette().core, 90, 80);
key.position.set(6, 8, 12);
scene.add(key);

const world = new THREE.Group();
world.rotation.x = -0.18;
scene.add(world);

let P = palette();

/* starfield — one point cloud, one draw call */
const starGeo = new THREE.BufferGeometry();
const starCount = 1400;
const positions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 28 + Math.random() * 62;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = r * Math.cos(phi);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const starMat = new THREE.PointsMaterial({ color: P.star, size: 0.13, transparent: true, opacity: 0.75, sizeAttenuation: true });
scene.add(new THREE.Points(starGeo, starMat));

/* radial glow sprite (generated once, reused) */
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const glowTex = glowTexture();

const core = new THREE.Group();
world.add(core);
const coreMat = new THREE.MeshStandardMaterial({ color: P.core, emissive: P.core, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.92 });
const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 3), coreMat);
core.add(coreMesh);
const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: P.core, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.75 }));
coreGlow.scale.set(11, 11, 1);
core.add(coreGlow);

/* three orbital shells */
const rings = [];
[7, 11, 15].forEach((radius, idx) => {
  const pts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color: P.line, transparent: true, opacity: idx === 2 ? 0.18 : 0.34 });
  const ring = new THREE.Line(geo, mat);
  ring.rotation.x = Math.PI / 2 - 0.25 + idx * 0.08;
  ring.rotation.z = idx * 0.06;
  world.add(ring);
  rings.push(ring);
});

/* concept nodes — typed, labeled, pickable */
const nodeDefs = [
  { label: 'justice', type: 'passage', ring: 1 },
  { label: 'fairness', type: 'concept', ring: 1 },
  { label: 'time', type: 'passage', ring: 1 },
  { label: 'memory', type: 'concept', ring: 1 },
  { label: 'courage', type: 'passage', ring: 1 },
  { label: 'order', type: 'concept', ring: 2 },
  { label: 'duty', type: 'passage', ring: 2 },
  { label: 'equity', type: 'concept', ring: 2 },
  { label: 'WORK-02', type: 'work', ring: 2 },
  { label: 'WORK-05', type: 'work', ring: 3 }
];

const nodes = [];
const linePoints = [];
nodeDefs.forEach((def, i) => {
  const radius = [0, 7, 11, 15][def.ring];
  const a = (i / nodeDefs.length) * Math.PI * 2 + 0.3;
  const pos = new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius * 0.65, Math.sin(a * 1.6) * radius * 0.22);
  const color = P[def.type];
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.3, metalness: 0.15 });
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(def.type === 'work' ? 0.42 : 0.3, 1), mat);
  mesh.position.copy(pos);
  mesh.userData = { label: def.label, type: def.type, index: i, base: pos.clone(), color };
  world.add(mesh);
  nodes.push(mesh);

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.28 }));
  halo.scale.set(2.4, 2.4, 1);
  mesh.add(halo);

  linePoints.push(new THREE.Vector3(0, 0, 0), pos.clone());

  const el = document.createElement('a');
  el.className = 'scene-label glass';
  el.href = def.type === 'passage' ? 'detail.html' : 'expanded.html';
  el.textContent = def.label;
  el.setAttribute('aria-label', `${def.label} — ${def.type} node`);
  labelLayer.appendChild(el);
  mesh.userData.el = el;
});

const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
const lineMat = new THREE.LineBasicMaterial({ color: P.line, transparent: true, opacity: 0.3 });
world.add(new THREE.LineSegments(lineGeo, lineMat));

/* picking */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(2, 2);
let hovered = null;
canvas.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
});
canvas.addEventListener('pointerleave', () => { pointer.set(2, 2); });
canvas.addEventListener('click', () => {
  if (hovered) window.location.href = hovered.userData.type === 'passage' ? 'detail.html' : 'expanded.html';
});

/* theme sync */
function applyTheme() {
  P = palette();
  renderer.setClearColor(P.bg, 0);
  starMat.color.setHex(P.star);
  coreMat.color.setHex(P.core);
  coreMat.emissive.setHex(P.core);
  coreGlow.material.color.setHex(P.core);
  key.color.setHex(P.core);
  lineMat.color.setHex(P.line);
  rings.forEach((r, i) => r.material.color.setHex(P.line));
  nodes.forEach((n) => {
    const c = P[n.userData.type];
    n.material.color.setHex(c);
    n.material.emissive.setHex(c);
    n.children[0].material.color.setHex(c);
    n.userData.color = c;
  });
}
document.addEventListener('themechange', applyTheme);
applyTheme();

/* resize */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* render loop */
const t0 = performance.now();
function tick() {
  const t = (performance.now() - t0) / 1000;
  if (!reduced) {
    coreMesh.rotation.y = t * 0.14;
    coreMesh.rotation.x = Math.sin(t * 0.3) * 0.12;
    nodes.forEach((n, i) => {
      n.position.y = n.userData.base.y + Math.sin(t * 0.6 + i * 0.8) * 0.18;
      n.rotation.y = t * 0.2 + i;
    });
  }
  controls.update();
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(nodes, false);
  const next = hits.length ? hits[0].object : null;
  if (next !== hovered) {
    if (hovered) hovered.scale.setScalar(1);
    hovered = next;
    if (hovered) hovered.scale.setScalar(1.4);
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
  }
  const v = new THREE.Vector3();
  nodes.forEach((n) => {
    n.getWorldPosition(v);
    v.project(camera);
    const onScreen = v.z < 1 && v.x > -1 && v.x < 1 && v.y > -1 && v.y < 1;
    n.userData.el.style.opacity = onScreen ? (n === hovered ? '1' : '0.82') : '0';
    n.userData.el.style.transform = `translate(-50%,-50%) translate(${(v.x * 0.5 + 0.5) * window.innerWidth}px, ${(-v.y * 0.5 + 0.5) * window.innerHeight}px)`;
  });
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();

/* search interaction: pulse the matching node and ease the camera */
document.querySelector('form[data-next]')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = (e.target.querySelector('input')?.value || '').trim().toLowerCase();
  const match = nodes.find((n) => n.userData.label.toLowerCase().includes(q)) || nodes[0];
  hovered = match;
  match.scale.setScalar(1.7);
  const target = match.position.clone().multiplyScalar(1.25);
  const start = camera.position.clone();
  const t0 = performance.now();
  (function fly() {
    const k = Math.min(1, (performance.now() - t0) / 700);
    camera.position.lerpVectors(start, target, 1 - Math.pow(1 - k, 3));
    controls.update();
    if (k < 1) requestAnimationFrame(fly);
  })();
});
