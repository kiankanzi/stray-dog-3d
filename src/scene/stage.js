import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ITEMS } from '../data/items.js';
import { moveDog, poseBlock } from './dog.js';
import { COLOR, VIEWS, WHO } from './views.js';

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const FOV = 15; // a long lens: little perspective, so equal blocks look equal

function letterTexture(letter) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 104px "Vazirmatn Variable", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(letter, 64, 101);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// A unit cube drawn as its twelve edges: an item that the translator deleted.
function frameGeometry() {
  const t = 0.07;
  const parts = [];
  const bar = (w, h, d, x, y, z) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y, z);
    parts.push(g);
  };
  const e = 0.5 - t / 2;
  for (const a of [-e, e]) {
    for (const b of [-e, e]) {
      bar(1, t, t, 0, a, b);
      bar(t, 1, t, a, 0, b);
      bar(t, t, 1, a, b, 0);
    }
  }
  return mergeGeometries(parts);
}

/** `calm` switches off the motion that goes on by itself (the dog on the last slide). */
export function createStage(canvas, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ffffff');
  const camera = new THREE.PerspectiveCamera(FOV, 1, 4, 900);

  // Even, white light: the front and top of a block should read as the colour in the legend.
  scene.add(new THREE.AmbientLight('#ffffff', 2.1));
  const sun = new THREE.DirectionalLight('#ffffff', 1.55);
  sun.position.set(-26, 52, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 160 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------------------------------------------------------------- blocks
  const cube = new RoundedBoxGeometry(1, 1, 1, 2, 0.035);
  const frame = frameGeometry();
  const plane = new THREE.PlaneGeometry(1, 1);
  const letters = [letterTexture('S'), letterTexture('B')];
  const rest = { p: [0, 0, 0], s: [0.001, 0.001, 0.001], color: COLOR.idle, hollow: 0, letter: 0 };

  const blocks = [];
  ITEMS.forEach((item) => {
    WHO.forEach((who, k) => {
      const material = new THREE.MeshLambertMaterial({ color: COLOR.idle });
      const solid = new THREE.Mesh(cube, material);
      solid.castShadow = true;
      const frameMaterial = new THREE.MeshLambertMaterial({ color: COLOR.replaced });
      const wire = new THREE.Mesh(frame, frameMaterial);
      wire.castShadow = true;
      const letterMaterial = new THREE.MeshBasicMaterial({ map: letters[k], transparent: true, opacity: 0, depthWrite: false });
      const top = new THREE.Mesh(plane, letterMaterial);
      top.rotation.x = -Math.PI / 2;
      const front = new THREE.Mesh(plane, letterMaterial);
      const holder = new THREE.Group();
      holder.add(solid, wire, top, front);
      scene.add(holder);
      solid.userData.block = blocks.length;
      wire.userData.block = blocks.length;
      const state = { p: new THREE.Vector3(), s: new THREE.Vector3(0.001, 0.001, 0.001), q: new THREE.Quaternion(), color: new THREE.Color(COLOR.idle), hollow: 0, letter: 0 };
      blocks.push({ item, who, holder, solid, wire, top, front, material, frameMaterial, letterMaterial, index: blocks.length, state, from: null, to: null });
    });
  });

  const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  const ink = new THREE.Color('#5b5d62');
  const paper = new THREE.Color('#ffffff');

  function paint(b) {
    const { p, s, q, color, hollow, letter } = b.state;
    const visible = s.y > 0.01;
    b.holder.visible = visible;
    if (!visible) return;
    b.holder.position.set(p.x, p.y + s.y / 2, p.z);
    b.holder.quaternion.copy(q);
    b.solid.scale.copy(s).multiplyScalar(Math.max(0.001, 1 - hollow));
    b.solid.visible = hollow < 0.98;
    b.wire.scale.copy(s);
    b.wire.visible = hollow > 0.02;
    b.material.color.copy(color);
    b.frameMaterial.color.copy(color);
    const show = letter > 0.02;
    b.top.visible = show && b.face !== 'front';
    b.front.visible = show && b.face !== 'top';
    if (show) {
      b.letterMaterial.opacity = letter;
      b.letterMaterial.color.copy(hollow > 0.5 ? color : lum(color) > 0.5 ? ink : paper);
      const st = Math.min(s.x, s.z) * 0.62;
      b.top.scale.set(st, st, 1);
      b.top.position.y = s.y / 2 + 0.012;
      const sf = Math.min(s.x, s.y) * 0.62;
      b.front.scale.set(sf, sf, 1);
      b.front.position.z = s.z / 2 + 0.012;
    }
  }

  // -------------------------------------------- axes, tiles and plain boxes
  const furniture = {};
  for (const [name, view] of Object.entries(VIEWS)) {
    const group = new THREE.Group();
    const flat = [];
    const grow = [];
    for (const t of view.tiles || []) {
      const mesh = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: t.color, transparent: true, opacity: 0, depthWrite: false }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.scale.set(t.w, t.d, 1);
      mesh.position.set(t.x, t.y ?? 0.01, t.z);
      mesh.renderOrder = t.y ? -4 : -5;
      group.add(mesh);
      flat.push(mesh.material);
    }
    for (const l of view.lines || []) {
      const mesh = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: COLOR.line, transparent: true, opacity: 0, depthWrite: false }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.scale.set(Math.abs(l.b[0] - l.a[0]) || 0.05, Math.abs(l.b[1] - l.a[1]) || 0.05, 1);
      mesh.position.set((l.a[0] + l.b[0]) / 2, 0.012, (l.a[1] + l.b[1]) / 2);
      mesh.renderOrder = -4;
      group.add(mesh);
      flat.push(mesh.material);
    }
    (view.boxes || []).forEach((box, i) => {
      const mesh = new THREE.Mesh(cube, new THREE.MeshLambertMaterial({ color: box.color }));
      mesh.castShadow = true;
      group.add(mesh);
      grow.push({ mesh, box, order: i / view.boxes.length });
    });
    group.visible = false;
    scene.add(group);
    furniture[name] = { group, flat, grow, k: 0 };
  }
  // the shadow has to fall on the tiles as well
  floor.position.y = 0.02;
  floor.renderOrder = -3;

  function setFurniture(f, k) {
    f.k = k;
    f.group.visible = k > 0.003;
    if (!f.group.visible) return;
    for (const m of f.flat) m.opacity = k;
    for (const g of f.grow) {
      const local = ease(clamp01(k * 1.7 - g.order * 0.7));
      const h = Math.max(0.001, g.box.s[1] * local);
      g.mesh.visible = local > 0.004;
      g.mesh.scale.set(g.box.s[0], h, g.box.s[2]);
      g.mesh.position.set(g.box.p[0], g.box.p[1] + h / 2, g.box.p[2]);
    }
  }

  // ------------------------------------------------------- moving the blocks
  let currentName = null;
  let started = 0;
  let duration = 0;

  function show(name, instant, now) {
    const view = VIEWS[name];
    currentName = name;
    started = now;
    duration = instant ? 0 : 1500;
    blocks.forEach((b, i) => {
      const target = view.blocks[i];
// start from where the block really is, which on the last slide is somewhere in mid-wag
      const seen = b.holder.visible;
      const h = b.state.s.y / 2;
      b.from = {
        p: seen ? b.holder.position.clone().setY(b.holder.position.y - h) : b.state.p.clone(),
        q: seen ? b.holder.quaternion.clone() : b.state.q.clone(),
        s: b.state.s.clone(),
        color: b.state.color.clone(),
        hollow: b.state.hollow,
        letter: b.state.letter,
      };
      const t = target || { ...rest, p: b.state.s.y > 0.01 ? b.state.p.toArray() : [0, 0, 0] };
      b.face = t.face || 'front';
      b.to = { p: new THREE.Vector3(...t.p), q: t.q ? new THREE.Quaternion(...t.q) : new THREE.Quaternion(), s: new THREE.Vector3(...t.s), color: new THREE.Color(t.color), hollow: t.hollow || 0, letter: t.letter || 0 };
      // a block that was hidden grows where it is needed instead of flying in
      if (b.from.s.y <= 0.01) b.from.p.copy(b.to.p);
      b.delay = ((i * 7) % 50) / 50;
    });
    if (instant) step(now, 0);
  }

  // How far the dog's own motion has faded in: he settles first, then starts to wag.
  const alive = (now) => (calm || currentName !== 'thanks' ? 0 : ease(clamp01((now - started - duration) / 700)));

  function step(now, dt) {
    const k = duration ? clamp01((now - started) / duration) : 1;
    const life = alive(now);
    if (life > 0) moveDog((now - started - duration) / 1000, life);
    for (const b of blocks) {
      if (!b.to) continue;
      const e = duration ? ease(clamp01(k * 1.45 - b.delay * 0.45)) : 1;
      b.state.p.lerpVectors(b.from.p, b.to.p, e);
      b.state.p.y += Math.sin(Math.PI * e) * Math.min(2.4, b.from.p.distanceTo(b.to.p) * 0.12);
      b.state.s.lerpVectors(b.from.s, b.to.s, e);
      b.state.q.slerpQuaternions(b.from.q, b.to.q, e);
      b.state.color.lerpColors(b.from.color, b.to.color, e);
      b.state.hollow = b.from.hollow + (b.to.hollow - b.from.hollow) * e;
      b.state.letter = b.from.letter + (b.to.letter - b.from.letter) * e;
      paint(b);
      if (life > 0) poseBlock(b.index, b.holder.position, b.holder.quaternion, b.solid.scale);
    }
    for (const [name, f] of Object.entries(furniture)) {
      const target = name === currentName ? 1 : 0;
      if (!duration) setFurniture(f, target);
      else if (target && k > 0.35) setFurniture(f, Math.min(1, f.k + dt * 1.5));
      else if (!target && f.k > 0) setFurniture(f, Math.max(0, f.k - dt * 4));
    }
    return k;
  }

  // ---------------------------------------------------------------- pointing
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null;
  // both renderings of the item light up, wherever they stand
  function highlight(item) {
    if (item === hovered) return false;
    hovered = item;
    for (const b of blocks) {
      const on = item && b.item === item ? 0.16 : 0;
      b.material.emissive.setRGB(on, on, on);
      b.frameMaterial.emissive.setRGB(on, on, on);
    }
    return true;
  }
  function pick(x, y, width, height) {
    if (VIEWS[currentName].quiet) return null;
    ndc.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(blocks.filter((b) => b.holder.visible).map((b) => (b.state.hollow > 0.5 ? b.wire : b.solid)), false);
    // an empty frame is hard to hit, so its whole box counts
    let best = hits[0] ? { d: hits[0].distance, b: blocks[hits[0].object.userData.block] } : null;
    const box = new THREE.Box3();
    const at = new THREE.Vector3();
    for (const b of blocks) {
      if (!b.holder.visible || b.state.hollow < 0.5) continue;
      box.setFromCenterAndSize(b.holder.position, b.state.s);
      if (ray.ray.intersectBox(box, at)) {
        const d = at.distanceTo(ray.ray.origin);
        if (!best || d < best.d) best = { d, b };
      }
    }
    highlight(best ? best.b.item : null);
    return best ? best.b : null;
  }

  // ------------------------------------------------------------------ camera
  // Finds the distance and the centre that make a view fill the free part of the window.
  function fit(name, region, height, rem) {
    const view = VIEWS[name];
    const pad = { l: 1, r: 1, t: 1, b: 3.4, ...(view.pad || {}) };
    const left = region.left + pad.l * rem;
    const right = region.right - pad.r * rem;
    const top = region.top + pad.t * rem;
    const bottom = region.bottom - pad.b * rem;
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
    const hx = (Math.max(80, right - left) / height) * tan;
    const hy = (Math.max(80, bottom - top) / height) * tan;
    const az = THREE.MathUtils.degToRad(view.az || 0);
    const el = THREE.MathUtils.degToRad(view.el || 20);
    const [a, b] = view.bounds;
    const look = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const f = dir.clone().negate();
    const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
    const u = new THREE.Vector3().crossVectors(r, f);
    const corners = [];
    for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) corners.push(new THREE.Vector3(x, y, z));
    let d = 60;
    const v = new THREE.Vector3();
    for (let i = 0; i < 30; i++) {
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const c of corners) {
        v.copy(c).sub(look);
        const depth = Math.max(1, d + v.dot(f));
        const x = v.dot(r) / depth;
        const y = v.dot(u) / depth;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      look.addScaledVector(r, ((x0 + x1) / 2) * d).addScaledVector(u, ((y0 + y1) / 2) * d);
      d *= Math.max((x1 - x0) / 2 / hx, (y1 - y0) / 2 / hy);
    }
    return { look, d, az, el, cx: (left + right) / 2, cy: (top + bottom) / 2 };
  }

  function place(pose, yaw, pitch, width, height) {
    const az = pose.az + yaw;
    const el = Math.max(0.05, Math.min(1.5, pose.el + pitch));
    camera.position.set(
      pose.look.x + Math.sin(az) * Math.cos(el) * pose.d,
      pose.look.y + Math.sin(el) * pose.d,
      pose.look.z + Math.cos(az) * Math.cos(el) * pose.d,
    );
    camera.lookAt(pose.look);
    // on a small screen the camera stands far away, so the visible range moves with it
    camera.near = Math.max(1, pose.d - 120);
    camera.far = pose.d + 160;
    camera.setViewOffset(width, height, width / 2 - pose.cx, height / 2 - pose.cy, width, height);
    sun.target.position.set(pose.look.x, 0, pose.look.z);
    sun.position.set(pose.look.x - 26, 52, pose.look.z + 30);
    sun.target.updateMatrixWorld();
    camera.updateMatrixWorld();
  }

  function resize(width, height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  return {
    camera,
    show,
    step,
    fit,
    place,
    pick,
    clearPick: () => highlight(null),
    // true while blocks or axes are still moving
    busy: (now) => now < started + duration + 900 || (currentName === 'thanks' && !calm),
    resize,
    render: () => renderer.render(scene, camera),
  };
}
