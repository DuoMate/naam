/* scrollsearch — cinematic interstellar knowledge explorer.
   High-fidelity static wireframe: rigged astronaut, no spacecraft,
   layered starfield, nebulae, bloom, typed graph, cinematic camera journey.
   No corpus text, no backend, no application code. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.getElementById('scene');
const shell = document.getElementById('scene-shell');
const labelLayer = document.getElementById('labels');
const fallback = document.getElementById('fallback');
const panel = document.getElementById('readingPanel');
const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reducedQuery.matches || document.documentElement.getAttribute('data-motion') === 'off';

const C = {
  bg: 0x03060f, star: 0xdcecff, cyan: 0x7fe3f0, violet: 0xa99ce8,
  warm: 0xe8c9a0, white: 0xeef4ff, hull: 0xc4d0dd, metal: 0x8494a8,
  visor: 0x071b2c
};

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (err) {
  shell.style.display = 'none';
  fallback.hidden = false;
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(C.bg, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(C.bg, 0.0055);
const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(0, 1.5, 36);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enablePan = false;
controls.minDistance = 14;
controls.maxDistance = 62;
controls.autoRotate = !still();
controls.autoRotateSpeed = 0.16;

/* post-processing — restrained bloom */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.52, 0.45, 0.84);
composer.addPass(bloom);

/* lighting */
scene.add(new THREE.AmbientLight(0xbcd4f0, 1.05));
const key = new THREE.PointLight(C.cyan, 150, 100);
key.position.set(8, 12, 18);
scene.add(key);
const rim = new THREE.PointLight(C.violet, 70, 80);
rim.position.set(-16, 4, -6);
scene.add(rim);
const warmKey = new THREE.PointLight(C.warm, 55, 70);
warmKey.position.set(-10, -8, 10);
scene.add(warmKey);

const world = new THREE.Group();
scene.add(world);

/* --- generated textures --- */
function glowTexture(inner = 'rgba(255,255,255,0.95)') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.22, 'rgba(255,255,255,0.32)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function nebulaTexture(a, b, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < 26; i++) {
    const px = rnd() * 256, py = rnd() * 256, r = 25 + rnd() * 90;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, i % 2 ? a : b);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
  }
  for (let i = 0; i < 180; i++) {
    x.fillStyle = `rgba(255,255,255,${rnd() * 0.18})`;
    x.fillRect(rnd() * 256, rnd() * 256, 1, 1);
  }
  // hard-mask to a soft circle so no sprite edges are visible
  x.globalCompositeOperation = 'destination-in';
  const mask = x.createRadialGradient(128, 128, 20, 128, 128, 128);
  mask.addColorStop(0, 'rgba(255,255,255,1)');
  mask.addColorStop(0.65, 'rgba(255,255,255,0.55)');
  mask.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = mask;
  x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = 'source-over';
  return new THREE.CanvasTexture(c);
}
function visorTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 256, 128);
  g.addColorStop(0, '#0a2b42'); g.addColorStop(0.45, '#06131f'); g.addColorStop(1, '#123b52');
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = 'rgba(127,227,240,0.35)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(20, 95); x.quadraticCurveTo(120, 30, 235, 70); x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(40, 32, 60, 6);
  return new THREE.CanvasTexture(c);
}
const glowTex = glowTexture();
const nebulaA = nebulaTexture('rgba(82,180,220,0.30)', 'rgba(96,80,180,0.18)', 12345);
const nebulaB = nebulaTexture('rgba(150,120,210,0.22)', 'rgba(60,140,190,0.16)', 98765);

/* --- deep space layers --- */
function starLayer(count, rMin, rMax, size, opacity) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = rMin + Math.random() * (rMax - rMin);
    const a = Math.random() * Math.PI * 2;
    const p = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(p) * Math.cos(a);
    pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(a);
    pos[i * 3 + 2] = r * Math.cos(p);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ color: C.star, size, map: glowTexture(), transparent: true, opacity, sizeAttenuation: true, depthWrite: false }));
}
const farStars = starLayer(2600, 60, 190, 0.16, 0.75);
const nearStars = starLayer(420, 24, 80, 0.18, 0.72);
const dust = starLayer(900, 16, 55, 0.055, 0.5);
scene.add(farStars, nearStars, dust);

