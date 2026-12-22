import * as THREE from 'three';

// The last slide: the 50 blocks of the charts come together as Pat, sitting and facing the audience.
// He is described standing square to +z (x to the right, y up); the whole figure is turned at the end.

const COAT = '#b9743c';
const DARK = '#7f4a27';
const LIGHT = '#ecd3ae';
const BLACK = '#26211f';
const WHITE = '#ffffff';
const TONGUE = '#e58c8c';

const TURN = -0.7; // the body stands three-quarters on, so that the tail can be seen
const UP = new THREE.Vector3(0, 1, 0);
const SIDE = new THREE.Vector3(1, 0, 0);
const AHEAD = new THREE.Vector3(0, 0, 1);
const turn = new THREE.Quaternion().setFromAxisAngle(UP, TURN);
const v3 = (a) => new THREE.Vector3(...a);

// size, centre, colour, tilt around x, tilt around z, the joints the part hangs on (innermost first)
const PARTS = [];
const part = (s, c, color, { rx = 0, rz = 0, on = [] } = {}) => PARTS.push({ s, c, color, rx, rz, on });
const both = (s, [x, y, z], color, o = {}) => {
  part(s, [x, y, z], color, o);
  part(s, [-x, y, z], color, { ...o, rz: -(o.rz || 0) });
};

// body: rump, back, chest, bib, neck, ruff, saddle, shoulders
part([3.1, 2.5, 2.9], [0, 1.4, -1.6], COAT);
part([2.9, 3, 2.5], [0, 3, -0.75], COAT, { rx: 0.45 });
part([2.7, 2.7, 2.3], [0, 4.5, 0.2], COAT, { rx: 0.28 });
part([1.7, 2.7, 0.6], [0, 4.1, 1.42], LIGHT, { rx: 0.16 });
part([1.8, 2, 1.8], [0, 6.1, 0.55], COAT, { rx: 0.2 });
part([1.35, 1.3, 0.5], [0, 5.75, 1.42], LIGHT, { rx: 0.12 });
part([2.2, 3, 0.5], [0, 3.55, -1.95], DARK, { rx: 0.45 });
both([0.5, 2, 1.7], [1.4, 4.2, 0.35], COAT, { rx: 0.28 });
// front legs, paws and the black spots
both([0.95, 2.5, 1.05], [0.85, 2.7, 1.2], COAT, { rx: -0.08 });
both([0.8, 1.8, 0.85], [0.85, 1.1, 1.35], COAT);
both([1, 0.5, 1.4], [0.85, 0.25, 1.75], LIGHT);
part([0.34, 0.5, 0.1], [0.98, 2.3, 1.73], BLACK, { rx: -0.08 });
part([0.3, 0.36, 0.1], [-0.72, 1.35, 1.78], BLACK);
// haunches and hind feet
both([1.2, 2.2, 2.8], [1.7, 1.4, -0.95], COAT);
both([1, 1.1, 1.8], [1.6, 2.6, -1.1], COAT);
both([0.9, 0.5, 2.3], [1.9, 0.25, 0.45], COAT);
both([0.94, 0.46, 0.6], [1.9, 0.23, 1.6], LIGHT);
// head
const HEAD = { on: ['head'] };
part([2.5, 2, 2.2], [0, 7.95, 0.95], COAT, HEAD);
part([2, 0.5, 1.7], [0, 9.05, 0.85], COAT, HEAD);
part([1.35, 0.95, 1.7], [0, 7.6, 2.65], LIGHT, HEAD);
part([1.1, 0.36, 1.35], [0, 6.98, 2.45], LIGHT, { rx: 0.12, on: ['jaw', 'head'] });
part([0.66, 0.46, 0.36], [0, 8.02, 3.5], BLACK, HEAD);
part([0.56, 0.75, 0.14], [0, 6.78, 3.12], TONGUE, { rx: -0.22, on: ['jaw', 'head'] });
both([0.42, 2.1, 1.25], [1.42, 7.45, 0.7], DARK, { rz: 0.1, on: ['head'] });
both([0.5, 0.6, 1.15], [1.28, 8.65, 0.7], DARK, { rz: 0.35, on: ['head'] });
both([0.4, 0.46, 0.14], [0.66, 8.3, 2.07], BLACK, { on: ['blink', 'head'] });
for (const x of [0.74, -0.58]) part([0.15, 0.15, 0.06], [x, 8.42, 2.15], WHITE, { on: ['blink', 'head'] });
both([0.52, 0.17, 0.14], [0.7, 8.74, 2.07], LIGHT, { rz: -0.24, on: ['head'] });
both([0.5, 0.85, 1.2], [0.98, 7.35, 1.6], COAT, HEAD);
part([0.46, 1.05, 0.12], [0, 8.55, 2.06], LIGHT, HEAD);
// tail: six pieces that curve up, each hanging on the one before
const TAIL = [
  [0.62, 0.3], [0.74, 0.5], [0.88, 0.75], [0.9, 0.98], [0.74, 1.14], [0.5, 1.25],
];
const tailJoints = [];
{
  const at = new THREE.Vector3(0, 1.3, -2.85);
  const on = [];
  TAIL.forEach(([thick, up], i) => {
    const along = new THREE.Vector3(0, Math.sin(up), -Math.cos(up));
    tailJoints.push(at.clone());
    on.unshift(`tail${i}`);
    const c = at.clone().addScaledVector(along, 0.5);
    part([thick, thick, 1.18], c.toArray(), i === 5 ? LIGHT : i === 4 ? DARK : COAT, { rx: up, on: [...on] });
    at.addScaledVector(along, 0.94);
  });
}

