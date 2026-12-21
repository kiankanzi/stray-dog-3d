import * as THREE from 'three';
import { ITEMS, STRATEGY, USED_STRATEGIES } from '../data/items.js';
import { clamp01, easeOutBack } from './util.js';
import { C } from './town.js';

// Where each of the 25 items lives in the square (item number -> x, base height, z).
export const ITEM_SPOTS = {
  1: [-1.5, 0, -1.2],
  2: [3.2, 0.45, -12.3],
  3: [11.6, 0.45, -12.3],
  4: [2.2, 0, 2.9],
  5: [5.5, 0.5, 4.0],
  6: [7.9, 0.5, 4.3],
  7: [-18.5, 0.2, -10.3],
  8: [-22, 0, -51.5],
  9: [-10.9, 0.45, -11.7],
  10: [-4.3, 0, -6.9],
  11: [-6.6, 0, -5.4],
  12: [-2.6, 0, -4.2],
  13: [-9.0, 0, -7.4],
  14: [-11.4, 0, -5.2],
  15: [-6.2, 0, -1.6],
  16: [23.1, 0, -10.3],
  17: [-18.8, 0, 1.6],
  18: [9.5, 3.4, -27],
  19: [0.9, 0.45, -12.1],
  20: [15.6, 0, -6.6],
  21: [-2.2, 0.45, -11.9],
  22: [6.7, 0.2, -10.0],
  23: [-0.9, 0, 5.0],
  24: [15.8, 0.45, -12.3],
  25: [40, 0, 2.5],
};

const GLAZE = new THREE.Color(C.glaze);
const DIM = new THREE.Color('#9a8a72');

export function buildMarkers(scene) {
  const group = new THREE.Group();
  const head = new THREE.OctahedronGeometry(0.34, 0);
  const pole = new THREE.CylinderGeometry(0.03, 0.03, 1, 5);
  pole.translate(0, 0.5, 0);
  const poleMaterial = new THREE.MeshBasicMaterial({ color: '#f3e7cf', depthTest: false, transparent: true });
  const pairBrick = new THREE.BoxGeometry(0.95, 0.62, 0.5);
  const pairEdges = new THREE.EdgesGeometry(pairBrick);
  const flat = { flatShading: true, depthTest: false, transparent: true };
  const pairLook = {
    kept: new THREE.MeshLambertMaterial({ color: GLAZE.clone(), emissive: GLAZE.clone().multiplyScalar(0.4), ...flat }),
    replaced: new THREE.MeshLambertMaterial({ color: '#c9a273', emissive: '#3a2a18', ...flat }),
    deleted: new THREE.LineBasicMaterial({ color: '#f6eddd', depthTest: false, transparent: true }),
  };
  const markers = ITEMS.map((item, i) => {
    const [x, y, z] = ITEM_SPOTS[item.no];
    const height = item.no === 8 ? 21 : 2.7 + (i % 3) * 0.8;
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    const stem = new THREE.Mesh(pole, poleMaterial);
    stem.scale.y = height;
    // the markers are drawn over everything, so that the plane tree cannot hide them
    const material = new THREE.MeshLambertMaterial({
      color: GLAZE.clone(),
      emissive: GLAZE.clone().multiplyScalar(0.45),
      flatShading: true,
      depthTest: false,
      transparent: true,
    });
    const gem = new THREE.Mesh(head, material);
    gem.position.y = height + 0.3;
    stem.renderOrder = 20;
    gem.renderOrder = 21;
    holder.add(stem, gem);
    // the item's two renderings as two bricks: Spooner's to the west (left), Bashiri's to the east
    const pair = new THREE.Group();
    pair.position.y = height + 0.36;
    const same = item.spooner.code === item.bashiri.code;
    ['spooner', 'bashiri'].forEach((who, side) => {
      const k = item[who].code === 'D' ? 'deleted' : STRATEGY[item[who].code].group === 'conservation' ? 'kept' : 'replaced';
      const brick = k === 'deleted' ? new THREE.LineSegments(pairEdges, pairLook.deleted) : new THREE.Mesh(pairBrick, pairLook[k]);
      brick.position.x = (side === 0 ? -1 : 1) * (same ? 0.475 : 0.56);
      brick.renderOrder = 22;
      pair.add(brick);
    });
    pair.visible = false;
    holder.add(pair);
    holder.visible = false;
    group.add(holder);
    return { item, holder, gem, pair, material, top: new THREE.Vector3(x, y + height + 0.95, z), order: i };
  });
  scene.add(group);

  let highlight = null;
  let chosen = null;

  function update(amount, time, pairs = 0) {
    const on = amount > 0.002;
    group.visible = on;
    if (!on) return;
    for (const m of markers) {
      const local = clamp01((amount * 1.7 - (m.order / markers.length) * 0.7) / 0.6);
      m.holder.visible = local > 0;
      const s = Math.max(0.001, easeOutBack(local));
      m.holder.scale.set(1, s, 1);
      const lit = (!highlight || m.item.cat === highlight) && (!chosen || m.item.no === chosen);
      // the gem gives way to the pair of bricks
      const split = clamp01(pairs * 1.6 - (m.order / markers.length) * 0.6);
      m.gem.visible = split < 0.98;
      m.gem.rotation.y = time * 0.6 + m.order;
      m.gem.scale.setScalar((lit ? 1 : 0.55) * (1 - split));
      m.material.color.copy(lit ? GLAZE : DIM);
      m.material.emissive.copy(lit ? GLAZE : DIM).multiplyScalar(lit ? 0.45 : 0.05);
      m.pair.visible = split > 0.02;
      m.pair.scale.setScalar(split * (lit ? (chosen ? 1.35 : 1) : 0.5));
    }
  }

  return {
    markers,
    update,
    setHighlight(cat) {
      highlight = cat;
    },
    setItem(no) {
      chosen = no;
    },
  };
}

