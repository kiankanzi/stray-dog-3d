import * as THREE from 'three';
import { Builder, makeRng } from './util.js';

// Everything in the square that never moves. x runs east, z runs south, y is up, in metres.
export const C = {
  mud: '#c8a578',
  mudDark: '#b08c63',
  mudLight: '#d8ba8d',
  plaster: '#e8dabd',
  ground: '#d5bd96',
  groundDark: '#c7ad84',
  road: '#bfa27a',
  wood: '#6e5239',
  woodDark: '#4a3626',
  door: '#5e6a5c',
  dark: '#2a201b',
  cloth: '#eadcc0',
  rug: '#9d3f37',
  indigo: '#3f4f72',
  leaf: '#7d8a55',
  leafLight: '#95a26a',
  leafDark: '#687646',
  bark: '#bfb096',
  barkDark: '#a8987b',
  brass: '#b78f3c',
  bread: '#d9b877',
  sand: '#e7c98f',
  sandDark: '#dbb97c',
  field: '#7e9a4b',
  fieldLight: '#a0b25d',
  fieldDark: '#6b8842',
  brick: '#b88a5e',
  glaze: '#35c4b4',
};

export const PLACES = {
  shopZ: -13, // front face of the row of shops
  jubZ: -10.3,
  dog: new THREE.Vector3(-8.2, 0, -8.4),
  tree: new THREE.Vector3(4, 0, 1),
  stall: new THREE.Vector3(6.6, 0, 3.4),
  tower: new THREE.Vector3(-22, 0, -58),
  car: new THREE.Vector3(-18.6, 0, 3.6),
  roadZ: 12,
  gardenX: 24,
  roadside: new THREE.Vector3(68, 0, 17.2),
};

// The water channel comes out from under the western houses and runs on into the garden.
export const JUB = { length: 64.5, centerX: 8.75 };

export const SHOPS = [
  { x: -15, name: 'سلمانی', kind: 'barber', h: 3.7, tone: C.mud, awning: null },
  { x: -9, name: 'نانوایی', kind: 'bakery', h: 4.2, tone: C.mudLight, awning: C.cloth, dome: true },
  { x: -3, name: 'قصابی', kind: 'butcher', h: 3.8, tone: C.mud, awning: '#d9c9a8' },
  { x: 3, name: 'عطاری', kind: 'attari', h: 4.0, tone: C.mudDark, awning: C.cloth },
  { x: 9, name: 'قهوه‌خانه', kind: 'teahouse', h: 3.9, tone: C.mudLight, awning: '#d5c3a0', wide: true },
  { x: 15, name: 'قهوه‌خانه', kind: 'teahouse', h: 4.3, tone: C.mud, awning: C.cloth, wide: true, dome: true },
];

