import * as THREE from 'three';
import { colorFaces, flatMaterial, lumpy } from './shapes.js';

// Anna's four frog body types: Bean, Brick, Pear and Loaf. Each has two versions, so
// frogs of the same type still differ a little. Legs belong to the body type (they're
// not swappable). Body types are looks only for now: they don't change how a frog hops
// or how easily it spooks.
//
// Every body starts as the same round, lumpy ball and gets bent into shape by these numbers:
//   w, h, d      half width, half height, half depth (front to back) of the body
//   box          0 round .. 1 very boxy (squares off the corners)
//   pear         how much wider the bottom is than the top (negative: top-heavy)
//   back         how much the back end rises (+) or sags (-)
//   mouthAt      height of the mouth line, from -1 (bottom of body) to 1 (top)
//   lip          how far the upper lip juts out over the belly
//   crease       how deep the mouth crease cuts in
//   mouthW       mouth width, as a share of the body's width
//   mouthOpen    how tall the red mouth gap is (Bean's is the widest)
//   belly        how far round the sides the pale belly reaches (0 front only .. 1 sides)
//   bellyLow     how far up the belly goes, from -1 (bottom) to mouthAt
//   eyeX, eyeZ   where the eyes sit, as shares of w and d
//   eyeR         eye size
//   eyeLift      how far the eye bumps poke up out of the head
//   leg          { h: height, r: thickness, front/back: where the legs sit (share of d), spread }
//   lumps        how uneven the surface is
export const BODY_TYPES = {
  bean: {
    name: 'Bean',
    variants: [
      {
        w: 1.12, h: 0.76, d: 0.98, box: 0.05, pear: 0.12, back: 0.05, lumps: 0.08,
        mouthAt: 0.16, lip: 0.1, crease: 0.16, mouthW: 0.78, mouthOpen: 0.17,
        belly: 0.5, bellyLow: -1,
        eyeX: 0.46, eyeZ: 0.42, eyeR: 0.29, eyeLift: 0.16,
        leg: { h: 0.29, r: 0.20, front: 0.5, back: -0.55, spread: 0.66 },
      },
      {
        w: 1.08, h: 0.84, d: 1.0, box: 0.12, pear: 0.06, back: 0.1, lumps: 0.09,
        mouthAt: 0.12, lip: 0.12, crease: 0.15, mouthW: 0.82, mouthOpen: 0.15,
        belly: 0.5, bellyLow: -1,
        eyeX: 0.44, eyeZ: 0.46, eyeR: 0.32, eyeLift: 0.14,
        leg: { h: 0.29, r: 0.21, front: 0.5, back: -0.55, spread: 0.68 },
      },
    ],
  },
  brick: {
    name: 'Brick',
    variants: [
      {
        w: 1.1, h: 0.74, d: 0.92, box: 0.55, pear: 0.05, back: 0, lumps: 0.06,
        mouthAt: 0.34, lip: 0.1, crease: 0.08, mouthW: 0.78, mouthOpen: 0.08,
        belly: 0.35, bellyLow: -0.85,
        eyeX: 0.58, eyeZ: 0.56, eyeR: 0.27, eyeLift: 0.14,
        leg: { h: 0.24, r: 0.21, front: 0.52, back: -0.55, spread: 0.72 },
      },
      {
        w: 1.2, h: 0.72, d: 0.9, box: 0.7, pear: 0.02, back: -0.02, lumps: 0.05,
        mouthAt: 0.36, lip: 0.08, crease: 0.07, mouthW: 0.84, mouthOpen: 0.08,
        belly: 0.4, bellyLow: -0.85,
        eyeX: 0.64, eyeZ: 0.6, eyeR: 0.27, eyeLift: 0.12,
        leg: { h: 0.24, r: 0.22, front: 0.52, back: -0.55, spread: 0.74 },
      },
    ],
  },
  pear: {
    name: 'Pear',
    variants: [
      {
        w: 0.98, h: 0.9, d: 0.92, box: 0.05, pear: 0.38, back: 0.05, lumps: 0.08,
        mouthAt: 0.36, lip: 0.14, crease: 0.1, mouthW: 0.72, mouthOpen: 0.08,
        belly: 0.45, bellyLow: -0.95,
        eyeX: 0.46, eyeZ: 0.34, eyeR: 0.29, eyeLift: 0.22,
        leg: { h: 0.27, r: 0.20, front: 0.5, back: -0.5, spread: 0.74 },
      },
      {
        w: 1.02, h: 0.9, d: 0.95, box: 0.08, pear: 0.5, back: 0.1, lumps: 0.09,
        mouthAt: 0.4, lip: 0.14, crease: 0.1, mouthW: 0.76, mouthOpen: 0.08,
        belly: 0.5, bellyLow: -0.95,
        eyeX: 0.5, eyeZ: 0.3, eyeR: 0.31, eyeLift: 0.22,
        leg: { h: 0.27, r: 0.21, front: 0.5, back: -0.5, spread: 0.76 },
      },
    ],
  },
  loaf: {
    name: 'Loaf',
    variants: [
      {
        w: 1.2, h: 0.55, d: 1.2, box: 0.25, pear: 0.15, back: 0.12, lumps: 0.07,
        mouthAt: 0.05, lip: 0.08, crease: 0.08, mouthW: 0.78, mouthOpen: 0.08,
        belly: 0.45, bellyLow: -1,
        eyeX: 0.52, eyeZ: 0.55, eyeR: 0.31, eyeLift: 0.2,
        leg: { h: 0.14, r: 0.20, front: 0.55, back: -0.6, spread: 0.7 },
      },
      {
        w: 1.26, h: 0.5, d: 1.3, box: 0.3, pear: 0.2, back: 0.08, lumps: 0.07,
        mouthAt: 0.1, lip: 0.08, crease: 0.08, mouthW: 0.8, mouthOpen: 0.08,
        belly: 0.5, bellyLow: -1,
        eyeX: 0.54, eyeZ: 0.6, eyeR: 0.28, eyeLift: 0.18,
        leg: { h: 0.12, r: 0.20, front: 0.55, back: -0.62, spread: 0.72 },
      },
    ],
  },
};