if (PARTS.length !== 50) throw new Error(`Pat needs 50 blocks and has ${PARTS.length}`);

// ------------------------------------------------------------- from local to chart space
const NECK = v3([0, 6.7, 0.7]);
const faceUs = new THREE.Quaternion().setFromAxisAngle(UP, -TURN); // the head turns back towards the audience
const lift = new THREE.Quaternion().setFromAxisAngle(SIDE, -0.1); // and looks up a little, at the camera

const blocks = PARTS.map(({ s, c, color, rx, rz, on }) => {
  const centre = v3(c);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz));
  if (on.includes('head')) {
    const h = faceUs.clone().multiply(lift);
    centre.sub(NECK).applyQuaternion(h).add(NECK);
    q.premultiply(h);
  }
  centre.applyQuaternion(turn);
  q.premultiply(turn);
  // the stage keeps the foot of a block, not its centre
  return { p: [centre.x, centre.y - s[1] / 2, centre.z], s, q: q.toArray(), color, on };
});

export const dogView = {
  blocks,
  labels: [],
  bounds: [[-3.4, 0, -4], [5, 9.4, 3.6]],
  az: 0,
  el: 9,
  pad: { l: 2, r: 5, t: 5, b: 5 },
  quiet: true, // these blocks are no longer data, so pointing at them says nothing
};

// ------------------------------------------------------------------------------ motion
const pivots = { head: NECK.clone().applyQuaternion(turn), jaw: v3([0, 7.1, 1.7]) };
{
  const h = faceUs.clone().multiply(lift);
  pivots.jaw.sub(NECK).applyQuaternion(h).add(NECK).applyQuaternion(turn);
}
tailJoints.forEach((p, i) => (pivots[`tail${i}`] = p.applyQuaternion(turn)));

// Where he looks: mostly straight at the audience, now and then to one side, sometimes with his head tilted.
const LOOKS = [
  { yaw: 0, roll: 0 }, { yaw: 0, roll: 0.2 }, { yaw: 0, roll: 0 }, { yaw: 0.2, roll: 0.02 },
  { yaw: 0, roll: 0 }, { yaw: 0, roll: -0.18 }, { yaw: 0, roll: 0 }, { yaw: -0.2, roll: -0.02 },
];
const HOLD = 2.6;
const smooth = (t) => t * t * (3 - 2 * t);

const joints = Object.fromEntries(Object.keys(pivots).map((k) => [k, { pivot: pivots[k], q: new THREE.Quaternion() }]));
const roll = new THREE.Quaternion();
let blink = 1;

/** Sets the joints for a moment. `t` is in seconds, `amount` fades the motion in from the resting pose. */
export function moveDog(t, amount) {
  const wag = t * Math.PI * 2 * 1.7;
  const joy = amount * (0.85 + 0.15 * Math.sin(t * 0.8));
  for (let i = 0; i < 6; i++) {
    const swing = (i === 0 ? 0.46 : 0.13) * Math.sin(wag - i * 0.45);
    joints[`tail${i}`].q.setFromAxisAngle(UP, swing * joy);
  }
  const n = Math.floor(t / HOLD);
  const from = LOOKS[n % LOOKS.length];
  const to = LOOKS[(n + 1) % LOOKS.length];
  const e = smooth(Math.max(0, Math.min(1, ((t % HOLD) - (HOLD - 0.55)) / 0.55)));
  joints.head.q.setFromAxisAngle(UP, (from.yaw + (to.yaw - from.yaw) * e) * amount);
  roll.setFromAxisAngle(AHEAD, (from.roll + (to.roll - from.roll) * e) * amount);
  joints.head.q.multiply(roll);
  joints.jaw.q.setFromAxisAngle(SIDE, (0.03 + 0.03 * Math.sin(t * Math.PI * 2 * 1.9)) * amount);
  const b = t % 3.7;
  blink = b > 3.52 && amount > 0.9 ? 0.12 : 1;
}

/** Applies the joints to one block that already stands in its resting pose. */
export function poseBlock(index, position, quaternion, scale) {
  for (const name of blocks[index].on) {
    if (name === 'blink') {
      scale.y *= blink;
      continue;
    }
    const j = joints[name];
    position.sub(j.pivot).applyQuaternion(j.q).add(j.pivot);
    quaternion.premultiply(j.q);
  }
}