function shop(b, s, i) {
  const w = 5.8;
  const d = 7;
  const zc = PLACES.shopZ - d / 2;
  const front = PLACES.shopZ;
  b.box(w, s.h, d, s.tone, { pos: [s.x, s.h / 2, zc], wobble: 0.07, seed: i + 1 });
  b.box(w + 0.15, 0.34, d + 0.15, C.mudDark, { pos: [s.x, s.h + 0.12, zc], wobble: 0.05, seed: i + 20 });
  if (s.dome) {
    b.add(new THREE.SphereGeometry(1.9, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), C.mudLight, {
      pos: [s.x + 0.4, s.h + 0.25, zc - 0.6],
      scale: [1, 0.72, 1],
    });
  }
  // the opening, its wooden lintel and the two door leaves folded back
  const ow = s.wide ? 3.5 : 2.3;
  const oh = 2.5;
  b.box(ow, oh, 0.3, C.dark, { pos: [s.x, 0.45 + oh / 2, front + 0.02], jitter: 0.02 });
  b.box(ow + 0.5, 0.2, 0.42, C.wood, { pos: [s.x, 0.45 + oh + 0.1, front + 0.08] });
  b.box(0.1, oh, 0.95, C.door, { pos: [s.x - ow / 2 - 0.05, 0.45 + oh / 2, front + 0.5], rot: [0, 0.3, 0] });
  b.box(0.1, oh, 0.95, C.door, { pos: [s.x + ow / 2 + 0.05, 0.45 + oh / 2, front + 0.5], rot: [0, -0.3, 0] });
  // the platform in front of the shop
  b.box(w, 0.45, 1.6, C.mudLight, { pos: [s.x, 0.225, front + 0.8], wobble: 0.035, seed: i + 40 });
  // a slab across the water channel
  b.box(1.5, 0.1, 1.9, C.mudDark, { pos: [s.x + 0.4, 0.29, PLACES.jubZ] });

  if (s.awning) {
    b.box(w - 0.5, 0.06, 2.3, s.awning, { pos: [s.x, 3.05, front + 1.1], rot: [0.2, 0, 0], jitter: 0.03 });
    for (const dx of [-w / 2 + 0.45, w / 2 - 0.45]) {
      b.cyl(0.05, 0.06, 2.45, C.wood, { pos: [s.x + dx, 0.45 + 1.2, front + 1.5] }, 5);
    }
  }

  const y = 0.45;
  if (s.kind === 'bakery') {
    for (let k = 0; k < 6; k++) {
      b.cyl(0.36, 0.36, 0.035, C.bread, { pos: [s.x + 1.7, y + 0.42 + k * 0.04, front + 0.75], rot: [0, k, 0.02 * k] }, 9);
    }
    b.box(1.1, 0.4, 0.7, C.wood, { pos: [s.x + 1.7, y + 0.2, front + 0.75] });
    b.cyl(0.32, 0.36, 0.7, '#cdb892', { pos: [s.x - 1.9, y + 0.35, front + 0.6] }, 7);
    b.cyl(0.3, 0.34, 0.6, '#c4ad85', { pos: [s.x - 1.3, y + 0.3, front + 0.95] }, 7);
  }
  if (s.kind === 'butcher') {
    b.box(w - 1.2, 0.1, 0.1, C.woodDark, { pos: [s.x, 2.75, front + 0.9] });
    for (const dx of [-1.5, -0.6, 1.3]) {
      b.box(0.34, 0.85, 0.24, '#8a3a33', { pos: [s.x + dx, 2.25, front + 0.9], rot: [0, dx, 0], wobble: 0.04 });
    }
    b.cyl(0.38, 0.4, 0.62, C.wood, { pos: [s.x + 1.8, y + 0.31, front + 0.8] }, 8);
  }
  if (s.kind === 'attari') {
    const spices = ['#d7a12c', '#8d2f38', '#6c7a3b', '#c9793a', '#e2cf9c'];
    spices.forEach((col, k) => {
      const px = s.x - 2.0 + k * 0.62;
      const pz = front + 0.55 + (k % 2) * 0.5;
      b.cyl(0.26, 0.22, 0.42, '#bca581', { pos: [px, y + 0.21, pz] }, 7);
      b.cone(0.24, 0.3, col, { pos: [px, y + 0.56, pz] }, 7);
    });
    for (let k = 0; k < 4; k++) {
      b.cyl(0.1, 0.1, 0.3, '#7f8f86', { pos: [s.x + 1.2 + k * 0.3, y + 0.75, front + 0.3] }, 6);
    }
    b.box(1.5, 0.6, 0.4, C.wood, { pos: [s.x + 1.65, y + 0.3, front + 0.3] });
  }
  if (s.kind === 'teahouse') {
    // the samovar
    b.cyl(0.2, 0.24, 0.55, C.brass, { pos: [s.x + 2.0, y + 0.72, front + 0.45] }, 8);
    b.cyl(0.07, 0.1, 0.22, C.brass, { pos: [s.x + 2.0, y + 1.1, front + 0.45] }, 6);
    b.ball(0.11, '#e9e2d0', { pos: [s.x + 2.0, y + 1.27, front + 0.45] });
    b.box(0.8, 0.45, 0.6, C.wood, { pos: [s.x + 2.0, y + 0.22, front + 0.45] });
    // a wooden bench with a rug, out by the water
    const tz = PLACES.jubZ + 2.4;
    b.box(2.5, 0.12, 1.5, C.wood, { pos: [s.x - 0.6, 0.5, tz] });
    b.box(2.3, 0.05, 1.3, C.rug, { pos: [s.x - 0.6, 0.585, tz], jitter: 0.09 });
    b.box(1.9, 0.052, 0.9, C.indigo, { pos: [s.x - 0.6, 0.59, tz], jitter: 0.06 });
    for (const [dx, dz] of [[-1.15, -0.65], [1.15, -0.65], [-1.15, 0.65], [1.15, 0.65]]) {
      b.box(0.1, 0.5, 0.1, C.woodDark, { pos: [s.x - 0.6 + dx, 0.25, tz + dz] });
    }
  }
  if (s.kind === 'barber') {
    b.box(0.5, 0.5, 0.5, C.wood, { pos: [s.x + 1.3, y + 0.25, front + 0.8] });
    b.box(0.5, 0.7, 0.07, C.wood, { pos: [s.x + 1.3, y + 0.85, front + 0.55] });
    b.box(0.7, 0.9, 0.06, '#aebcbb', { pos: [s.x - 1.7, 2.0, front + 0.06] });
  }
}