[[nebulaA, -46, 24, -110, 96], [nebulaB, 52, -14, -125, 110], [nebulaA, 6, 42, -150, 80]].forEach(([tex, x, y, z, s]) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.position.set(x, y, z);
  sp.scale.set(s, s, 1);
  scene.add(sp);
});

/* --- astronaut: original procedural build --- */
function makeAstronaut() {
  const g = new THREE.Group();
  const suit = new THREE.MeshPhysicalMaterial({ color: 0xdde6f2, roughness: 0.48, metalness: 0.12, clearcoat: 0.35, clearcoatRoughness: 0.5 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x9fb0c4, roughness: 0.4, metalness: 0.55 });
  const jointMat = new THREE.MeshStandardMaterial({ color: 0x596a80, roughness: 0.5, metalness: 0.6 });
  const glowMat = new THREE.MeshStandardMaterial({ color: C.cyan, emissive: C.cyan, emissiveIntensity: 1.4 });
  const visorMat = new THREE.MeshPhysicalMaterial({ map: visorTexture(), color: 0x6fa8c0, roughness: 0.08, metalness: 0.85, clearcoat: 1, emissive: C.cyan, emissiveIntensity: 0.12 });

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.82, 32, 26), suit);
  g.add(helmet);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.6), visorMat);
  visor.rotation.x = Math.PI / 2;
  visor.position.z = 0.22;
  g.add(visor);
  const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.045, 10, 40), panelMat);
  visorRim.position.z = 0.3;
  g.add(visorRim);
  const neck = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 12, 36), panelMat);
  neck.rotation.x = Math.PI / 2;
  neck.position.y = -0.72;
  g.add(neck);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.64, 0.76, 10, 22), suit);
  torso.position.y = -1.42;
  g.add(torso);
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.1), panelMat);
  chestPlate.position.set(0, -1.22, 0.64);
  g.add(chestPlate);
  [-1, 0, 1].forEach((i) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.03), i === 0 ? glowMat : jointMat);
    led.position.set(i * 0.18, -1.22, 0.71);
    g.add(led);
  });

  const pack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 0.62), panelMat);
  pack.position.set(0, -1.4, -0.75);
  g.add(pack);
  const packPanel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.05), jointMat);
  packPanel.position.set(0, -1.4, -1.08);
  g.add(packPanel);
  const thrusters = [];
  [-1, 1].forEach((s) => {
    const th = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.5, 14), jointMat);
    th.position.set(s * 0.38, -1.95, -0.85);
    g.add(th);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: C.cyan, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }));
    flame.position.set(s * 0.38, -2.25, -0.85);
    flame.scale.set(1.1, 1.1, 1);
    g.add(flame);
    thrusters.push(flame);
  });

  const arms = [];
  const legs = [];
  [-1, 1].forEach((s) => {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 14), jointMat);
    shoulder.position.set(s * 0.78, -1.0, 0);
    g.add(shoulder);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.5, 8, 14), suit);
    upper.position.set(s * 0.9, -1.45, 0.04);
    upper.rotation.z = s * 0.4;
    g.add(upper);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), jointMat);
    elbow.position.set(s * 1.08, -1.78, 0.08);
    g.add(elbow);
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.46, 8, 14), suit);
    fore.position.set(s * 1.2, -2.12, 0.12);
    fore.rotation.z = s * 0.22;
    g.add(fore);
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), panelMat);
    glove.position.set(s * 1.27, -2.42, 0.14);
    g.add(glove);
    arms.push({ upper, fore, glove, s });

    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), jointMat);
    hip.position.set(s * 0.32, -2.28, 0);
    g.add(hip);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.6, 8, 14), suit);
    thigh.position.set(s * 0.36, -2.72, 0);
    thigh.rotation.z = s * 0.16;
    g.add(thigh);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), jointMat);
    knee.position.set(s * 0.4, -3.18, 0);
    g.add(knee);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.58, 8, 14), suit);
    shin.position.set(s * 0.44, -3.6, 0.02);
    g.add(shin);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.74), panelMat);
    boot.position.set(s * 0.46, -4.02, 0.16);
    g.add(boot);
    legs.push({ thigh, shin, boot, s });
  });

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), panelMat);
  antenna.position.set(0.42, 0.72, -0.35);
  antenna.rotation.z = 0.3;
  g.add(antenna);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glowMat);
  beacon.position.set(0.53, 1.05, -0.35);
  g.add(beacon);

  const halo = new THREE.PointLight(C.cyan, 26, 16);
  halo.position.set(1.6, 1.2, 2.4);
  g.add(halo);
  g.userData = { arms, legs, thrusters, beacon };
  return g;
}
const explorer = makeAstronaut();
explorer.position.set(-9.5, -2.5, 5);
explorer.scale.setScalar(1.85);
explorer.rotation.set(0.08, 0.5, -0.1);
explorer.visible = true; // fallback until the rigged CC0 astronaut loads
scene.add(explorer);

