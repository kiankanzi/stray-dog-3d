import * as THREE from 'three';
import { VIEWS } from '../scene/views.js';

// Axis names, values and notes. They are plain HTML pinned to points of the chart, so they stay sharp.
export function createLabels(container, camera) {
  const sets = {};
  const v = new THREE.Vector3();

  for (const [name, view] of Object.entries(VIEWS)) {
    const layer = document.createElement('div');
    layer.className = 'layer';
    layer.hidden = true;
    const tags = view.labels.map((l) => {
      const el = document.createElement('div');
      el.className = `tag ${l.cls || ''}`.trim();
      const span = document.createElement('span');
      span.innerHTML = l.html;
      span.style.transform = `translate(${-(l.ax ?? 0.5) * 100}%, ${-(l.ay ?? 0.5) * 100}%)`;
      if (l.w) span.style.maxWidth = `${l.w}rem`;
      if (l.dy) el.style.marginTop = `${l.dy}rem`;
      el.appendChild(span);
      layer.appendChild(el);
      return { el, span, label: l, p: new THREE.Vector3(...l.p) };
    });
    container.appendChild(layer);
    sets[name] = { layer, tags };
  }

  let active = null;
  let form = 'full';

  return {
    setActive(name) {
      if (active && active !== name) sets[active].layer.classList.remove('is-on');
      for (const [key, set] of Object.entries(sets)) set.layer.hidden = key !== name;
      active = name;
    },
    // 'full', 'mid' (squarer screens) or 'short' (phones)
    setForm(next) {
      if (next === form) return;
      form = next;
      for (const set of Object.values(sets)) {
        for (const { el, span, label } of set.tags) {
          span.innerHTML = (next === 'short' ? label.short : next === 'mid' ? label.mid : null) ?? label.html;
          // the second line of axis titles moves with the height of the first
          if (label.dy) el.style.marginTop = `${label.dy >= 3 ? { full: label.dy, mid: label.dy + 1, short: 1.6 }[next] : label.dy}rem`;
        }
      }
    },
    update(width, height, ready) {
      if (!active) return;
      const { layer, tags } = sets[active];
      layer.classList.toggle('is-on', ready);
      for (const t of tags) {
        v.copy(t.p).project(camera);
        t.el.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * width).toFixed(1)}px, ${((-v.y * 0.5 + 0.5) * height).toFixed(1)}px, 0)`;
      }
    },
  };
}
