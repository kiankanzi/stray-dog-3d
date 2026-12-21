import * as THREE from 'three';
import { createSky } from './sky.js';
import { buildTown, buildOutskirts, buildHighWall, C, PLACES, SHOPS } from './town.js';
import { buildFigures, PEOPLE } from './figures.js';
import { buildMarkers, buildWalls } from './charts.js';
import { smoothstep } from './util.js';

// Everything a stop can change in the square, each from 0 to 1.
export const DEFAULT_PARAMS = {
  markers: 0, // the 25 item markers
  pairs: 0, // each marker shows its two renderings as two bricks
  walls: 0, // the two brick walls of Table 2
  desertN: 0,
  desertS: 0,
  fieldsN: 0,
  fieldsS: 0,
  mudWall: 0,
  glowPlace: 0, // foreign marks on the place
  glowPeople: 0, // foreign marks on the people
  ending: 0, // the roadside at dusk
};

const headOf = (key) => {
  const p = PEOPLE.find((q) => q.key === key);
  const h = p.pose === 'sit' ? 1.45 : p.pose === 'crouch' ? 1.35 : 2.15;
  return new THREE.Vector3(p.x, p.y + h * p.size, p.z);
};

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.3, 1800);

  const sky = createSky(scene);
  const town = buildTown(scene);
  const outskirts = buildOutskirts(scene);
  const highWall = buildHighWall(scene);
  const figures = buildFigures(scene);
  const markers = buildMarkers(scene);
  const walls = buildWalls(scene);

  // lamps that come on in the teahouses towards dusk
  const lampMaterial = new THREE.MeshBasicMaterial({ color: '#ffcf80' });
  const lamps = SHOPS.filter((s) => s.kind === 'teahouse' || s.kind === 'attari').map((s) => {
    const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), lampMaterial);
    bulb.position.set(s.x - 1.1, 2.55, PLACES.shopZ + 1.2);
    const light = new THREE.PointLight('#ffb866', 0, 22, 1.8);
    light.position.copy(bulb.position);
    scene.add(bulb, light);
    return { bulb, light };
  });

  const glaze = new THREE.Color(C.glaze);
  const white = new THREE.Color('#ffffff');
  const waterGlow = new THREE.Color('#8ff3e6');
  const copingBase = new THREE.Color(C.mudDark);

  const anchors = {
    walls: walls.anchors,
    desert: new THREE.Vector3(150, 16, -52),
    fields: new THREE.Vector3(150, 13, 74),
    jub: new THREE.Vector3(-13.5, 0.35, PLACES.jubZ),
    jubNear: new THREE.Vector3(-1.5, 0.3, PLACES.jubZ),
    rahAb: new THREE.Vector3(PLACES.gardenX - 0.4, 0.95, PLACES.jubZ),
    bowls: new THREE.Vector3(6.1, 0.8, 3.5),
    seeds: new THREE.Vector3(7.55, 0.95, 3.7),
    wash: headOf('owner'),
    curse: headOf('apprentice'),
    call: headOf('guestC'),
    dog: new THREE.Vector3(PLACES.dog.x + 0.2, 0.75, PLACES.dog.z),
    mudWall: highWall.top,
    farDesert: new THREE.Vector3(104, 7, -60),
  };

  const focus = new THREE.Vector3();

  function apply(params, tod, look, time, still) {
    focus.copy(look);
    focus.y = 0;
    sky.set(tod, focus);
    sky.dome.position.copy(camera.position);

    town.waterMap.offset.x = still ? 0 : -time * 0.035;
    town.water.material.color.lerpColors(white, waterGlow, params.glowPlace);
    town.water.material.emissive.copy(glaze).multiplyScalar(params.glowPlace * 0.75);
    town.foliage.rotation.z = still ? 0 : Math.sin(time * 0.45) * 0.008;
    town.foliage.rotation.x = still ? 0 : Math.cos(time * 0.37) * 0.006;

    const rise = smoothstep(0, 1, params.mudWall);
    highWall.group.visible = rise > 0.002;
    highWall.group.scale.y = Math.max(0.02, rise);
    highWall.coping.material.color.lerpColors(copingBase, glaze, params.glowPlace);
    highWall.coping.material.emissive.copy(glaze).multiplyScalar(params.glowPlace * 0.6);
    renderer.toneMappingExposure = 1 + 0.22 * smoothstep(0.84, 1, tod);

    outskirts.set('desertNorth', params.desertN);
    outskirts.set('desertSouth', params.desertS);
    outskirts.set('fieldsNorth', params.fieldsN);
    outskirts.set('fieldsSouth', params.fieldsS);

    figures.people.material.emissive.copy(glaze).multiplyScalar(params.glowPeople * 0.9);
    const atRoadside = params.ending >= 0.5;
    figures.dog.visible = !atRoadside;
    figures.ending.visible = atRoadside;
    figures.update(time, still);

    markers.update(params.markers, still ? 0 : time, params.pairs);
    walls.update(params.walls);

    const dusk = smoothstep(0.72, 1, tod);
    for (const lamp of lamps) {
      lamp.bulb.visible = dusk > 0.02;
      lamp.bulb.scale.setScalar(0.4 + dusk);
      lamp.light.intensity = dusk * 46;
    }
  }

  function resize(width, height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  return {
    renderer,
    scene,
    camera,
    anchors,
    markers,
    apply,
    resize,
    render: () => renderer.render(scene, camera),
  };
}