/* real rigged human character — CC0 astronaut, plain GLB, no decoders */
const explorerRig = new THREE.Group();
explorerRig.position.set(-13, -1.5, 8);
explorerRig.rotation.set(0.08, 0.62, -0.12);
explorerRig.scale.setScalar(4.2);
scene.add(explorerRig);
const astroLight = new THREE.PointLight(0xdcecff, 32, 34);
astroLight.position.set(-12, 4, 14);
scene.add(astroLight);
let rigMixer = null;
new GLTFLoader().load('assets/astronaut.glb', (gltf) => {
  gltf.scene.traverse((o) => {
    if (o.isMesh && o.material) {
      o.material.envMapIntensity = 0.85;
      o.material.needsUpdate = true;
    }
  });
  explorerRig.add(gltf.scene);
  explorer.visible = false;
  const clipNames = gltf.animations.map((a) => a.name);
  if (gltf.animations.length) {
    rigMixer = new THREE.AnimationMixer(gltf.scene);
    rigMixer.clipAction(gltf.animations[0]).play();
  }
  console.log('ASTRONAUT_READY', clipNames.join(',') || 'no-clips');
}, undefined, (err) => {
  console.warn('Rigged astronaut failed to load; using procedural fallback', err);
  explorer.visible = true;
});


/* --- seed core --- */
const coreMat = new THREE.MeshStandardMaterial({ color: C.cyan, emissive: C.cyan, emissiveIntensity: 0.75, roughness: 0.25, metalness: 0.2, transparent: true, opacity: 0.9 });
const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 2), coreMat);
world.add(coreMesh);
const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: C.cyan, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.72 }));
coreGlow.scale.set(10, 10, 1);
world.add(coreGlow);

/* orbital shells */
[7, 11, 15].forEach((r, i) => {
  const pts = [];
  for (let k = 0; k <= 128; k++) {
    const a = (k / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: C.cyan, transparent: true, opacity: i === 2 ? 0.1 : 0.2 })
  );
  line.rotation.x = Math.PI / 2 - 0.22 + i * 0.08;
  world.add(line);
});

