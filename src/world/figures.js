import * as THREE from 'three';
import { Builder, makeRng, matrix } from './util.js';
import { PLACES } from './town.js';

const SKIN = '#c79c76';
const FELT = '#4a3a30';
const LEGS = '#3a3430';

// The people of the square. `key` lets labels and markers find them.
export const PEOPLE = [
  { key: 'errandBoy', x: -10.3, y: 0.45, z: -12.1, yaw: 0.3, pose: 'stand', robe: '#e0d5bd', size: 0.84 },
  { key: 'barber', x: -14.0, y: 0.45, z: -12.2, yaw: 0.2, pose: 'stand', robe: '#59627a', size: 1 },
  { key: 'apprentice', x: -4.7, y: 0, z: -7.7, yaw: -1.75, pose: 'throw', robe: '#7b6a54', size: 0.92 },
  { key: 'owner', x: 4.9, y: 0, z: -9.25, yaw: Math.PI, pose: 'crouch', robe: '#4f5b47', size: 1 },
  { key: 'guestA', x: 7.7, y: 0.6, z: -7.75, yaw: 0.9, pose: 'sit', robe: '#e0d5bd', size: 1 },
  { key: 'guestB', x: 9.1, y: 0.6, z: -8.05, yaw: -0.8, pose: 'sit', robe: '#59627a', size: 1 },
  { key: 'guestC', x: 14.3, y: 0.6, z: -7.9, yaw: 0.2, pose: 'sit', robe: '#7b6a54', size: 1 },
  { key: 'sellerA', x: 5.7, y: 0.5, z: 2.75, yaw: 0.7, pose: 'sit', robe: '#b9a98a', size: 0.74 },
  { key: 'sellerB', x: 7.9, y: 0.5, z: 2.6, yaw: 0.1, pose: 'stand', robe: '#8d5b4b', size: 0.72 },
  { key: 'walker', x: -1.6, y: 0, z: 3.4, yaw: -0.9, pose: 'club', robe: '#4f5b47', size: 1 },
  { key: 'driver', x: -16.0, y: 0, z: 4.6, yaw: 0.9, pose: 'stand', robe: '#3b4250', size: 1 },
];