// Table 2 as two walls. Each of a translator's 25 renderings is one brick:
// glazed where the item is kept (conservation), plain mud where it is replaced (substitution),
// and an empty outline where it is deleted.
const TINT = {
  OA: '#0f8f84',
  LT: '#22b3a4',
  EG: '#4fcfc0',
  IG: '#86e2d6',
  LU: '#d6b78c',
  AU: '#c19d6f',
  N: '#a98558',
};

export const WALLS = {
  z: 0.4,
  spooner: 14.0,
  bashiri: 19.7,
};

export function buildWalls(scene) {
  const group = new THREE.Group();
  const brick = new THREE.BoxGeometry(0.77, 0.335, 0.4);
  const edges = new THREE.EdgesGeometry(brick);
  const ghostMaterial = new THREE.LineBasicMaterial({ color: '#f3e7cf', transparent: true, opacity: 0.85 });
  const materials = {};
  for (const s of USED_STRATEGIES) {
    if (s.code === 'D') continue;
    const color = new THREE.Color(TINT[s.code]);
    materials[s.code] =
      s.group === 'conservation'
        ? new THREE.MeshLambertMaterial({ color, emissive: color.clone().multiplyScalar(0.2), flatShading: true })
        : new THREE.MeshLambertMaterial({ color, flatShading: true });
  }

  const bricks = [];
  for (const who of ['spooner', 'bashiri']) {
    const ordered = [];
    for (const s of USED_STRATEGIES) {
      for (const item of ITEMS) if (item[who].code === s.code) ordered.push({ item, code: s.code });
    }
    ordered.forEach((entry, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = WALLS[who] + (col - 2) * 0.805;
      const y = 0.17 + row * 0.362;
      let mesh;
      if (entry.code === 'D') {
        mesh = new THREE.LineSegments(edges, ghostMaterial);
      } else {
        mesh = new THREE.Mesh(brick, materials[entry.code]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
      mesh.position.set(x, y, WALLS.z);
      mesh.visible = false;
      group.add(mesh);
      bricks.push({ mesh, y, order: i, group: STRATEGY[entry.code].group, code: entry.code });
    });
  }
  // a low footing under each wall
  const footing = new THREE.BoxGeometry(4.4, 0.08, 0.75);
  const footingMaterial = new THREE.MeshLambertMaterial({ color: C.groundDark });
  for (const who of ['spooner', 'bashiri']) {
    const base = new THREE.Mesh(footing, footingMaterial);
    base.position.set(WALLS[who], 0.02, WALLS.z);
    base.receiveShadow = true;
    group.add(base);
  }
  scene.add(group);

  function update(amount) {
    const on = amount > 0.002;
    group.visible = on;
    if (!on) return;
    for (const b of bricks) {
      const local = clamp01((amount * 1.5 - (b.order / 25) * 0.9) / 0.6);
      b.mesh.visible = local > 0;
      const k = 1 - Math.pow(1 - local, 3);
      b.mesh.position.y = b.y + (1 - k) * 5.5;
    }
  }

  return {
    update,
    anchors: {
      spooner: new THREE.Vector3(WALLS.spooner, 1.95, WALLS.z),
      bashiri: new THREE.Vector3(WALLS.bashiri, 1.95, WALLS.z),
    },
  };
}
