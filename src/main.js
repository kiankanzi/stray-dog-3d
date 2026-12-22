import '@fontsource-variable/vazirmatn';
import * as THREE from 'three';
import { STOPS, itemDetail } from './data/stops.js';
import { clamp01, createStage } from './scene/stage.js';
import { createLabels } from './ui/labels.js';
import { createAppendix } from './ui/appendix.js';
import { createPresenter, createSync } from './ui/presenter.js';

const query = new URLSearchParams(window.location.search);
const STILL = query.has('still'); // freezes all motion, for screenshots and printing
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = window.matchMedia('(max-width: 860px), (max-aspect-ratio: 1 / 1)');

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const clampIndex = (i) => Math.max(0, Math.min(STOPS.length - 1, i));

function readIndex() {
  const fromHash = window.location.hash.match(/(\d+)/);
  const fromQuery = query.get('stop');
  const n = fromHash ? Number(fromHash[1]) : fromQuery ? Number(fromQuery) : 1;
  return clampIndex((Number.isFinite(n) ? n : 1) - 1);
}

if (query.has('presenter')) {
  createPresenter(document.getElementById('presenter'), readIndex());
} else {
  boot();
}

async function boot() {
  const canvas = document.getElementById('scene');
  const panel = document.getElementById('panel');
  const body = document.body;

  // the letters on the blocks are drawn with this face, so wait for it (briefly)
  try {
    await Promise.race([
      Promise.all([document.fonts.load('700 104px "Vazirmatn Variable"', 'SB'), document.fonts.load('500 20px "Vazirmatn Variable"', 'سگ')]),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);
  } catch {
    // the letters fall back to a system face
  }

  let stage = null;
  try {
    stage = createStage(canvas, { calm: STILL || REDUCED });
  } catch (error) {
    console.warn('The 3D charts could not start, so the text is shown on its own.', error);
    body.classList.add('no-webgl');
  }
  const labels = stage ? createLabels(document.getElementById('labels'), stage.camera) : null;
  const appendix = createAppendix(document.getElementById('appendix'));
  const tooltip = document.getElementById('tooltip');

  // ------------------------------------------------------------------ state
  let index = -1;
  let flight = null;
  let last = performance.now();
  let swapTimer = 0;
  let pose = null; // where the camera is now
  let dirty = true;
  const orbit = { yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0 };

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
    button.setAttribute('aria-label', `Slide ${i + 1}: ${stop.title}`);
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
  let width = window.innerWidth;
  let height = window.innerHeight;

  // The part of the window that the text and the bottom bar leave free for the chart.
  function freeRegion() {
    const rect = panel.getBoundingClientRect();
    const bar = document.getElementById('route').getBoundingClientRect();
    if (SMALL.matches) return { left: 0, right: width, top: 0, bottom: rect.top };
    return { left: rect.right, right: width, top: 0, bottom: bar.top };
  }

  function poseFor(stop) {
    const rem = parseFloat(window.getComputedStyle(document.documentElement).fontSize);
    return stage.fit(stop.view, freeRegion(), height, SMALL.matches ? rem * 0.66 : rem);
  }

  // If a stop's text is taller than the screen (a 4:3 projector, a small laptop), scale it down to fit.
  function fitPanel() {
    const fit = panel.firstElementChild;
    if (!fit) return;
    fit.style.zoom = '';
    if (SMALL.matches) return;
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

  function showStop(stop) {
    body.dataset.layout = stop.layout || 'side';
    panel.innerHTML = `<div class="fit">${stop.html}</div>`;
    panel.scrollTop = 0;
    fitPanel();
  }

  // The text changes at once, so that the camera knows how much room it has; it fades in while the blocks move.
  function swapPanel(stop, instant) {
    window.clearTimeout(swapTimer);
    showStop(stop);
    if (instant) {
      panel.classList.remove('swap');
      return;
    }
    panel.classList.add('swap');
    swapTimer = window.setTimeout(() => panel.classList.remove('swap'), 420);
  }

  // ------------------------------------------------------------- navigation
  function goTo(i, options = {}) {
    const next = clampIndex(i);
    if (next === index) return;
    const first = index < 0;
    index = next;
    const stop = STOPS[index];
    const instant = first || options.instant || STILL || REDUCED;
    hideTooltip();
    swapPanel(stop, instant);
    const now = performance.now();
    if (stage) {
      const to = poseFor(stop);
      if (instant) {
        pose = to;
        flight = null;
      } else {
        flight = { from: { ...pose, look: pose.look.clone(), az: pose.az + orbit.yaw, el: pose.el + orbit.pitch }, to, start: now, duration: 1500 };
        orbit.yaw = 0;
        orbit.pitch = 0;
      }
      orbit.targetYaw = 0;
      orbit.targetPitch = 0;
      stage.show(stop.view, instant, now);
      labels.setActive(stop.view);
      dirty = true;
    }
    updateRoute();
    if (!first) window.history.replaceState(null, '', `#/${index + 1}`);
    if (!options.silent) sync.send(index);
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
      hideTooltip();
    }
  });

  window.addEventListener('hashchange', () => goTo(readIndex()));

  // ------------------------------------------------------- the chart itself
  // Point at a block to read it, drag to turn the chart, click on the empty floor to move on.
  const pointer = { down: false, moved: false, x: 0, y: 0, yaw: 0, pitch: 0 };

  function hideTooltip() {
    tooltip.hidden = true;
    if (stage && stage.clearPick()) dirty = true;
  }

  function pointAt(x, y) {
    const block = stage && !flight ? stage.pick(x, y, width, height) : null;
    canvas.style.cursor = block ? 'pointer' : '';
    dirty = true;
    if (!block) {
      tooltip.hidden = true;
      return null;
    }
    if (tooltip.dataset.no !== String(block.item.no)) {
      tooltip.dataset.no = String(block.item.no);
      tooltip.innerHTML = itemDetail(block.item);
    }
    tooltip.hidden = false;
    const box = tooltip.getBoundingClientRect();
    const left = x + 18 + box.width > width - 8 ? x - 18 - box.width : x + 18;
    const top = Math.min(height - box.height - 8, Math.max(8, y + 14));
    tooltip.style.transform = `translate(${Math.max(8, left)}px, ${top}px)`;
    return block;
  }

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
    if (!pointer.down) {
      if (event.pointerType === 'mouse') pointAt(event.clientX, event.clientY);
      return;
    }
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) pointer.moved = true;
    if (!pointer.moved) return;
    hideTooltip();
    orbit.targetYaw = Math.max(-1.3, Math.min(1.3, pointer.yaw - dx * 0.005));
    orbit.targetPitch = Math.max(-0.9, Math.min(1.2, pointer.pitch + dy * 0.004));
  });
  canvas.addEventListener('pointerleave', () => {
    if (!pointer.down) hideTooltip();
  });
  const release = (event) => {
    if (!pointer.down) return;
    pointer.down = false;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (pointer.moved || event.type !== 'pointerup' || event.button !== 0) return;
    if (!pointAt(event.clientX, event.clientY)) next();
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
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    fitPanel();
    if (!stage) return;
    stage.resize(width, height);
    labels.setForm(SMALL.matches ? 'short' : width / height < 1.5 || width < 1180 ? 'mid' : 'full');
    if (index >= 0) {
      flight = null;
      pose = poseFor(STOPS[index]);
    }
    dirty = true;
  }
  window.addEventListener('resize', resize);
  SMALL.addEventListener('change', resize);

  function frame(now) {
    window.requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    let k = 1;
    if (flight) {
      k = clamp01((now - flight.start) / flight.duration);
      const e = easeInOut(k);
      const { from, to } = flight;
      pose = {
        look: new THREE.Vector3().lerpVectors(from.look, to.look, e),
        d: lerp(from.d, to.d, e),
        az: lerp(from.az, to.az, e),
        el: lerp(from.el, to.el, e),
        cx: lerp(from.cx, to.cx, e),
        cy: lerp(from.cy, to.cy, e),
      };
      if (k >= 1) flight = null;
    }
    const ease = 1 - Math.exp(-dt * 7);
    orbit.yaw += (orbit.targetYaw - orbit.yaw) * ease;
    orbit.pitch += (orbit.targetPitch - orbit.pitch) * ease;

    if (stage && pose) {
      const turning = Math.abs(orbit.targetYaw - orbit.yaw) + Math.abs(orbit.targetPitch - orbit.pitch) > 0.0004;
      // nothing is redrawn while the chart stands still
      if (k < 1 || turning || dirty || stage.busy(now)) {
        dirty = false;
        stage.step(now, dt);
        stage.place(pose, orbit.yaw, orbit.pitch, width, height);
        stage.render();
        labels.update(width, height, k > 0.8);
      }
    }
    window.__frames = (window.__frames || 0) + 1;
  }

  resize();
  goTo(readIndex(), { silent: true });
  toggleNotes(query.has('notes'));
  window.requestAnimationFrame(frame);
  sync.send(index);
  window.__goTo = goTo;
}