function person(b, p) {
  b.push(matrix([p.x, p.y, p.z], [0, p.yaw, 0], p.size));
  const robe = p.robe;
  if (p.pose === 'sit') {
    b.box(0.64, 0.2, 0.52, robe, { pos: [0, 0.1, 0.1] });
    b.cyl(0.2, 0.3, 0.62, robe, { pos: [0, 0.5, 0] }, 6);
    b.box(0.5, 0.15, 0.26, robe, { pos: [0, 0.83, 0] });
    b.box(0.11, 0.42, 0.12, robe, { pos: [0.27, 0.56, 0.14], rot: [-0.7, 0, 0] });
    b.box(0.11, 0.42, 0.12, robe, { pos: [-0.27, 0.56, 0.14], rot: [-0.7, 0, 0] });
    b.ball(0.16, SKIN, { pos: [0, 1.05, 0.02] });
    b.cyl(0.14, 0.165, 0.13, FELT, { pos: [0, 1.2, 0.02] }, 6);
  } else if (p.pose === 'crouch') {
    b.box(0.42, 0.34, 0.46, LEGS, { pos: [0, 0.17, -0.06] });
    b.cyl(0.2, 0.3, 0.64, robe, { pos: [0, 0.56, 0.16], rot: [0.75, 0, 0] }, 6);
    b.box(0.5, 0.15, 0.26, robe, { pos: [0, 0.78, 0.36], rot: [0.75, 0, 0] });
    b.box(0.1, 0.56, 0.11, robe, { pos: [0.18, 0.47, 0.6], rot: [0.95, 0, 0] });
    b.box(0.1, 0.56, 0.11, robe, { pos: [-0.18, 0.47, 0.6], rot: [0.95, 0, 0] });
    b.ball(0.16, SKIN, { pos: [0, 0.93, 0.5] });
    b.cyl(0.14, 0.165, 0.13, FELT, { pos: [0, 1.07, 0.47], rot: [0.3, 0, 0] }, 6);
  } else {
    b.box(0.15, 0.52, 0.17, LEGS, { pos: [0.1, 0.26, 0] });
    b.box(0.15, 0.52, 0.17, LEGS, { pos: [-0.1, 0.26, 0] });
    b.cyl(0.2, 0.31, 0.96, robe, { pos: [0, 0.98, 0] }, 6);
    b.box(0.5, 0.15, 0.26, robe, { pos: [0, 1.46, 0] });
    b.ball(0.16, SKIN, { pos: [0, 1.69, 0] });
    b.cyl(0.14, 0.165, 0.13, FELT, { pos: [0, 1.84, 0] }, 6);
    b.box(0.11, 0.6, 0.12, robe, { pos: [-0.31, 1.17, 0], rot: [0, 0, -0.1] });
    if (p.pose === 'throw') {
      b.box(0.11, 0.6, 0.12, robe, { pos: [0.36, 1.72, -0.05], rot: [0.3, 0, -0.45] });
      b.ball(0.08, '#8f8371', { pos: [0.5, 2.06, -0.14] });
    } else if (p.pose === 'club') {
      b.box(0.11, 0.6, 0.12, robe, { pos: [0.33, 1.2, 0.12], rot: [-0.5, 0, 0.12] });
      b.cyl(0.035, 0.055, 1.25, '#5a4330', { pos: [0.38, 1.05, 0.5], rot: [0.55, 0, 0.1] }, 5);
    } else {
      b.box(0.11, 0.6, 0.12, robe, { pos: [0.31, 1.17, 0], rot: [0, 0, 0.1] });
    }
  }
  b.pop();
}

const COAT = '#a9743f';
const COAT_DARK = '#7f5631';
const MUZZLE = '#77634f';
const SPOT = '#221c19';
const LIE = -Math.PI / 2; // turns an upright cylinder so that it lies along x, top towards +x

// Pat, lying in the dust with his head up. He faces +x before `yaw` is applied.
function dogLying(b) {
  const j = { jitter: 0.08 };
  // chest tapering to the waist, and the haunches
  b.cyl(0.21, 0.165, 0.82, COAT, { pos: [-0.02, 0.21, 0], rot: [0, 0, LIE], scale: [1, 1, 1.18], ...j }, 7);
  b.ball(0.22, COAT, { pos: [0.36, 0.23, 0], scale: [1, 1.02, 1.1], ...j });
  for (const sz of [0.17, -0.17]) {
    b.ball(0.18, COAT, { pos: [-0.33, 0.17, sz], scale: [1.35, 1, 0.85], ...j });
    b.box(0.34, 0.075, 0.1, COAT, { pos: [-0.1, 0.04, sz * 1.62] });
    b.box(0.06, 0.01, 0.06, SPOT, { pos: [-0.04, 0.08, sz * 1.62] });
  }
  // forelegs stretched out in front, with the black spots
  for (const sz of [0.13, -0.13]) {
    b.box(0.48, 0.085, 0.1, COAT, { pos: [0.66, 0.045, sz] });
    b.ball(0.062, COAT, { pos: [0.92, 0.05, sz], scale: [1.35, 0.8, 1] });
    b.box(0.07, 0.01, 0.06, SPOT, { pos: [0.6, 0.09, sz] });
    b.box(0.04, 0.01, 0.05, SPOT, { pos: [0.76, 0.09, sz + 0.01] });
  }
  // neck, skull, the smoke-coloured muzzle and the long ears
  b.cyl(0.11, 0.16, 0.34, COAT, { pos: [0.5, 0.37, 0], rot: [0, 0, -0.75], ...j }, 6);
  b.ball(0.145, COAT, { pos: [0.65, 0.5, 0], scale: [1.12, 0.95, 0.98], ...j });
  b.cyl(0.05, 0.088, 0.27, MUZZLE, { pos: [0.85, 0.445, 0], rot: [0, 0, LIE - 0.22] }, 6);
  b.ball(0.038, SPOT, { pos: [0.985, 0.42, 0] });
  for (const sz of [1, -1]) {
    b.box(0.13, 0.3, 0.04, COAT_DARK, { pos: [0.6, 0.4, sz * 0.155], rot: [sz * 0.22, 0, 0.18], wobble: 0.01 });
    b.ball(0.022, SPOT, { pos: [0.755, 0.535, sz * 0.078] });
  }
  // the bushy tail, flat on the ground
  b.box(0.52, 0.06, 0.12, COAT_DARK, { pos: [-0.72, 0.035, 0.16], rot: [0, 0.55, 0] });
}

