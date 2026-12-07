import * as THREE from 'three';
import { Frog } from './frog.js';
import { ROSTER } from './roster.js';
import { BODY_TYPES, BODY_TYPE_IDS } from './bodies.js';

// A lineup of every body type, like Anna's design sheets: each version turned front,
// three-quarter, side, back three-quarter and back. Open /bodies.html to see it.
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// One little studio per body version (soft, neutral light like the design sheets), each
// drawn into its own panel of a 2 x 4 grid.
const TURNS = [0, -0.6, -Math.PI / 2, -2.45, Math.PI]; // the five views (0 faces the camera)
const STEP = 1.5; // gap between frogs in a row
const panels = [];
const frogs = [];
BODY_TYPE_IDS.forEach((type, row) => {
  for (let variant = 0; variant < 2; variant++) {
    const recipe = ROSTER.find((r) => r.bodyType === type && r.variant === variant);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#d4d2d6');
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f80, 1.5));
    const sun = new THREE.DirectionalLight(0xfff4e6, 2.0);
    sun.position.set(3, 8, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 30 });
    scene.add(sun);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.18 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const camera = new THREE.PerspectiveCamera(20, 2, 0.1, 100);
    camera.position.set(0, 2.4, 12);
    camera.lookAt(0, 0.45, 0);
    TURNS.forEach((turn, i) => {
      const frog = new Frog(recipe);
      frog.root.position.set((i - 2) * STEP, 0, 0);
      frog.heading = turn;
      frog.idleTimer = 1e9; // no croaking or wandering off
      frog.lookTarget.set(0, 1, 20);
      scene.add(frog.root);
      frogs.push(frog);
    });
    const el = document.createElement('p');
    el.className = 'label';
    el.textContent = `${BODY_TYPES[type].name.toUpperCase()} ${variant + 1}`;
    document.body.appendChild(el);
    panels.push({ scene, camera, el, row, col: variant, frogs: frogs.slice(-TURNS.length) });
  }
});

const GAP = 8;
function panelRect(p) {
  const w = (innerWidth - GAP * 3) / 2, h = (innerHeight - 40 - GAP * 5) / 4;
  return { x: GAP + p.col * (w + GAP), y: GAP + p.row * (h + GAP), w, h };
}
function fit() {
  renderer.setSize(innerWidth, innerHeight);
  for (const p of panels) {
    const r = panelRect(p);
    p.camera.aspect = r.w / r.h;
    // Keep all five frogs in view however wide the panel is.
    p.camera.fov = THREE.MathUtils.clamp(2 * Math.atan(Math.max(4.1 / p.camera.aspect, 1.1) / 12) * 180 / Math.PI, 8, 30);
    p.camera.updateProjectionMatrix();
    p.el.style.left = `${r.x + r.w / 2}px`;
    p.el.style.top = `${r.y + 22}px`;
  }
}
window.addEventListener('resize', fit);
fit();

// Hover: frogs look at the pointer. Press: poke the frog under it.
const pointer = new THREE.Vector2(-9, -9);
let hovered = null; // the panel under the pointer
const raycaster = new THREE.Raycaster();
const frogOf = (mesh) => frogs.find((f) => f.parts.includes(mesh));
window.addEventListener('pointermove', (e) => {
  hovered = panels.find((p) => {
    const r = panelRect(p);
    return e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h;
  });
  if (!hovered) return;
  const r = panelRect(hovered);
  pointer.set(((e.clientX - r.x) / r.w) * 2 - 1, -((e.clientY - r.y) / r.h) * 2 + 1);
});
let pressed = null;
window.addEventListener('pointerdown', () => {
  if (!hovered) return;
  raycaster.setFromCamera(pointer, hovered.camera);
  const hit = raycaster.intersectObjects(hovered.frogs.flatMap((f) => f.parts), false)[0];
  if (!hit) return;
  pressed = frogOf(hit.object);
  pressed.press(hit);
});
window.addEventListener('pointerup', () => {
  pressed?.poke();
  pressed = null;
});

const clock = new THREE.Clock();
const lookAt = new THREE.Vector3();
renderer.setScissorTest(true);
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (hovered) {
    raycaster.setFromCamera(pointer, hovered.camera);
    raycaster.ray.at(14, lookAt);
  }
  for (const p of panels) {
    for (const f of p.frogs) {
      if (p === hovered) f.lookTarget.copy(lookAt);
      f.update(dt, {});
    }
    const r = panelRect(p);
    const y = innerHeight - r.y - r.h; // WebGL counts from the bottom
    renderer.setViewport(r.x, y, r.w, r.h);
    renderer.setScissor(r.x, y, r.w, r.h);
    renderer.render(p.scene, p.camera);
  }
});