export const BODY_TYPE_IDS = Object.keys(BODY_TYPES);

export function bodyShape(recipe) {
  return BODY_TYPES[recipe.bodyType].variants[recipe.variant ?? 0];
}

const mouthMat = flatMaterial('#a3443a', { side: THREE.DoubleSide });
const pupilMat = flatMaterial(0x1d1a17);
const eyeMat = flatMaterial(0xffffff, { vertexColors: true, emissive: 0x2a2410 });
const ray = new THREE.Raycaster();
const probeMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
const down = new THREE.Vector3(0, -1, 0);
const back = new THREE.Vector3(0, 0, -1);

// Builds the look of a frog from its body type. `frog` is the Frog being built; this fills in
// the same fields the original frogs had (body, pouch, eyes, mouth), so all the poking,
// blinking and hopping code works unchanged.
export function buildBody(frog, recipe, rng, add, skin) {
  const s = bodyShape(recipe);
  const bodyCol = new THREE.Color(recipe.body);
  const bellyCol = new THREE.Color(recipe.belly);
  const legH = s.leg.h;

  // ---- Body
  const geo = new THREE.IcosahedronGeometry(1, 2);
  lumpy(geo, rng, s.lumps);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const mouthY = s.mouthAt * s.h;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Square the corners off (superellipse): push each axis towards ±1.
    if (s.box) {
      const len = v.length();
      v.set(squarish(v.x / len, s.box), squarish(v.y / len, s.box), squarish(v.z / len, s.box)).multiplyScalar(len);
    }
    // Pear: wider at the bottom, narrower at the top.
    const taper = 1 - s.pear * v.y;
    v.x *= s.w * taper;
    v.z *= s.d * (1 - s.pear * 0.4 * v.y);
    v.y *= s.h;
    // The back end rises or sags a little.
    v.y += s.back * Math.max(0, -v.z / s.d) * s.h;
    // Flat-ish bottom.
    const floor = -s.h * 0.72;
    if (v.y < floor) v.y = floor + (v.y - floor) * 0.3;
    // Mouth: the head juts out a little above the mouth line, and the skin creases in just
    // below it, so the upper lip overhangs the belly.
    const front = Math.max(0, v.z / s.d);
    const up = smoothstep(mouthY - 0.04, mouthY + 0.2, v.y);
    v.z += s.lip * up * front * front;
    const dy = (v.y - mouthY + 0.03) / 0.1;
    v.z -= s.crease * Math.exp(-dy * dy) * front * front;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  // Sit the bottom of the body on top of the legs.
  geo.computeBoundingBox();
  const lift = legH * 0.75 - geo.boundingBox.min.y;
  geo.translate(0, lift, 0);
  geo.computeVertexNormals();
  const mouthAt = mouthY + lift;
  colorFaces(geo, (c) => {
    // The pale belly: the front below the mouth, wrapping round the sides by `belly`.
    if (c.y > mouthAt - 0.02) return bodyCol;
    if (c.y < lift + s.bellyLow * s.h * 0.72) return bodyCol;
    const side = Math.abs(c.x) / (s.w * (1 + s.pear * 0.5));
    return c.z > s.d * (0.62 - s.belly * 0.5) * Math.max(0.3, side * 1.4) ? bellyCol : bodyCol;
  });
  const body = add(new THREE.Mesh(geo, flatMaterial(0xffffff, { vertexColors: true })));
  frog.body = body;
  frog.bodyRest = geo.attributes.position.array.slice();

  // Finds the body surface: straight down onto it from above, or back onto it from the front.
  const probe = new THREE.Mesh(geo, probeMat);
  probe.updateMatrixWorld();
  const hitBody = (origin, dir) => {
    ray.set(origin, dir);
    const hit = ray.intersectObject(probe, false)[0];
    return hit ? hit.point : null;
  };
  const topAt = (x, z) => hitBody(new THREE.Vector3(x, 5, z), down)?.y ?? lift + s.h;
  const frontAt = (x, y) => hitBody(new THREE.Vector3(x, y, 5), back)?.z ?? 0;

  // ---- Legs: chunky angular stumps with a blocky foot, all four the same shape.
  for (const [zk, k] of [[s.leg.front, 1], [s.leg.back, 1.08]]) {
    for (const side of [-1, 1]) {
      // Slightly wider at the bottom, like a stubby foot, with no toes.
      const legGeo = new THREE.CylinderGeometry(s.leg.r * 0.85 * k, s.leg.r * 1.1 * k, legH + 0.14, 5, 1);
      lumpy(legGeo, rng, 0.08);
      legGeo.scale(1, 1, 1.15);
      legGeo.translate(0, (legH + 0.14) / 2, 0);
      const leg = add(new THREE.Mesh(legGeo, skin));
      leg.position.set(side * s.w * s.leg.spread, 0, s.d * zk);
      leg.rotation.set(0, side * 0.3 + rng() * 0.2, -side * 0.06);
    }
  }

  // ---- Mouth: a red slit that follows the face round in the crease under the upper lip.
  const halfW = s.w * s.mouthW;
  const midZ = frontAt(0, mouthAt);
  const seg = 10;
  const verts = [];
  for (let i = 0; i <= seg; i++) {
    const x = -halfW + (2 * halfW * i) / seg;
    const t = x / halfW;
    const open = s.mouthOpen * Math.sqrt(Math.max(0, 1 - t * t)) + 0.012; // tapers at the corners
    const z = frontAt(x * 0.97, mouthAt) - midZ + 0.045;
    verts.push([x, open * 0.35, z - 0.03], [x, -open * 0.65, z]);
  }
  const mouthGeo = new THREE.BufferGeometry();
  const arr = [];
  for (let i = 0; i < seg; i++) {
    const [a, b] = [verts[i * 2], verts[i * 2 + 1]];
    const [c, d] = [verts[i * 2 + 2], verts[i * 2 + 3]];
    arr.push(...a, ...b, ...c, ...c, ...b, ...d);
  }
  mouthGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  mouthGeo.computeVertexNormals();
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  mouth.position.set(0, mouthAt, midZ);
  frog.squash.add(mouth);
  frog.mouth = mouth;
  frog.mouthRest = mouthGeo.attributes.position.array.slice();
  frog.mouthBendK = 0.06 / (halfW * halfW); // ends lift 0.06 at curve 1, whatever the width
  // Where the tongue comes out and where the stand-in open mouth sits (see flies.js).
  frog.mouthLocal = new THREE.Vector3(0, mouthAt - 0.04, midZ - 0.08);
  frog.gapeLocal = new THREE.Vector3(0, mouthAt - 0.02, midZ - 0.04);
  frog.gapeScale = halfW / 0.55;

  // ---- Throat pouch, hidden until the frog croaks.
  const pouchY = mouthAt - 0.22;
  frog.pouch = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), flatMaterial(bellyCol)));
  frog.pouch.position.set(0, pouchY, frontAt(0, pouchY) - 0.3);
  frog.pouch.scale.setScalar(0.01);

  // ---- Eyes: a green bump on top of the head with a yellow eyeball set in its front,
  // and a flat dash of a pupil. The eyeball is only yellow on its front half, and the bump
  // wraps round behind it, so from the back you only ever see green.
  const eyeCol = new THREE.Color(recipe.eyes ?? '#e6c23e');
  frog.eyes = [];
  let headTop = 0;
  for (const side of [-1, 1]) {
    const sizeK = side < 0 ? 1 : 1 - (recipe.eyeMismatch ?? 0);
    const r = s.eyeR * (recipe.eyeSize ?? 1) * sizeK;
    const ex = side * s.w * s.eyeX;
    const ez = s.d * s.eyeZ;
    const eye = new THREE.Group();
    eye.position.set(ex, topAt(ex, ez) - r * 0.35 + s.eyeLift, ez);
    eye.rotation.y = side * 0.12; // eyes look a touch outwards
    frog.squash.add(eye);
    headTop = Math.max(headTop, eye.position.y + r * 1.2);

    const bumpGeo = eyeShell().toNonIndexed();
    const bump = add(new THREE.Mesh(bumpGeo, skin), eye);
    bump.scale.set(r * 1.18, r * 1.15, r * 1.12);
    bump.position.set(0, r * 0.02, -r * 0.42);

    const ballGeo = eyeShell().toNonIndexed();
    colorFaces(ballGeo, (c) => (c.z > -0.05 ? eyeCol : bodyCol));
    const ball = add(new THREE.Mesh(ballGeo, eyeMat), eye);
    ball.scale.setScalar(r);
    ball.position.set(0, 0, 0.02);

    // The pupil: a short dash bent onto the eyeball's surface, on a pivot so it can look around.
    const pivot = new THREE.Group();
    pivot.position.copy(ball.position);
    eye.add(pivot);
    const pupil = new THREE.Mesh(dashGeo(), pupilMat);
    pupil.scale.setScalar(r);
    pivot.add(pupil);

    // Eyelid: the top half of a slightly bigger copy of the eyeball. Rests tucked back into the
    // bump; swings forward and down to blink.
    const lidPivot = new THREE.Group();
    lidPivot.position.copy(ball.position);
    eye.add(lidPivot);
    const lid = add(new THREE.Mesh(eyeShell(true), skin), lidPivot);
    lid.scale.setScalar(r * 1.08);
    lid.castShadow = false;
    frog.eyes.push({ group: eye, pivot, pupil, lidPivot, r, droop: side < 0 ? -1.05 : -1.0, side, follow: side < 0 ? 0.6 : 0.3, dash: true });
  }
  frog.headTop = headTop;
}

// A short, flat dash lying on the surface of a unit ball, facing forward (+z).
function dashGeo() {
  const g = new THREE.BoxGeometry(0.62, 0.11, 0.06, 6, 1, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, p.getZ(i) + Math.sqrt(1.04 - x * x));
  }
  g.computeVertexNormals();
  return g;
}

// A low-poly ball (8 sides, 6 rings) with its poles pointing left and right, so its rings
// run around the x axis. `half` keeps only the top half, for an eyelid.
export function eyeShell(half = false) {
  const g = half
    ? new THREE.SphereGeometry(1, 8, 6, Math.PI / 2, Math.PI)
    : new THREE.SphereGeometry(1, 8, 6);
  g.rotateZ(Math.PI / 2);
  return g;
}

function squarish(a, box) {
  // box 0 leaves a alone; box 1 pushes it a long way towards ±1.
  return Math.sign(a) * Math.abs(a) ** (1 - box * 0.7);
}

function smoothstep(a, b, x) {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