// Pat at the end of the story, fallen on his side by the road.
function dogFallen(b) {
  const j = { jitter: 0.08 };
  b.cyl(0.2, 0.16, 0.84, COAT, { pos: [0, 0.15, 0], rot: [0, 0, LIE], scale: [1, 0.72, 1.2], ...j }, 7);
  b.ball(0.2, COAT, { pos: [0.36, 0.16, 0], scale: [1, 0.8, 1.1], ...j });
  b.ball(0.2, COAT, { pos: [-0.36, 0.15, 0], scale: [1.2, 0.75, 1], ...j });
  // the head and neck stretched out along the ground
  b.cyl(0.1, 0.15, 0.34, COAT, { pos: [0.6, 0.11, -0.06], rot: [0, 0.35, LIE], ...j }, 6);
  b.ball(0.14, COAT, { pos: [0.8, 0.1, -0.15], scale: [1.1, 0.72, 0.95], ...j });
  b.cyl(0.05, 0.085, 0.26, MUZZLE, { pos: [0.98, 0.07, -0.24], rot: [0, 0.4, LIE] }, 6);
  b.box(0.14, 0.035, 0.26, COAT_DARK, { pos: [0.74, 0.17, -0.02], rot: [0, 0.4, 0] });
  // all four legs out to one side
  for (const sx of [0.42, 0.27]) b.box(0.09, 0.08, 0.54, COAT, { pos: [sx, 0.05, 0.42], rot: [0, 0.2, 0] });
  for (const sx of [-0.28, -0.43]) b.box(0.1, 0.09, 0.52, COAT, { pos: [sx, 0.05, 0.42], rot: [0, -0.25, 0] });
  b.box(0.52, 0.05, 0.11, COAT_DARK, { pos: [-0.82, 0.03, 0.02], rot: [0, -0.2, 0] });
}

function crow(b, x, y, z, yaw, s = 1) {
  b.push(matrix([x, y, z], [0, yaw, 0], s));
  const black = '#15131a';
  b.ball(0.13, black, { pos: [0, 0.22, 0], scale: [1.7, 1, 1], jitter: 0.03 });
  b.ball(0.085, black, { pos: [0.2, 0.34, 0], jitter: 0.03 });
  b.cone(0.035, 0.15, '#2b2830', { pos: [0.33, 0.33, 0], rot: [0, 0, -Math.PI / 2] }, 5);
  b.box(0.22, 0.03, 0.1, black, { pos: [-0.28, 0.22, 0], rot: [0, 0, 0.3] });
  b.box(0.015, 0.13, 0.015, '#2b2830', { pos: [0.02, 0.065, 0.04] });
  b.box(0.015, 0.13, 0.015, '#2b2830', { pos: [0.02, 0.065, -0.04] });
  b.pop();
}

