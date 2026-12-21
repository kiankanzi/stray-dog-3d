import * as THREE from 'three';

// The talk starts at burning noon, as the story does, and ends at dusk beside the road.
// `tod` runs from 0 (noon) to 1 (dusk).
const KEYS = [
  {
    t: 0,
    elevation: 57, azimuth: 204,
    sun: '#fff3d9', sunPower: 3.5,
    skyLight: '#d6e6f2', groundLight: '#d2b283', hemi: 1.15,
    top: '#6ea3d1', horizon: '#eadfc6', fog: '#e7dabd',
    fogNear: 70, fogFar: 520,
  },
  {
    t: 0.5,
    elevation: 40, azimuth: 236,
    sun: '#ffe6bd', sunPower: 3.1,
    skyLight: '#cfdcec', groundLight: '#cfa977', hemi: 1.1,
    top: '#5f96cb', horizon: '#eed7ae', fog: '#ead3a9',
    fogNear: 70, fogFar: 500,
  },
  {
    t: 0.8,
    elevation: 15, azimuth: 262,
    sun: '#ffb163', sunPower: 2.7,
    skyLight: '#c4b5cb', groundLight: '#b98a62', hemi: 0.85,
    top: '#56709f', horizon: '#f4b56c', fog: '#e4b584',
    fogNear: 60, fogFar: 460,
  },
  {
    t: 1,
    elevation: 5, azimuth: 272,
    sun: '#ff8d4f', sunPower: 2.5,
    skyLight: '#a99dc6', groundLight: '#8c6c68', hemi: 1.2,
    top: '#353b6c', horizon: '#f0915a', fog: '#b98877',
    fogNear: 60, fogFar: 430,
  },
].map((k) => ({
  ...k,
  sun: new THREE.Color(k.sun),
  skyLight: new THREE.Color(k.skyLight),
  groundLight: new THREE.Color(k.groundLight),
  top: new THREE.Color(k.top),
  horizon: new THREE.Color(k.horizon),
  fog: new THREE.Color(k.fog),
}));

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * p;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  uniform float uGlow;
  uniform float uCurve;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float h = clamp(d.y, 0.0, 1.0);
    vec3 col = mix(uHorizon, uTop, pow(h, uCurve));
    // dust haze lying on the horizon
    col = mix(col, uHorizon, smoothstep(0.16, -0.02, d.y));
    float s = max(dot(d, uSunDir), 0.0);
    col += uSun * (pow(s, 900.0) * 3.0 + pow(s, 60.0) * 0.35 + pow(s, 6.0) * uGlow);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createSky(scene) {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uGlow: { value: 0.1 },
    uCurve: { value: 0.48 },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 16),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  scene.add(dome);

  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 420;
  const span = 46;
  sun.shadow.camera.left = -span;
  sun.shadow.camera.right = span;
  sun.shadow.camera.top = span;
  sun.shadow.camera.bottom = -span;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.35;
  scene.add(sun);
  scene.add(sun.target);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
  scene.add(hemi);

  scene.fog = new THREE.Fog(0xffffff, 60, 500);

  const dir = new THREE.Vector3();
  const state = { tod: -1 };

  function set(tod, focus) {
    let i = 0;
    while (i < KEYS.length - 2 && tod > KEYS[i + 1].t) i++;
    const a = KEYS[i];
    const b = KEYS[i + 1];
    const k = THREE.MathUtils.clamp((tod - a.t) / (b.t - a.t), 0, 1);
    const mix = (key) => a[key] + (b[key] - a[key]) * k;

    const elevation = THREE.MathUtils.degToRad(mix('elevation'));
    const azimuth = THREE.MathUtils.degToRad(mix('azimuth'));
    // azimuth is measured clockwise from north (-z); x is east
    dir.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation));

    sun.color.lerpColors(a.sun, b.sun, k);
    sun.intensity = mix('sunPower');
    sun.target.position.copy(focus);
    sun.position.copy(focus).addScaledVector(dir, 180);

    hemi.color.lerpColors(a.skyLight, b.skyLight, k);
    hemi.groundColor.lerpColors(a.groundLight, b.groundLight, k);
    hemi.intensity = mix('hemi');

    uniforms.uTop.value.lerpColors(a.top, b.top, k);
    uniforms.uHorizon.value.lerpColors(a.horizon, b.horizon, k);
    uniforms.uSun.value.copy(sun.color);
    uniforms.uSunDir.value.copy(dir);
    const dusk = THREE.MathUtils.smoothstep(tod, 0.6, 1);
    uniforms.uGlow.value = 0.08 + 0.26 * dusk;
    uniforms.uCurve.value = 0.48 - 0.16 * dusk;

    scene.fog.color.lerpColors(a.fog, b.fog, k);
    scene.fog.near = mix('fogNear');
    scene.fog.far = mix('fogFar');
    state.tod = tod;
  }

  return { set, dome, sun, hemi, state };
}