function planeTree(b, leaves, rng) {
  const { x, z } = PLACES.tree;
  b.push(new THREE.Matrix4().makeTranslation(x, 0, z));
  // a thick, hollow, crooked trunk
  b.cyl(0.78, 1.12, 2.6, C.bark, { pos: [0, 1.3, 0], wobble: 0.1, seed: 3, jitter: 0.08 }, 8);
  b.cyl(0.66, 0.8, 2.2, C.barkDark, { pos: [0.1, 3.6, -0.05], rot: [0.05, 0, -0.06], wobble: 0.08, seed: 4, jitter: 0.08 }, 8);
  b.cyl(1.25, 1.4, 0.35, C.barkDark, { pos: [0, 0.17, 0], wobble: 0.1, seed: 8 }, 8);
  b.ball(0.42, '#4b3c30', { pos: [-0.62, 1.45, 0.72], scale: [0.5, 1.25, 0.3], jitter: 0.02 }, 1);
  const limbs = [
    [0.9, 5.2, 0.3, 0.85, 0.2, 3.6],
    [-0.8, 5.0, -0.2, -0.9, -0.3, 3.9],
    [0.2, 5.3, 0.9, 0.2, 1.0, 3.2],
    [0.1, 5.4, -0.9, -0.15, -1.05, 3.4],
    [0.2, 5.9, 0.0, 0.25, 0.1, 3.0],
  ];
  for (const [lx, ly, lz, tiltZ, tiltX, len] of limbs) {
    b.cyl(0.2, 0.42, len, C.bark, {
      pos: [lx + Math.sin(tiltZ) * len * 0.35, ly + len * 0.3, lz + Math.sin(tiltX) * len * 0.35],
      rot: [tiltX * 0.75, 0, -tiltZ * 0.75],
      wobble: 0.05,
    }, 6);
  }
  b.pop();

  const clumps = [
    [0, 8.4, 0, 3.4], [2.9, 7.4, 0.8, 2.8], [-3.0, 7.2, -0.6, 2.9], [0.6, 7.3, 3.0, 2.6],
    [-0.4, 7.5, -3.1, 2.7], [2.4, 8.6, -2.0, 2.2], [-2.3, 8.7, 2.1, 2.3], [4.6, 6.5, -1.4, 1.9],
    [-4.7, 6.4, 1.4, 1.9], [1.6, 9.6, 0.6, 2.0], [-1.4, 6.6, 4.3, 1.7], [0.8, 6.5, -4.6, 1.8],
  ];
  const tones = [C.leaf, C.leafLight, C.leafDark];
  clumps.forEach(([cx, cy, cz, r], i) => {
    leaves.ball(r, tones[i % 3], {
      pos: [cx, cy - 7.2, cz],
      rot: [rng() * 3, rng() * 3, rng() * 3],
      scale: [1, 0.62, 1],
      jitter: 0.09,
    }, 1);
  });
}