export function buildFigures(scene) {
  const rng = makeRng(77);

  const pb = new Builder(rng);
  for (const p of PEOPLE) person(pb, p);
  const people = pb.build({ emissive: '#000000' });
  scene.add(people);

  const db = new Builder(rng);
  db.push(matrix([PLACES.dog.x, 0, PLACES.dog.z], [0, -0.75, 0], 1.3));
  dogLying(db);
  db.pop();
  const dog = db.build();
  scene.add(dog);

  // the end of the story: the roadside outside the town, and three crows waiting
  const eb = new Builder(rng);
  const r = PLACES.roadside;
  eb.push(matrix([r.x, 0, r.z], [0, 2.5, 0], 1.3));
  dogFallen(eb);
  eb.pop();
  eb.box(0.5, 0.75, 0.42, '#cbbb9d', { pos: [r.x - 3.4, 0.37, r.z + 1.3], wobble: 0.04, seed: 3 });
  crow(eb, r.x - 3.4, 0.75, r.z + 1.3, 0.2, 1.1);
  crow(eb, r.x - 1.5, 0, r.z + 2.3, -0.6, 1.05);
  crow(eb, r.x + 2.3, 0, r.z + 1.5, 2.7, 1);
  const ending = eb.build();
  ending.visible = false;
  scene.add(ending);

  // sparrows that nest in the cracks of the tower
  const wing = new THREE.BufferGeometry();
  wing.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array([0, 0, 0.16, 0.34, 0.1, -0.08, 0, 0, -0.14, 0, 0, 0.16, 0, 0, -0.14, -0.34, 0.1, -0.08]), 3),
  );
  wing.computeVertexNormals();
  const birdMaterial = new THREE.MeshBasicMaterial({ color: '#4b4038', side: THREE.DoubleSide });
  const birds = [];
  for (let i = 0; i < 14; i++) {
    const mesh = new THREE.Mesh(wing, birdMaterial);
    mesh.scale.setScalar(0.9 + rng() * 0.5);
    scene.add(mesh);
    birds.push({
      mesh,
      radius: 7 + rng() * 9,
      height: 11 + rng() * 9,
      speed: (0.25 + rng() * 0.3) * (rng() > 0.5 ? 1 : -1),
      phase: rng() * Math.PI * 2,
      bob: 0.6 + rng() * 1.4,
    });
  }

  // dust hanging in the hot air of the square
  const COUNT = 420;
  const dustPositions = new Float32Array(COUNT * 3);
  const seeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    dustPositions[i * 3] = -45 + rng() * 150;
    dustPositions[i * 3 + 1] = 0.3 + rng() * 9;
    dustPositions[i * 3 + 2] = -22 + rng() * 52;
    seeds[i] = rng() * 100;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      color: '#fff2d2',
      size: 0.11,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
  );
  dust.frustumCulled = false;
  scene.add(dust);

  function update(time, still) {
    const t = still ? 12 : time;
    for (const bird of birds) {
      const a = bird.phase + t * bird.speed;
      bird.mesh.position.set(
        PLACES.tower.x + Math.cos(a) * bird.radius,
        bird.height + Math.sin(t * 0.7 + bird.phase) * bird.bob,
        PLACES.tower.z + Math.sin(a) * bird.radius * 0.8,
      );
      bird.mesh.rotation.y = -a + (bird.speed > 0 ? 0 : Math.PI);
      bird.mesh.scale.y = Math.sin(t * 16 + bird.phase) * 1.3;
    }
    if (!still) {
      const p = dustGeometry.attributes.position;
      for (let i = 0; i < COUNT; i++) {
        let x = p.getX(i) + 0.012 + Math.sin(t * 0.3 + seeds[i]) * 0.004;
        const y = p.getY(i) + Math.sin(t * 0.5 + seeds[i]) * 0.003;
        if (x > 105) x = -45;
        p.setX(i, x);
        p.setY(i, y);
      }
      p.needsUpdate = true;
      // the dog breathes
      dog.scale.y = 1 + Math.sin(t * 1.7) * 0.012;
    }
  }

  return { people, dog, ending, birds, dust, update };
}
