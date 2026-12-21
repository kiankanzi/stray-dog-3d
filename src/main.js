import '@fontsource-variable/markazi-text';
import * as THREE from 'three';
import { STOPS, itemDetail } from './data/stops.js';
import { createWorld, DEFAULT_PARAMS } from './world/world.js';
import { PLACES } from './world/town.js';
import { clamp01, easeInOut, lerp } from './world/util.js';
import { createLabels } from './ui/labels.js';
import { createAppendix } from './ui/appendix.js';
import { createPresenter, createSync } from './ui/presenter.js';

const query = new URLSearchParams(window.location.search);
const STILL = query.has('still'); // freezes all motion, for screenshots and printing
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = window.matchMedia('(max-width: 860px), (max-aspect-ratio: 1 / 1)');

const clampIndex = (i) => Math.max(0, Math.min(STOPS.length - 1, i));

function readIndex() {
  const fromHash = window.location.hash.match(/(\d+)/);
  const fromQuery = query.get('stop');
  const n = fromHash ? Number(fromHash[1]) : fromQuery ? Number(fromQuery) : 1;
  return clampIndex((Number.isFinite(n) ? n : 1) - 1);
}

// How fast each part of the scene comes and goes, per second.
const RISE = { markers: 0.6, pairs: 0.7, walls: 0.36, desertN: 0.75, desertS: 0.75, fieldsN: 0.75, fieldsS: 0.75, mudWall: 0.7, glowPlace: 1.1, glowPeople: 1.1 };
const FALL = { markers: 3, pairs: 2.5, walls: 3, desertN: 1.4, desertS: 1.4, fieldsN: 1.4, fieldsS: 1.4, mudWall: 1.4, glowPlace: 2, glowPeople: 2 };

if (query.has('presenter')) {
  createPresenter(document.getElementById('presenter'), readIndex());
} else {
  boot();
}

