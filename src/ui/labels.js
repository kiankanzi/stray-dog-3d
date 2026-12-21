import * as THREE from 'three';
import { ITEMS, totals } from '../data/items.js';
import { kind } from '../data/stops.js';

// Short captions pinned to things in the square. Each belongs to a group that a stop can switch on.
export function createLabels(container, world) {
  const tags = [];
  const v = new THREE.Vector3();

  function add(group, anchor, html, className = '') {
    const el = document.createElement('div');
    el.className = `tag ${className}`.trim();
    el.innerHTML = `<span>${html}</span>`;
    container.appendChild(el);
    const tag = { group, anchor, el, shown: false, extra: null };
    tags.push(tag);
    return tag;
  }

  const fa = (text) => `<span lang="fa" dir="rtl">${text}</span>`;
  // an item's two outcomes as two small bricks: Spooner's on the left, Bashiri's on the right
  const outcome = (no) => {
    const item = ITEMS.find((i) => i.no === no);
    return `<span class="tag-pair"><i class="dot dot-${kind(item.spooner.code)}"></i><i class="dot dot-${kind(item.bashiri.code)}"></i></span>`;
  };
  const a = world.anchors;

  // the 25 items, each standing where it belongs
  for (const m of world.markers.markers) {
    const tag = add('markers', m.top, fa(m.item.fa), 'is-fa is-marker');
    tag.extra = m;
  }

  // captions over the two walls of Table 2
  for (const who of ['spooner', 'bashiri']) {
    const t = totals(who);
    const name = who === 'spooner' ? 'Spooner, 1979' : 'Bashiri, 1995';
    add('walls', a.walls[who], `<b>${name}</b>conservation ${t.conservation}, substitution ${t.substitution}`, 'is-wall');
  }

  add('food', a.bowls, fa('شیربرنج') + outcome(5), 'is-fa');
  add('food', a.seeds, fa('تخمه کدو') + outcome(6), 'is-fa');
  add('jub', a.jub, fa('جوی') + outcome(7), 'is-fa');
  add('jub', a.rahAb, fa('راه آب') + outcome(16), 'is-fa');
  add('wash', a.wash, fa('آب کر') + outcome(22), 'is-fa');
  add('curse', a.curse, fa('بدمسب صاحاب!') + outcome(11), 'is-fa');

  // where each translator puts the foreign marks
  add('lensPlace', a.jubNear, '<i>jub</i>', 'is-mark');
  add('lensPlace', a.mudWall, 'high mud wall', 'is-mark');
  add('lensPlace', a.farDesert, 'the desert', 'is-mark');
  add('lensPeople', a.call, 'bia... bia!', 'is-mark');
  add('lensPeople', a.curse, 'To please Allah', 'is-mark');
  add('lensPeople', a.wash, 'ritually', 'is-mark');

  let active = new Set();
  let highlight = null;
  let chosen = null;

  const placed = [];

  function update(camera, width, height, ready) {
    placed.length = 0;
    const crowd = [];
    for (const tag of tags) {
      let on = active.has(tag.group) && ready;
      if (on && tag.extra) on = tag.extra.holder.visible && tag.extra.holder.scale.y > 0.85;
      if (on) {
        v.copy(tag.anchor).project(camera);
        if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) on = false;
        else {
          tag.x = (v.x * 0.5 + 0.5) * width;
          tag.y = (-v.y * 0.5 + 0.5) * height;
          tag.el.style.transform = `translate3d(${tag.x.toFixed(1)}px, ${tag.y.toFixed(1)}px, 0)`;
          if (tag.extra) crowd.push(tag);
        }
      }
      if (on !== tag.shown) {
        tag.shown = on;
        tag.el.style.opacity = on ? '1' : '0';
      }
      if (tag.extra) {
        const quiet = (Boolean(highlight) && tag.extra.item.cat !== highlight) || (Boolean(chosen) && tag.extra.item.no !== chosen);
        tag.el.classList.toggle('is-quiet', quiet);
      }
    }

    // The 25 item labels crowd each other from above, so lift the ones that would overlap.
    crowd.sort((p, q) => q.y - p.y);
    for (const tag of crowd) {
      if (!tag.w) {
        tag.w = tag.el.firstChild.offsetWidth + 6;
        tag.h = tag.el.firstChild.offsetHeight + 4;
      }
      let lift = 0;
      let clear = false;
      while (!clear && lift < 150) {
        clear = true;
        const top = tag.y - lift - tag.h;
        for (const r of placed) {
          if (Math.abs(tag.x - r.x) < (tag.w + r.w) / 2 && top < r.bottom && top + tag.h > r.top) {
            clear = false;
            lift = tag.y - r.top + 2;
            break;
          }
        }
      }
      placed.push({ x: tag.x, w: tag.w, top: tag.y - lift - tag.h, bottom: tag.y - lift });
      tag.lift = tag.lift === undefined ? lift : tag.lift + (lift - tag.lift) * 0.25;
      tag.el.style.setProperty('--lift', `${tag.lift.toFixed(1)}px`);
    }
  }

  return {
    update,
    setActive(groups) {
      active = new Set(groups || []);
    },
    setHighlight(cat) {
      highlight = cat;
    },
    setItem(no) {
      chosen = no;
    },
    count: ITEMS.length,
  };
}
