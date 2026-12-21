import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Small deterministic random generator, so the square looks the same on every load.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x, y, z, seed) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 144269) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

export function matrix(pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  _p.set(pos[0], pos[1], pos[2]);
  _e.set(rot[0], rot[1], rot[2], 'YXZ');
  _q.setFromEuler(_e);
  if (typeof scale === 'number') _s.set(scale, scale, scale);
  else _s.set(scale[0], scale[1], scale[2]);
  return new THREE.Matrix4().compose(_p, _q, _s);
}

/**
 * Collects many coloured pieces and merges them into one flat-shaded mesh.
 * Everything that never moves goes through a Builder, so the whole town costs a few draw calls.
 */
export class Builder {
  constructor(rng) {
    this.rng = rng;
    this.parts = [];
    this.stack = [new THREE.Matrix4()];
  }

  push(m) {
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m));
  }

  pop() {
    this.stack.pop();
  }

  /**
   * @param {THREE.BufferGeometry} geometry
   * @param {string|number} color
   * @param {object} [o] pos, rot, scale, wobble (vertex displacement), jitter (per-face tone variation)
   */
  add(geometry, color, o = {}) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position') g.deleteAttribute(name);
    }
    _m.copy(this.stack[this.stack.length - 1]).multiply(matrix(o.pos, o.rot, o.scale));
    g.applyMatrix4(_m);

    const pos = g.attributes.position;
    if (o.wobble) {
      const seed = o.seed ?? 1;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const kx = Math.round(x * 16);
        const ky = Math.round(y * 16);
        const kz = Math.round(z * 16);
        pos.setXYZ(
          i,
          x + (hash3(kx, ky, kz, seed) - 0.5) * 2 * o.wobble,
          y + (y > 0.05 ? (hash3(kx, ky, kz, seed + 7) - 0.5) * 2 * o.wobble : 0),
          z + (hash3(kx, ky, kz, seed + 13) - 0.5) * 2 * o.wobble,
        );
      }
    }

    const jitter = o.jitter ?? 0.045;
    const c = new THREE.Color(color);
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i += 3) {
      const k = 1 + (this.rng() - 0.5) * 2 * jitter;
      for (let j = 0; j < 3; j++) {
        colors[(i + j) * 3] = c.r * k;
        colors[(i + j) * 3 + 1] = c.g * k;
        colors[(i + j) * 3 + 2] = c.b * k;
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.parts.push(g);
    return this;
  }

  box(w, h, d, color, o = {}) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, o);
  }

  cyl(rTop, rBottom, h, color, o = {}, segments = 8) {
    return this.add(new THREE.CylinderGeometry(rTop, rBottom, h, segments), color, o);
  }

  ball(r, color, o = {}, detail = 0) {
    return this.add(new THREE.IcosahedronGeometry(r, detail), color, o);
  }

  cone(r, h, color, o = {}, segments = 7) {
    return this.add(new THREE.ConeGeometry(r, h, segments), color, o);
  }

  build(materialOptions = {}) {
    const merged = mergeGeometries(this.parts, false);
    merged.computeVertexNormals();
    merged.computeBoundingSphere();
    const mesh = new THREE.Mesh(
      merged,
      new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...materialOptions }),
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    for (const p of this.parts) p.dispose();
    this.parts = [];
    return mesh;
  }
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t) => {
  const c1 = 1.2;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