function tower(b) {
  const { x, z } = PLACES.tower;
  const flanges = 22;
  const shape = new THREE.Shape();
  for (let i = 0; i <= flanges * 2; i++) {
    const a = (i / (flanges * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 5.3 : 4.6;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const body = new THREE.ExtrudeGeometry(shape, { depth: 13.5, bevelEnabled: false, steps: 1 });
  body.rotateX(-Math.PI / 2);
  b.add(body, C.brick, { pos: [x, 0, z], jitter: 0.07 });
  b.cyl(5.5, 5.5, 0.9, '#8f6f4f', { pos: [x, 13.6, z] }, 22);
  b.cyl(5.45, 5.45, 0.28, '#2f5d7a', { pos: [x, 13.25, z], jitter: 0.12 }, 22);
  b.cone(5.75, 5.6, '#b38a60', { pos: [x, 16.85, z], jitter: 0.06 }, 14);
  b.box(1.5, 2.8, 0.5, C.dark, { pos: [x + 1.2, 1.4, z + 5.05], rot: [0, 0.23, 0] });
}

function houses(b, rng) {
  const tones = [C.mud, C.mudDark, C.mudLight];
  const place = (x, z, w, d, h, dome) => {
    b.box(w, h, d, tones[Math.floor(rng() * 3)], { pos: [x, h / 2, z], wobble: 0.08, seed: Math.floor(rng() * 999) });
    b.box(w + 0.15, 0.3, d + 0.15, C.mudDark, { pos: [x, h + 0.1, z], wobble: 0.05 });
    if (dome) {
      b.add(new THREE.SphereGeometry(Math.min(w, d) * 0.33, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), C.mudLight, {
        pos: [x, h + 0.2, z],
        scale: [1, 0.75, 1],
      });
    }
    if (rng() > 0.4) b.box(0.9, 1.9, 0.2, C.woodDark, { pos: [x + (rng() - 0.5) * (w - 2), 0.95, z + d / 2 + 0.03] });
  };
  // behind the row of shops
  for (let i = 0; i < 9; i++) {
    place(-26 + i * 6.3 + rng() * 2, -25.5 - rng() * 3, 4.5 + rng() * 2, 5 + rng() * 2, 2.8 + rng() * 1.6, rng() > 0.55);
  }
  for (let i = 0; i < 8; i++) {
    place(-34 + i * 8 + rng() * 3, -35 - rng() * 5, 5 + rng() * 3, 5 + rng() * 3, 2.6 + rng() * 1.8, rng() > 0.5);
  }
  // the west side of the square
  for (let i = 0; i < 4; i++) {
    place(-28.5 - rng() * 2, -14 + i * 6.2, 6 + rng() * 2, 5 + rng(), 3 + rng() * 1.2, i % 2 === 0);
  }
  for (let i = 0; i < 5; i++) {
    place(-39 - rng() * 5, -20 + i * 8 + rng() * 2, 5 + rng() * 2, 5 + rng() * 2, 2.6 + rng() * 1.5, rng() > 0.5);
  }
  // across the road, to the south
  for (let i = 0; i < 9; i++) {
    const x = -44 + i * 8.6 + rng() * 2.5;
    place(x, 25 + rng() * 5, 5 + rng() * 2.5, 5 + rng() * 2, 2.6 + rng() * 1.4, rng() > 0.6);
  }
  for (let i = 0; i < 7; i++) {
    place(-40 + i * 10 + rng() * 4, 38 + rng() * 7, 5 + rng() * 3, 5 + rng() * 3, 2.6 + rng() * 1.6, rng() > 0.5);
  }
  // low walls that close the yards
  b.box(15, 1.7, 0.45, C.mud, { pos: [-31, 0.85, 19.4], wobble: 0.07, seed: 5 });
  b.box(18, 1.9, 0.45, C.mudDark, { pos: [13, 0.95, 19.8], wobble: 0.07, seed: 6 });
}

function garden(b, rng) {
  const x = PLACES.gardenX;
  const h = 2.7;
  // the garden wall, with the opening that lets the water pass under it
  const z0 = -31;
  const z1 = PLACES.jubZ - 0.75;
  const z2 = PLACES.jubZ + 0.75;
  const z3 = 6.4;
  b.box(0.55, h, z1 - z0, C.mud, { pos: [x, h / 2, (z0 + z1) / 2], wobble: 0.07, seed: 71 });
  b.box(0.55, h, z3 - z2, C.mudLight, { pos: [x, h / 2, (z2 + z3) / 2], wobble: 0.07, seed: 72 });
  b.box(0.55, h - 0.8, z2 - z1, C.mud, { pos: [x, 0.8 + (h - 0.8) / 2, PLACES.jubZ] });
  b.box(0.3, 0.8, 1.5, C.dark, { pos: [x + 0.1, 0.4, PLACES.jubZ], jitter: 0.01 });
  b.box(0.7, 0.2, z3 - z0 + 0.2, C.mudDark, { pos: [x, h + 0.08, (z0 + z3) / 2], wobble: 0.05, seed: 73 });
  b.box(22, h, 0.55, C.mudDark, { pos: [x + 11, h / 2, z3], wobble: 0.07, seed: 74 });
  b.box(22, h, 0.55, C.mud, { pos: [x + 11, h / 2, z0], wobble: 0.07, seed: 75 });
  // poplars and fruit trees behind it
  for (let i = 0; i < 11; i++) {
    const px = x + 2.5 + rng() * 17;
    const pz = z0 + 3 + rng() * (z3 - z0 - 6);
    if (Math.abs(pz - PLACES.jubZ) < 1.5) continue;
    if (i % 3 === 0) {
      b.cyl(0.14, 0.2, 2.2, C.barkDark, { pos: [px, 1.1, pz] }, 5);
      b.ball(1.5 + rng(), C.leafDark, { pos: [px, 3.2, pz], scale: [1, 0.8, 1], jitter: 0.08 }, 1);
    } else {
      const ph = 7 + rng() * 4;
      b.cyl(0.1, 0.16, 2, C.bark, { pos: [px, 1, pz] }, 5);
      b.cone(0.9 + rng() * 0.3, ph, i % 2 ? C.leaf : C.leafDark, { pos: [px, 1.6 + ph / 2, pz], jitter: 0.08 }, 6);
    }
  }
}

function jubBanks(b) {
  const z = PLACES.jubZ;
  const len = JUB.length;
  const cx = JUB.centerX;
  b.box(len, 0.26, 0.3, C.groundDark, { pos: [cx, 0.13, z - 0.65], wobble: 0.04, seed: 81 });
  b.box(len, 0.26, 0.3, C.groundDark, { pos: [cx, 0.13, z + 0.65], wobble: 0.04, seed: 82 });
  b.box(len, 0.05, 1.0, '#5f5440', { pos: [cx, 0.03, z], jitter: 0.02 });
}

function car(b) {
  const { x, z } = PLACES.car;
  const body = '#26332e';
  const trim = '#1b1a1a';
  b.push(new THREE.Matrix4().makeTranslation(x, 0, z));
  b.box(4.0, 0.42, 1.5, body, { pos: [0, 0.7, 0] });
  b.box(1.35, 0.42, 1.15, body, { pos: [1.25, 1.1, 0] });
  b.box(0.1, 0.5, 1.0, '#8b8d86', { pos: [1.95, 1.05, 0] });
  b.box(1.95, 0.8, 1.42, body, { pos: [-0.35, 1.3, 0] });
  b.box(1.75, 0.08, 1.3, trim, { pos: [-0.35, 1.74, 0] });
  b.box(0.7, 0.5, 1.3, body, { pos: [-1.6, 1.0, 0] });
  b.box(1.5, 0.42, 1.46, '#3a4a48', { pos: [-0.35, 1.38, 0], jitter: 0.02 });
  for (const sx of [1.25, -1.3]) {
    for (const sz of [0.82, -0.82]) {
      b.cyl(0.4, 0.4, 0.22, trim, { pos: [sx, 0.4, sz], rot: [Math.PI / 2, 0, 0] }, 10);
      b.cyl(0.18, 0.18, 0.24, '#8b8d86', { pos: [sx, 0.4, sz], rot: [Math.PI / 2, 0, 0] }, 8);
      b.box(1.0, 0.1, 0.32, trim, { pos: [sx, 0.86, sz] });
    }
  }
  for (const sz of [0.48, -0.48]) b.ball(0.13, '#ddd6b8', { pos: [2.02, 1.02, sz] });
  b.box(0.6, 0.12, 1.5, C.wood, { pos: [-0.35, 0.52, 0] });
  b.pop();
}

function stall(b) {
  // the wide platform under the plane tree, where two boys sell rice pudding and pumpkin seeds
  const { x, z } = PLACES.stall;
  b.box(3.8, 0.5, 2.5, C.mudLight, { pos: [x, 0.25, z], wobble: 0.04, seed: 91 });
  b.box(2.2, 0.03, 1.2, '#cfc4a5', { pos: [x - 0.3, 0.52, z + 0.2] });
  // bowls of rice pudding
  const bowls = [[-1.0, -0.1], [-0.5, 0.35], [-0.35, -0.3], [0.1, 0.1], [-0.95, 0.55]];
  for (const [dx, dz] of bowls) {
    b.cyl(0.19, 0.12, 0.11, '#3f7f86', { pos: [x + dx, 0.6, z + dz] }, 9);
    b.cyl(0.165, 0.165, 0.03, '#f4efe2', { pos: [x + dx, 0.655, z + dz], jitter: 0.01 }, 9);
  }
  // the big pot the pudding comes from
  b.cyl(0.36, 0.3, 0.42, '#8a6f3c', { pos: [x - 1.45, 0.73, z - 0.55] }, 9);
  b.cyl(0.33, 0.33, 0.03, '#f4efe2', { pos: [x - 1.45, 0.93, z - 0.55], jitter: 0.01 }, 9);
  // a tray heaped with pumpkin seeds
  b.cyl(0.52, 0.52, 0.05, '#a98a52', { pos: [x + 0.95, 0.55, z + 0.3] }, 11);
  b.cone(0.44, 0.22, '#e6dcc0', { pos: [x + 0.95, 0.68, z + 0.3], jitter: 0.08 }, 9);
  b.cyl(0.3, 0.26, 0.4, '#c8b48d', { pos: [x + 1.5, 0.7, z - 0.6] }, 7);
  b.cone(0.27, 0.16, '#e6dcc0', { pos: [x + 1.5, 0.96, z - 0.6], jitter: 0.08 }, 7);
}

function scatter(b, rng) {
  // stones, patches of darker earth and dry scrub, so the ground is not a blank sheet
  for (let i = 0; i < 70; i++) {
    const x = -46 + rng() * 96;
    const z = -9 + rng() * 26;
    if (Math.abs(z - PLACES.roadZ) < 4.2) continue;
    b.ball(0.08 + rng() * 0.16, rng() > 0.5 ? '#b39a78' : '#a48a69', {
      pos: [x, 0.03, z],
      scale: [1, 0.5, 1],
      rot: [0, rng() * 6, 0],
    });
  }
  for (let i = 0; i < 90; i++) {
    const x = 50 + rng() * 260;
    const side = rng() > 0.5 ? 1 : -1;
    const z = PLACES.roadZ + side * (5.5 + rng() * 90);
    b.ball(0.3 + rng() * 0.5, rng() > 0.5 ? '#a99a68' : '#b5a274', {
      pos: [x, 0.12, z],
      scale: [1, 0.55, 1],
      rot: [0, rng() * 6, 0],
      jitter: 0.1,
    });
  }
  // milestones along the road out of town
  for (let i = 0; i < 6; i++) {
    b.box(0.35, 0.7, 0.35, '#cbbb9d', { pos: [50 + i * 44, 0.35, PLACES.roadZ + 4.3], wobble: 0.03, seed: i });
  }
}

function mountains(rng) {
  // the Alborz, far to the north: a low ridge in the haze, not part of the square
  const b = new Builder(rng);
  for (let i = 0; i < 34; i++) {
    const x = -900 + i * 54 + rng() * 26;
    const h = 30 + rng() * 34;
    b.cone(46 + rng() * 22, h * 0.72, i % 2 ? '#b3b7c9' : '#bdbfce', {
      pos: [x, h / 2 - 3, -640 - rng() * 50],
      rot: [0, rng() * 3, 0],
      scale: [2.3, 1, 1],
      jitter: 0.03,
    }, 5);
  }
  for (let i = 0; i < 22; i++) {
    const x = -900 + i * 84 + rng() * 40;
    const h = 14 + rng() * 16;
    b.cone(50 + rng() * 30, h, '#c9c3c6', { pos: [x, h / 2 - 2, -560 - rng() * 30], rot: [0, rng() * 3, 0], scale: [2.4, 1, 1], jitter: 0.03 }, 5);
  }
  const mesh = b.build({ fog: false });
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function ground(rng) {
  const size = 1800;
  const seg = 90;
  const g = new THREE.PlaneGeometry(size, size, seg, seg);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const far = Math.max(0, Math.hypot(x, z) - 150) / 400;
    const flatZone = x > -90 && x < 440 && z > -160 && z < 180;
    const lift = flatZone ? 0 : Math.min(1, far) * (Math.sin(x * 0.011) + Math.cos(z * 0.013) + rng() * 0.8) * 2.2;
    pos.setY(i, Math.max(0, lift) - 0.001);
  }
  const flat = g.toNonIndexed();
  const p = flat.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const a = new THREE.Color(C.ground);
  const bcol = new THREE.Color(C.groundDark);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    c.lerpColors(a, bcol, rng() * 0.55);
    for (let j = 0; j < 3; j++) {
      colors[(i + j) * 3] = c.r;
      colors[(i + j) * 3 + 1] = c.g;
      colors[(i + j) * 3 + 2] = c.b;
    }
  }
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  flat.computeVertexNormals();
  const mesh = new THREE.Mesh(flat, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  mesh.receiveShadow = true;
  return mesh;
}

function signTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = 'rgba(74,54,38,.55)';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#3a2a22';
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 84px "Markazi Text Variable", "Markazi Text", serif';
  ctx.fillText(text, 256, 60);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function buildTown(scene) {
  const rng = makeRng(1942);
  const group = new THREE.Group();

  group.add(ground(rng));
  group.add(mountains(rng));

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(700, 7),
    new THREE.MeshLambertMaterial({ color: C.road }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(150, 0.02, PLACES.roadZ);
  road.receiveShadow = true;
  group.add(road);

  const b = new Builder(rng);
  const leaves = new Builder(rng);
  SHOPS.forEach((s, i) => shop(b, s, i));
  planeTree(b, leaves, rng);
  tower(b);
  houses(b, rng);
  garden(b, rng);
  jubBanks(b);
  car(b);
  stall(b);
  scatter(b, rng);
  group.add(b.build());

  const foliage = leaves.build();
  foliage.position.set(PLACES.tree.x, 7.2, PLACES.tree.z);
  group.add(foliage);

  // painted name boards over the shop doors
  const signs = [];
  SHOPS.forEach((s) => {
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 0.58),
      new THREE.MeshLambertMaterial({ map: signTexture(s.name) }),
    );
    sign.position.set(s.x, 3.42, PLACES.shopZ + (s.awning ? 0.32 : 0.06));
    if (s.awning) sign.position.y = Math.min(s.h - 0.34, 3.72);
    group.add(sign);
    signs.push(sign);
  });

  // the thick muddy water that drags itself along the channel
  const waterCanvas = document.createElement('canvas');
  waterCanvas.width = 256;
  waterCanvas.height = 32;
  const wctx = waterCanvas.getContext('2d');
  wctx.fillStyle = '#8a8266';
  wctx.fillRect(0, 0, 256, 32);
  const wrng = makeRng(7);
  for (let i = 0; i < 46; i++) {
    wctx.fillStyle = wrng() > 0.5 ? 'rgba(255,248,225,.22)' : 'rgba(60,52,38,.25)';
    wctx.fillRect(wrng() * 256, wrng() * 32, 18 + wrng() * 50, 1.5 + wrng() * 2.5);
  }
  const waterMap = new THREE.CanvasTexture(waterCanvas);
  waterMap.colorSpace = THREE.SRGBColorSpace;
  waterMap.wrapS = THREE.RepeatWrapping;
  waterMap.wrapT = THREE.RepeatWrapping;
  waterMap.repeat.set(17, 1);
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(JUB.length, 1.0),
    new THREE.MeshLambertMaterial({ map: waterMap, color: '#ffffff', emissive: '#000000' }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(JUB.centerX, 0.17, PLACES.jubZ);
  water.receiveShadow = true;
  group.add(water);

  scene.add(group);
  return { group, foliage, water, waterMap, signs, rng };
}

// The open country outside the town, which one translator calls "the desert" and the other "some fields".
export function buildOutskirts(scene) {
  const rng = makeRng(21);
  const make = (side, kind) => {
    const b = new Builder(rng);
    const edge = PLACES.roadZ + side * 3.6;
    if (kind === 'desert') {
      b.box(330, 0.5, 150, C.sand, { pos: [211, -0.2, edge + side * 75], jitter: 0.03 });
      for (let i = 0; i < 30; i++) {
        const w = 16 + rng() * 26;
        const d = 10 + rng() * 18;
        const h = 1.6 + rng() * 4.2;
        const off = 8 + rng() * 118;
        b.ball(1, i % 2 ? C.sand : C.sandDark, {
          pos: [52 + rng() * 290, 0, edge + side * (off + d * 0.5)],
          scale: [w, h * (0.5 + off / 110), d],
          rot: [0, rng() * 0.8 - 0.4, 0],
          jitter: 0.035,
        }, 2);
      }
    } else {
      const tones = [C.field, C.fieldLight, C.fieldDark, '#b9b869'];
      let zOff = 1.5;
      let row = 0;
      while (zOff < 138) {
        const depth = 9 + rng() * 9;
        let x = 47;
        while (x < 360) {
          const len = 26 + rng() * 34;
          b.box(len - 0.9, 0.5, depth - 0.9, tones[Math.floor(rng() * tones.length)], {
            pos: [x + len / 2, 0, edge + side * (zOff + depth / 2)],
            jitter: 0.06,
          });
          x += len;
        }
        // a line of poplars along some of the field edges
        if (row % 3 === 1) {
          for (let k = 0; k < 16; k++) {
            const px = 56 + k * 19 + rng() * 6;
            const ph = 6 + rng() * 4;
            b.cyl(0.1, 0.15, 1.6, C.bark, { pos: [px, 0.8, edge + side * zOff] }, 5);
            b.cone(0.85, ph, k % 2 ? C.leaf : C.leafDark, { pos: [px, 1.3 + ph / 2, edge + side * zOff], jitter: 0.08 }, 6);
          }
        }
        zOff += depth;
        row++;
      }
      b.box(330, 0.5, 150, '#8c7f52', { pos: [211, -0.12, edge + side * 75], jitter: 0.02 });
    }
    const mesh = b.build();
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  };

  const parts = {
    desertNorth: make(-1, 'desert'),
    desertSouth: make(1, 'desert'),
    fieldsNorth: make(-1, 'fields'),
    fieldsSouth: make(1, 'fields'),
  };

  function set(name, amount) {
    const mesh = parts[name];
    const on = amount > 0.004;
    mesh.visible = on;
    if (!on) return;
    const desert = name.startsWith('desert');
    mesh.scale.y = Math.max(desert ? 0.02 : 0.05, amount);
    mesh.position.y = desert ? 0.12 * amount - 0.03 : -0.3 * (1 - amount);
  }

  return { parts, set };
}

// The "high mud wall" of Spooner's page 122, which the source does not mention:
// the garden wall grows to twice its height, with a glazed coping along the top.
export function buildHighWall(scene) {
  const rng = makeRng(122);
  const z0 = -31;
  const z3 = 6.4;
  const length = z3 - z0;
  const b = new Builder(rng);
  b.box(0.5, 2.6, length, C.mud, { pos: [0, 1.3, 0], wobble: 0.05, seed: 122 });
  const body = b.build();
  const coping = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.24, length + 0.2),
    new THREE.MeshLambertMaterial({ color: C.mudDark, emissive: '#000000' }),
  );
  coping.position.y = 2.7;
  coping.castShadow = true;
  const group = new THREE.Group();
  group.add(body, coping);
  group.position.set(PLACES.gardenX, 2.72, (z0 + z3) / 2);
  group.visible = false;
  scene.add(group);
  return { group, coping, top: new THREE.Vector3(PLACES.gardenX, 5.7, -4) };
}