async function boot() {
  const canvas = document.getElementById('scene');
  const panel = document.getElementById('panel');
  const body = document.body;

  // the shop signs are painted with this face, so wait for it (briefly) before building the town
  try {
    await Promise.race([
      document.fonts.load('700 84px "Markazi Text Variable"', 'قهوه‌خانه'),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);
  } catch {
    // the signs fall back to a system face
  }

  let world = null;
  try {
    world = createWorld(canvas);
  } catch (error) {
    console.warn('The 3D scene could not start, so the text is shown on its own.', error);
    body.classList.add('no-webgl');
  }
  const labels = world ? createLabels(document.getElementById('labels'), world) : null;
  const appendix = createAppendix(document.getElementById('appendix'));

  // ------------------------------------------------------------------ state
  let index = -1;
  let flight = null;
  let time = 0;
  let last = performance.now();
  let swapTimer = 0;
  const current = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 42, tod: 0 };
  const params = { ...DEFAULT_PARAMS };
  let targetParams = { ...DEFAULT_PARAMS };
  const orbit = { yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0 };
  const shift = { x: 0, y: 0, tx: 0, ty: 0 };
  let stickyCategory = null;

  const sync = createSync((i) => {
    if (i === null) sync.send(index);
    else goTo(i, { silent: true });
  });

  // ------------------------------------------------------------------ route
  const ticks = document.getElementById('ticks');
  STOPS.forEach((stop, i) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.title = stop.title;
    button.setAttribute('aria-label', `Stop ${i + 1}: ${stop.title}`);
    button.addEventListener('click', () => goTo(i));
    li.appendChild(button);
    ticks.appendChild(li);
  });
  const whereSection = document.getElementById('where-section');
  const whereCount = document.getElementById('where-count');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnNotes = document.getElementById('btn-notes');
  const btnItems = document.getElementById('btn-items');
  const btnKeys = document.getElementById('btn-keys');
  const notes = document.getElementById('notes');
  const notesText = document.getElementById('notes-text');
  const keys = document.getElementById('keys');

  function updateRoute() {
    const stop = STOPS[index];
    whereSection.textContent = stop.section;
    whereCount.textContent = `${index + 1} of ${STOPS.length}`;
    [...ticks.children].forEach((li, i) => {
      li.classList.toggle('is-past', i < index);
      li.classList.toggle('is-here', i === index);
      const button = li.firstChild;
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    ticks.style.setProperty('--progress', `${((index + 0.5) / STOPS.length) * 100}%`);
    btnPrev.disabled = index === 0;
    btnNext.disabled = index === STOPS.length - 1;
    notesText.textContent = stop.notes;
    document.title = `The Stray Dog in two translations (${index + 1} of ${STOPS.length})`;
  }

  // ------------------------------------------------------------------ panel
  function measureShift() {
    const rect = panel.getBoundingClientRect();
    const layout = body.dataset.layout;
    if (layout === 'side' && !SMALL.matches) {
      shift.tx = rect.width * 0.85 * 0.5;
      shift.ty = 0;
    } else if (layout === 'side') {
      shift.tx = 0;
      shift.ty = rect.height * 0.4;
    } else {
      shift.tx = 0;
      shift.ty = rect.height * 0.3;
    }
  }

  // If a stop's text is taller than the screen (a 4:3 projector, a small laptop), scale it down to fit.
  function fitPanel() {
    const fit = panel.firstElementChild;
    if (!fit) return;
    fit.style.zoom = '';
    if (body.dataset.layout !== 'side' || SMALL.matches) return;
    const style = window.getComputedStyle(panel);
    const room = panel.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    let zoom = 1;
    for (let pass = 0; pass < 4; pass++) {
      const needed = fit.getBoundingClientRect().height;
      if (needed <= room + 1) break;
      zoom = Math.max(0.6, zoom * (room / needed) * 0.99);
      fit.style.zoom = String(zoom);
    }
  }

  function setHighlight(cat) {
    if (world) world.markers.setHighlight(cat);
    if (labels) labels.setHighlight(cat);
  }

  function wireCategories() {
    const buttons = [...panel.querySelectorAll('.cat')];
    for (const button of buttons) {
      const cat = button.dataset.cat;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('pointerenter', () => setHighlight(cat));
      button.addEventListener('focus', () => setHighlight(cat));
      button.addEventListener('pointerleave', () => setHighlight(stickyCategory));
      button.addEventListener('blur', () => setHighlight(stickyCategory));
      button.addEventListener('click', () => {
        stickyCategory = stickyCategory === cat ? null : cat;
        for (const other of buttons) other.setAttribute('aria-pressed', String(other.dataset.cat === stickyCategory));
        setHighlight(stickyCategory);
      });
    }
  }

  function setItem(no) {
    if (world) world.markers.setItem(no);
    if (labels) labels.setItem(no);
  }

  // Pointing at a pair of bricks shows that item's two renderings and picks it out in the square.
  function wirePairs() {
    const buttons = [...panel.querySelectorAll('.pairbtn')];
    const detail = panel.querySelector('.mx-detail');
    if (!buttons.length || !detail) return;
    const idle = detail.innerHTML;
    let sticky = null;
    const show = (no) => {
      setItem(no);
      detail.innerHTML = no ? itemDetail(no) : idle;
      for (const button of buttons) button.setAttribute('aria-pressed', String(Number(button.dataset.no) === sticky));
    };
    for (const button of buttons) {
      const no = Number(button.dataset.no);
      button.addEventListener('pointerenter', () => show(no));
      button.addEventListener('focus', () => show(no));
      button.addEventListener('pointerleave', () => show(sticky));
      button.addEventListener('blur', () => show(sticky));
      button.addEventListener('click', () => {
        sticky = sticky === no ? null : no;
        show(sticky ?? no);
      });
    }
  }

  function showStop(stop) {
    body.dataset.layout = stop.layout;
    body.dataset.wide = stop.wide ? 'true' : 'false';
    body.dataset.dense = stop.dense ? 'true' : 'false';
    panel.innerHTML = `<div class="fit">${stop.html}</div>`;
    panel.scrollTop = 0;
    fitPanel();
    stickyCategory = null;
    setHighlight(null);
    setItem(null);
    wireCategories();
    wirePairs();
    measureShift();
  }

  function swapPanel(stop, instant, delay) {
    window.clearTimeout(swapTimer);
    if (instant) {
      showStop(stop);
      panel.classList.remove('swap');
      return;
    }
    panel.classList.add('swap');
    swapTimer = window.setTimeout(() => {
      showStop(stop);
      swapTimer = window.setTimeout(() => panel.classList.remove('swap'), Math.max(60, delay));
    }, 260);
  }

  // ------------------------------------------------------------- navigation
  function goTo(i, options = {}) {
    const next = clampIndex(i);
    if (next === index) return;
    const first = index < 0;
    index = next;
    const stop = STOPS[index];
    const to = {
      pos: new THREE.Vector3(...stop.cam.pos),
      look: new THREE.Vector3(...stop.cam.look),
      fov: stop.cam.fov,
      tod: stop.tod,
    };
    targetParams = { ...DEFAULT_PARAMS, ...(stop.params || {}) };
    const instant = first || options.instant || STILL || REDUCED;
    let duration = 0;
    if (instant) {
      current.pos.copy(to.pos);
      current.look.copy(to.look);
      current.fov = to.fov;
      current.tod = to.tod;
      Object.assign(params, targetParams);
      flight = null;
    } else {
      const distance = current.pos.distanceTo(to.pos);
      duration = Math.max(1700, Math.min(3900, 1500 + distance * 36));
      flight = {
        from: { pos: current.pos.clone(), look: current.look.clone(), fov: current.fov, tod: current.tod },
        to,
        start: performance.now(),
        duration,
        lift: distance > 16 ? Math.min(12, distance * 0.1) : 0,
        swerve: aroundTheTree(current.pos, to.pos),
      };
    }
    orbit.targetYaw = 0;
    orbit.targetPitch = 0;
    if (labels) labels.setActive(stop.labels);
    swapPanel(stop, instant, duration * 0.36);
    updateRoute();
    if (!first) window.history.replaceState(null, '', `#/${index + 1}`);
    if (!options.silent) sync.send(index);
  }

  // A straight flight across the square would pass through the plane tree, so bend the path around it.
  function aroundTheTree(a, b) {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const length2 = dx * dx + dz * dz;
    if (length2 < 4) return null;
    const u = ((PLACES.tree.x - a.x) * dx + (PLACES.tree.z - a.z) * dz) / length2;
    if (u < 0.12 || u > 0.88) return null;
    const ox = a.x + u * dx - PLACES.tree.x;
    const oz = a.z + u * dz - PLACES.tree.z;
    const d = Math.hypot(ox, oz);
    const clear = 10.5;
    if (d >= clear) return null;
    const length = Math.sqrt(length2);
    const nx = d > 0.05 ? ox / d : -dz / length;
    const nz = d > 0.05 ? oz / d : dx / length;
    const push = (clear - d) * Math.min(2.2, 1 / Math.sin(Math.PI * u));
    return { x: nx * push, z: nz * push };
  }

  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  function toggleNotes(force) {
    const show = force ?? notes.hidden;
    notes.hidden = !show;
    btnNotes.setAttribute('aria-pressed', String(show));
    if (show) toggleKeys(false);
  }
  function toggleKeys(force) {
    const show = force ?? keys.hidden;
    keys.hidden = !show;
    btnKeys.setAttribute('aria-expanded', String(show));
    if (show) toggleNotes(false);
  }
  function openPresenter() {
    const url = `${window.location.pathname}?presenter=1#/${index + 1}`;
    window.open(url, 'stray-dog-presenter', 'width=1000,height=660');
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }

  btnPrev.addEventListener('click', prev);
  btnNext.addEventListener('click', next);
  btnNotes.addEventListener('click', () => toggleNotes());
  btnItems.addEventListener('click', () => appendix.open());
  btnKeys.addEventListener('click', () => toggleKeys());

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (appendix.isOpen) {
      if (key === 'a' || key === 'A') appendix.close();
      return;
    }
    const onControl = event.target instanceof Element && event.target.closest('button, a, input, select, textarea');
    if (key === 'ArrowRight' || key === 'PageDown' || ((key === ' ' || key === 'Enter') && !onControl)) {
      event.preventDefault();
      next();
    } else if (key === 'ArrowLeft' || key === 'PageUp' || (key === 'Backspace' && !onControl)) {
      event.preventDefault();
      prev();
    } else if (key === 'Home') {
      goTo(0);
    } else if (key === 'End') {
      goTo(STOPS.length - 1);
    } else if (key === 'n' || key === 'N') {
      toggleNotes();
    } else if (key === 'a' || key === 'A') {
      appendix.open();
    } else if (key === 'p' || key === 'P') {
      openPresenter();
    } else if (key === 'f' || key === 'F') {
      toggleFullscreen();
    } else if (key === '?' || key === 'k' || key === 'K') {
      toggleKeys();
    } else if (key === 'Escape') {
      toggleNotes(false);
      toggleKeys(false);
    }
  });

  window.addEventListener('hashchange', () => goTo(readIndex()));

  // drag on the scene to look around; a plain click moves on
  const pointer = { down: false, moved: false, x: 0, y: 0, yaw: 0, pitch: 0 };
  canvas.addEventListener('pointerdown', (event) => {
    pointer.down = true;
    pointer.moved = false;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.yaw = orbit.targetYaw;
    pointer.pitch = orbit.targetPitch;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!pointer.down) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) pointer.moved = true;
    if (!pointer.moved) return;
    orbit.targetYaw = Math.max(-0.8, Math.min(0.8, pointer.yaw - dx * 0.0042));
    orbit.targetPitch = Math.max(-0.16, Math.min(0.34, pointer.pitch + dy * 0.003));
  });
  const release = (event) => {
    if (!pointer.down) return;
    pointer.down = false;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (!pointer.moved && event.type === 'pointerup' && event.button === 0) next();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  // swipe across the text to move, on touch screens
  let touchStart = null;
  panel.addEventListener('touchstart', (event) => {
    const t = event.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  panel.addEventListener('touchend', (event) => {
    if (!touchStart) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx < 0) next();
      else prev();
    }
  }, { passive: true });

  // ------------------------------------------------------------------ frame
  const offset = new THREE.Vector3();
  const spherical = new THREE.Spherical();
  const eye = new THREE.Vector3();
  let width = 0;
  let height = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    if (world) world.resize(width, height);
    fitPanel();
    measureShift();
  }
  window.addEventListener('resize', resize);
  SMALL.addEventListener('change', resize);

  function frame(now) {
    window.requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!STILL) time += dt;

    let k = 1;
    if (flight) {
      k = clamp01((now - flight.start) / flight.duration);
      const e = easeInOut(k);
      current.pos.lerpVectors(flight.from.pos, flight.to.pos, e);
      current.pos.y += Math.sin(Math.PI * e) * flight.lift;
      if (flight.swerve) {
        current.pos.x += Math.sin(Math.PI * e) * flight.swerve.x;
        current.pos.z += Math.sin(Math.PI * e) * flight.swerve.z;
      }
      current.look.lerpVectors(flight.from.look, flight.to.look, e);
      current.fov = lerp(flight.from.fov, flight.to.fov, e);
      current.tod = lerp(flight.from.tod, flight.to.tod, e);
      if (k >= 1) flight = null;
    }

    for (const key of Object.keys(RISE)) {
      const target = targetParams[key];
      if (target > params[key]) {
        if (k > 0.55) params[key] = Math.min(target, params[key] + RISE[key] * dt);
      } else if (target < params[key]) {
        params[key] = Math.max(target, params[key] - FALL[key] * dt);
      }
    }
    if (k >= 0.5) params.ending = targetParams.ending;

    const ease = 1 - Math.exp(-dt * 6);
    orbit.yaw += (orbit.targetYaw - orbit.yaw) * ease;
    orbit.pitch += (orbit.targetPitch - orbit.pitch) * ease;
    const settle = STILL ? 1 : 1 - Math.exp(-dt * 3.2);
    shift.x += (shift.tx - shift.x) * settle;
    shift.y += (shift.ty - shift.y) * settle;

    if (world) {
      const camera = world.camera;
      offset.copy(current.pos).sub(current.look);
      spherical.setFromVector3(offset);
      const drift = STILL ? 0 : Math.sin(time * 0.17) * 0.012;
      spherical.theta += orbit.yaw + drift;
      spherical.phi = Math.max(0.25, Math.min(Math.max(spherical.phi, 1.52), spherical.phi - orbit.pitch));
      offset.setFromSpherical(spherical);
      eye.copy(current.look).add(offset);
      eye.y = Math.max(0.5, eye.y + (STILL ? 0 : Math.sin(time * 0.23) * 0.03));
      camera.position.copy(eye);
      // on squarer screens and phones the free part of the frame is narrow, so widen the lens to keep the subject in it
      const freeWidth = Math.max(1, width - 2 * Math.abs(shift.x));
      const widen = Math.min(1.6, Math.max(1, height / freeWidth));
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(current.fov) / 2) * widen));
      camera.setViewOffset(width, height, -shift.x, shift.y, width, height);
      camera.lookAt(current.look);
      world.apply(params, current.tod, current.look, time, STILL);
      world.render();
      labels.update(camera, width, height, k > 0.72);
    }
    window.__frames = (window.__frames || 0) + 1;
  }

  resize();
  goTo(readIndex(), { silent: true });
  shift.x = shift.tx;
  shift.y = shift.ty;
  toggleNotes(query.has('notes'));
  window.requestAnimationFrame(frame);
  sync.send(index);
  window.__goTo = goTo;
}