/* --- typed knowledge nodes --- */
const defs = [
  { label: 'justice', type: 'passage', ring: 1 },
  { label: 'courage', type: 'concept', ring: 1 },
  { label: 'time', type: 'passage', ring: 1 },
  { label: 'memory', type: 'theme', ring: 1 },
  { label: 'Sri Aurobindo', type: 'author', ring: 2 },
  { label: 'duty', type: 'concept', ring: 2 },
  { label: 'equity', type: 'concept', ring: 2 },
  { label: 'WORK-02', type: 'work', ring: 2 },
  { label: 'the common good', type: 'passage', ring: 3 },
  { label: 'Rabindranath Tagore', type: 'author', ring: 3 },
  { label: 'WORK-05', type: 'work', ring: 3 },
  { label: 'restraint', type: 'passage', ring: 3 }
];
const typeColor = { passage: C.cyan, concept: C.warm, work: C.cyan, author: C.violet, theme: C.warm };
const nodes = [];
const edges = { source: [], semantic: [], theme: [] };
function shapeFor(t) {
  if (t === 'concept') return new THREE.OctahedronGeometry(0.5, 0);
  if (t === 'work') return new THREE.BoxGeometry(0.62, 0.62, 0.62);
  if (t === 'author') return new THREE.TorusGeometry(0.4, 0.13, 10, 20);
  if (t === 'theme') return new THREE.CylinderGeometry(0.46, 0.46, 0.34, 6);
  return new THREE.IcosahedronGeometry(0.46, 1);
}
defs.forEach((d, i) => {
  const r = [0, 7.5, 11.5, 15.5][d.ring];
  const a = (i / defs.length) * Math.PI * 2 + 0.35;
  const pos = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.62, Math.sin(a * 1.5) * r * 0.2);
  const col = typeColor[d.type];
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.3, roughness: 0.3, metalness: 0.25 });
  const mesh = new THREE.Mesh(shapeFor(d.type), mat);
  mesh.position.copy(pos);
  mesh.userData = { ...d, index: i, base: pos.clone(), color: col };
  world.add(mesh);
  nodes.push(mesh);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.24 }));
  halo.scale.set(2.8, 2.8, 1);
  mesh.add(halo);

  const el = document.createElement('a');
  el.className = 'scene-label glass ' + d.type;
  el.href = '#readingPanel';
  el.innerHTML = '<i class="glyph" aria-hidden="true"></i><span></span>';
  el.querySelector('span').textContent = d.label;
  el.setAttribute('aria-label', `${d.label} — ${d.type}. Open passage.`);
  el.addEventListener('click', (e) => { e.preventDefault(); openPanel(mesh); });
  labelLayer.appendChild(el);
  mesh.userData.el = el;

  const kind = i % 4 === 0 ? 'semantic' : (d.ring > 1 ? 'source' : 'theme');
  edges[kind].push(i > 1 ? nodes[Math.floor(i / 2)].position.clone() : new THREE.Vector3(), pos.clone());
});
Object.entries(edges).forEach(([kind, pts]) => {
  if (!pts.length) return;
  const line = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(pts),
    kind === 'semantic'
      ? new THREE.LineDashedMaterial({ color: C.violet, dashSize: 0.55, gapSize: 0.4, transparent: true, opacity: 0.38 })
      : new THREE.LineBasicMaterial({ color: kind === 'source' ? C.cyan : C.warm, transparent: true, opacity: 0.3 })
  );
  if (kind === 'semantic') line.computeLineDistances();
  world.add(line);
});

/* --- reading panel --- */
function openPanel(node) {
  const d = node.userData;
  document.getElementById('panelTitle').textContent = d.label;
  document.getElementById('panelRef').textContent = `[${d.type.toUpperCase()} · WORK-0${(d.index % 5) + 1} · §${d.index + 1}]`;
  document.getElementById('panelText').textContent = '[Passage text from a rights-cleared, authoritative source — never generated text.]';
  document.getElementById('panelWork').textContent = '[Work title]';
  document.getElementById('panelAuthor').textContent = d.type === 'author' ? d.label : '[Author if known]';
  document.getElementById('panelLang').textContent = '[Original language]';
  document.getElementById('panelTranslation').textContent = '[Translator / edition]';
  document.getElementById('panelContext').textContent = '[Short contextual explanation where available.]';
  panel.hidden = false;
  panel.setAttribute('aria-hidden', 'false');
  document.getElementById('panelClose').focus();
}
document.getElementById('panelClose').addEventListener('click', () => { panel.hidden = true; panel.setAttribute('aria-hidden', 'true'); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; panel.setAttribute('aria-hidden', 'true'); }
});

/* --- picking --- */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(2, 2);
let hovered = null;
canvas.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
});
canvas.addEventListener('pointerleave', () => pointer.set(2, 2));
canvas.addEventListener('click', () => { if (hovered) openPanel(hovered); });

/* --- cinematic journey --- */
let journey = 0;
document.querySelector('.topbar form[data-inpage]')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = (e.target.querySelector('input')?.value || '').trim().toLowerCase();
  const match = nodes.find((n) => n.userData.label.toLowerCase().includes(q)) || nodes[0];
  const startCam = camera.position.clone();
  const dest = match.position.clone().multiplyScalar(1.9);
  const duration = still() ? 0 : 900;
  const t0 = performance.now();
  document.body.classList.add('searching');
  document.querySelectorAll('.hint-dock:not(#journeyHint)').forEach((h) => { h.hidden = true; });
  journey = 1;
  function fly() {
    const k = duration === 0 ? 1 : Math.min(1, (performance.now() - t0) / duration);
    const e = 1 - Math.pow(1 - k, 4);
    camera.position.lerpVectors(startCam, dest, e);
    explorerRig.position.z = 5 + k * 2;
    nodes.forEach((n, i) => {
      const delay = Math.min(0.55, i * 0.045);
      const lit = Math.max(0, Math.min(1, (k - delay) / (1 - delay)));
      n.material.emissiveIntensity = 0.3 + lit * (n === match ? 1.25 : 0.4);
      n.userData.lit = lit;
    });
    controls.update();
    if (k < 1 && !still()) requestAnimationFrame(fly);
    else {
      journey = 0;
      explorerRig.position.z = 7;
      const hint = document.getElementById('journeyHint');
      if (hint) { hint.textContent = `Results gathered around “${match.userData.label}”`; hint.hidden = false; }
    }
  }
  fly();
});

/* --- resize --- */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

/* --- render loop --- */
const t0 = performance.now();
let lastFrame = t0;
function tick() {
  const now = performance.now();
  const t = (now - t0) / 1000;
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const animated = !still();
  if (rigMixer && animated) rigMixer.update(dt);
  if (animated) {
    coreMesh.rotation.y = t * 0.12;
    coreGlow.material.opacity = 0.62 + Math.sin(t * 1.1) * 0.1;
    farStars.material.opacity = 0.7 + Math.sin(t * 0.3) * 0.05;
    nearStars.material.opacity = 0.85 + Math.sin(t * 1.2) * 0.08;
    dust.rotation.y = t * 0.004;
    explorerRig.position.y = -1.5 + Math.sin(t * 0.65) * 0.2;
    explorerRig.rotation.z = -0.12 + Math.sin(t * 0.4) * 0.03;
    explorerRig.rotation.y = 0.55 + Math.sin(t * 0.25) * 0.06;
    if (explorer.visible) {
      explorer.position.y = -2.5 + Math.sin(t * 0.65) * 0.22;
      explorer.rotation.z = -0.1 + Math.sin(t * 0.4) * 0.035;
    }
    nodes.forEach((n, i) => { n.rotation.y = t * 0.2 + i; });
  }
  controls.autoRotate = animated && panel.hidden && !journey;
  controls.update();
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(nodes, false);
  const next = hits.length ? hits[0].object : null;
  if (next !== hovered) {
    if (hovered) hovered.scale.setScalar(1);
    hovered = next;
    if (hovered) hovered.scale.setScalar(1.35);
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
  }
  const v = new THREE.Vector3();
  nodes.forEach((n) => {
    n.getWorldPosition(v);
    v.project(camera);
    const visible = v.z < 1 && v.x > -1 && v.x < 1 && v.y > -1 && v.y < 1;
    n.userData.el.style.opacity = visible ? (n === hovered ? '1' : '0.86') : '0';
    n.userData.el.style.transform = `translate(-50%,-50%) translate(${(v.x * 0.5 + 0.5) * window.innerWidth}px, ${(-v.y * 0.5 + 0.5) * window.innerHeight}px)`;
  });
  composer.render();
  requestAnimationFrame(tick);
}
tick();
