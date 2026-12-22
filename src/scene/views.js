import { dogView } from './dog.js';
import { CATEGORIES, CATEGORY_ORDER, ITEMS, STRATEGIES, STRATEGY, USED_STRATEGIES, totals } from '../data/items.js';

// Every chart in the talk is an arrangement of the same 50 blocks: one block for each rendering.
// A view says where each block stands, what colour it has, and which axes and labels go with it.
// Units are arbitrary: x runs to the right, z towards the viewer, y is up.

export const COLOR = {
  kept: '#257de0', // conservation
  keptLight: '#84b9f3', // linguistic translation, where it is split off from the other kept items
  replaced: '#f47230', // substitution
  mark: '#00b894', // a foreign mark that the English reader notices
  idle: '#c9cacc', // not coded, or not the subject of the chart
  strong: '#45474b', // emphasis without any coding
  tile: '#f1f2f3',
  tileDark: '#d3d5d8',
  tileKept: '#e9f2fc',
  tileReplaced: '#fdefe7',
  line: '#c9cacc',
};

export const WHO = ['spooner', 'bashiri'];
const NAME = { spooner: 'Spooner, 1979', bashiri: 'Bashiri, 1995' };
const ORDER = USED_STRATEGIES.map((s) => s.code);
const step = (code) => ORDER.indexOf(code);
const group = (code) => STRATEGY[code].group;
const id = (item, who) => (item.no - 1) * 2 + WHO.indexOf(who);
const byNo = (no) => ITEMS.find((i) => i.no === no);
const fa = (text) => `<span lang="fa" dir="rtl">${text}</span>`;
const pct = (n) => `${Math.round((n / 25) * 100)}%`;

// The colour of a coded rendering. A deleted item is an empty frame.
const coded = (code) => ({ color: group(code) === 'conservation' ? COLOR.kept : COLOR.replaced, hollow: code === 'D' ? 1 : 0 });

const hidden = () => Array.from({ length: 50 }, () => null);
const label = (p, html, o = {}) => ({ p, html, ...o });
const below = (p, html, o = {}) => label(p, html, { ay: 0, ...o });
const above = (p, html, o = {}) => label(p, html, { ay: 1, ...o });

// Labels have up to three forms: `html`, `mid` for squarer screens and `short` for phones.
const SHORT = { spooner: 'Spooner', bashiri: 'Bashiri' };
const hyphenate = (html) => html.replace('universalization', 'universal-<br>ization').replace('Naturalization', 'Natural-<br>ization');
// Strategy names as axis labels; phones get the codes of the paper's appendix.
const twoLines = (name) => name.replace(' ', '<br>');
const strategyLabel = (code, p, o = {}) => below(p, twoLines(STRATEGY[code].name), { mid: hyphenate(twoLines(STRATEGY[code].name)), short: code, cls: 'is-axis', ...o });

// ---------------------------------------------------------------------------

// Table 2: one column for each translator under each strategy
function strategies({ labels: withLabels = true, ...camera }) {
  const blocks = hidden();
  const labels = [];
  const x0 = (i) => i * 3 + (i >= 4 ? 1.4 : 0);
  const seen = {};
  for (const who of WHO) {
    const dx = who === 'spooner' ? -0.6 : 0.6;
    for (const item of ITEMS) {
      const code = item[who].code;
      const key = who + code;
      const n = (seen[key] = (seen[key] ?? -1) + 1);
      blocks[id(item, who)] = { p: [x0(step(code)) + dx, n, 0], s: [1.06, 0.9, 1.3], letter: 1, ...coded(code) };
    }
    const t = totals(who).counts;
    ORDER.forEach((code, i) => labels.push(above([x0(i) + dx, t[code], -0.65], String(t[code]), { cls: 'is-value' })));
  }
  ORDER.forEach((code, i) => labels.push(strategyLabel(code, [x0(i), 0, 0.9])));
  labels.push(below([x0(1.5), 0, 0.9], 'Conservation', { cls: 'is-group', dy: 3.1 }));
  labels.push(below([x0(4) + 4.5, 0, 0.9], 'Substitution', { cls: 'is-group', dy: 3.1 }));
  return {
    blocks,
    labels: withLabels ? labels : [],
    lines: [{ a: [-1.6, 0.7], b: [x0(7) + 1.6, 0.7] }],
    bounds: [[-1.6, 0, -0.7], [x0(7) + 1.6, 11.2, 0.9]],
    ...camera,
  };
}

// First occurrences, page by page, in the 1963 printing
function pages() {
  const blocks = hidden();
  const labels = [];
  const x = (page) => (page - 9) * 1.5;
  const height = {};
  const sorted = [...ITEMS].sort((a, b) => a.page - b.page || (b.cat === 'R') - (a.cat === 'R') || a.no - b.no);
  for (const item of sorted) {
    const n = (height[item.page] = (height[item.page] ?? -1) + 1);
    const color = item.page === 11 && item.cat === 'R' ? COLOR.strong : COLOR.idle;
    // before coding, an item is one block: its two renderings stand in the same place
    for (const who of WHO) blocks[id(item, who)] = { p: [x(item.page), n, 0], s: [1.1, 0.9, 1.1], color };
  }
  for (let page = 9; page <= 22; page++) labels.push(below([x(page), 0, 0.8], String(page), { cls: 'is-axis' }));
  labels.push(below([x(15.5), 0, 0.8], 'Page of the source text', { cls: 'is-group', dy: 1.6 }));
  labels.push(label([x(11) + 0.85, 2, 0.5], 'four religious items', { ax: 0, ay: 0.5, cls: 'is-note' }));
  return { blocks, labels, lines: [{ a: [-1, 0.6], b: [x(22) + 1, 0.6] }], bounds: [[-1, 0, -0.6], [x(22) + 1, 6, 0.8]], az: 14, el: 18, pad: { b: 3.6, t: 2 } };
}

// Two translations, 25 renderings each, nothing coded yet
function twoWalls() {
  const blocks = hidden();
  const labels = [];
  WHO.forEach((who, k) => {
    const cx = k ? 4.4 : -4.4;
    ITEMS.forEach((item, i) => {
      blocks[id(item, who)] = { p: [cx + ((i % 5) - 2) * 1.06, Math.floor(i / 5) * 1.0, 0], s: [0.98, 0.92, 0.98], color: COLOR.idle, letter: 1 };
    });
    labels.push(above([cx, 5, -0.5], NAME[who], { cls: 'is-name' }));
    labels.push(below([cx, 0, 0.6], '25 renderings', { cls: 'is-axis', w: 12 }));
  });
  return { blocks, labels, bounds: [[-7.2, 0, -0.5], [7.2, 5, 0.6]], az: 14, el: 16, pad: { t: 3 } };
}

// Aixelá's strategies as a staircase, from the least intervention to the most
function staircase() {
  const labels = [];
  const boxes = [];
  const x = (i) => i * 1.7 + (i >= 5 ? 0.7 : 0);
  STRATEGIES.forEach((s, i) => {
    const h = 0.55 + i * 0.55;
    const color = !s.used ? COLOR.tileDark : s.group === 'conservation' ? COLOR.kept : COLOR.replaced;
    boxes.push({ p: [x(i), 0, 0], s: [1.55, h, 2], color });
    labels.push(above([x(i), h, -1], hyphenate(twoLines(s.name)), { short: s.used ? s.code : '', cls: s.used ? 'is-axis is-ink' : 'is-axis' }));
  });
  labels.push(below([x(2), 0, 1.1], 'Conservation: the item is kept', { short: 'Kept', cls: 'is-group' }));
  labels.push(below([x(7.5) + 0.35, 0, 1.1], 'Substitution: the item is replaced', { short: 'Replaced', cls: 'is-group' }));
  return { blocks: hidden(), boxes, labels, bounds: [[-0.9, 0, -1], [x(10) + 0.9, 6.1, 1.1]], az: -14, el: 18, pad: { t: 3.6 } };
}

// 25 items in two rows: every rendering gets one strategy
function rows25() {
  const blocks = hidden();
  const labels = [];
  const x = (i) => i * 1.1;
  WHO.forEach((who, k) => {
    const z = k ? 3.4 : -3.4;
    for (const item of ITEMS) {
      blocks[id(item, who)] = { p: [x(item.no - 1), 0, z], s: [0.98, 2.6, 2.6], letter: 1, ...coded(item[who].code) };
    }
    labels.push(label([-1, 1.2, z], NAME[who], { short: SHORT[who], ax: 1, ay: 0.5, cls: 'is-name' }));
  });
  for (const no of [1, 5, 10, 15, 20, 25]) labels.push(below([x(no - 1), 0, 5], String(no), { cls: 'is-axis' }));
  labels.push(below([x(12), 0, 5], 'Items, in the order of the story', { cls: 'is-group', dy: 1.6 }));
  return { blocks, labels, bounds: [[-0.6, 0, -4.7], [x(24) + 0.6, 2.6, 5]], az: 0, el: 36, pad: { l: 7.6 } };
}

// Table 1: the items by category
function categories() {
  const blocks = hidden();
  const labels = [];
  const x = (i) => i * 2.5;
  CATEGORY_ORDER.forEach((cat, i) => {
    const items = ITEMS.filter((item) => item.cat === cat);
    const material = cat === 'MF' || cat === 'MP';
    items.forEach((item, n) => {
      for (const who of WHO) blocks[id(item, who)] = { p: [x(i), n, 0], s: [1.6, 0.9, 1.5], color: material ? COLOR.strong : COLOR.idle };
    });
    labels.push(above([x(i), items.length, -0.75], String(items.length), { cls: 'is-value' }));
    labels.push(below([x(i), 0, 1], CATEGORIES[cat].short, { short: CATEGORIES[cat].short.split(' ')[0], cls: 'is-axis', w: 6 }));
  });
  labels.push(below([x(1.5), 0, 1], 'Material culture', { cls: 'is-group', dy: 3 }));
  return { blocks, labels, lines: [{ a: [-1.3, 0.8], b: [x(5) + 1.3, 0.8] }], bounds: [[-1.3, 0, -0.8], [x(5) + 1.3, 9.2, 1]], az: 14, el: 16, pad: { b: 4.8, t: 2.6 } };
}

// Two long bars of 25: how much each translator keeps and replaces
function totalBars({ y = 0, z = 0, gap = 11.5, scale = 1, tall = 3.2, detail = true } = {}) {
  const blocks = hidden();
  const labels = [];
  const x = (i) => (i * 1.04 + 0) * scale;
  WHO.forEach((who, k) => {
    const zz = z + (k ? gap / 2 : -gap / 2);
    const sorted = [...ITEMS].sort((a, b) => step(a[who].code) - step(b[who].code) || a.no - b.no);
    sorted.forEach((item, i) => {
      blocks[id(item, who)] = { p: [x(i), y, zz], s: [0.95 * scale, tall, 3 * scale], ...coded(item[who].code) };
    });
    const t = totals(who);
    const top = y + tall;
    const back = zz - 1.5 * scale;
    labels.push(label([-0.9 * scale, y + tall / 2, zz], NAME[who], { short: SHORT[who], ax: 1, ay: 0.5, cls: 'is-name' }));
    const word = detail ? ['conservation', 'substitution'] : ['kept', 'replaced'];
    const text = (n, w, del = 0) => (detail ? `<b>${pct(n)}</b> ${w}, ${n} items${del ? `, ${del} of them deleted` : ''}` : `<b>${pct(n)}</b> ${w}`);
    labels.push(above([x(t.conservation / 2 - 0.5), top, back], text(t.conservation, word[0]), { short: `<b>${pct(t.conservation)}</b>`, cls: 'is-value is-text' }));
    labels.push(above([x(t.conservation + t.substitution / 2 - 0.5), top, back], text(t.substitution, word[1], t.counts.D), { short: `<b>${pct(t.substitution)}</b>`, cls: 'is-value is-text' }));
  });
  return { blocks, labels, bounds: [[-0.6 * scale, y, z - gap / 2 - 1.5 * scale], [x(24) + 0.6 * scale, y + tall, z + gap / 2 + 1.5 * scale]], az: 0, el: 34, pad: { l: 7.6, t: 3, b: 2 } };
}

// Every item placed by Spooner's strategy (left to right) and Bashiri's (back to front)
function crosstab() {
  const blocks = hidden();
  const labels = [];
  const tiles = [];
  const c = 2.1;
  const height = {};
  for (const item of ITEMS) {
    const i = step(item.spooner.code);
    const j = step(item.bashiri.code);
    const n = (height[`${i}-${j}`] = (height[`${i}-${j}`] ?? -1) + 1);
    WHO.forEach((who, k) => {
      blocks[id(item, who)] = { p: [i * c + (k ? 0.4 : -0.4), 0.06 + n * 0.98, j * c], s: [0.8, 0.9, 1.4], letter: 1, face: 'both', ...coded(item[who].code) };
    });
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) tiles.push({ x: i * c, z: j * c, w: c - 0.12, d: c - 0.12, color: i === j ? COLOR.tileDark : COLOR.tile });
    labels.push(strategyLabel(ORDER[i], [i * c, 0, 7.75 * c]));
    labels.push(label([7.65 * c, 0, i * c], twoLines(STRATEGY[ORDER[i]].name), { short: ORDER[i], ax: 0, ay: 0.5, cls: 'is-axis is-left' }));
  }
  labels.push(below([3.5 * c, 0, 7.75 * c], 'Spooner’s strategy', { short: 'Spooner', cls: 'is-group', dy: 3 }));
  labels.push(label([7.65 * c, 0, -0.95 * c], 'Bashiri’s strategy', { short: 'Bashiri', ax: 0, ay: 0.5, cls: 'is-group' }));
  return { blocks, labels, tiles, bounds: [[-0.6 * c, 0, -0.6 * c], [7.6 * c, 5, 7.7 * c]], az: 0, el: 42, pad: { r: 8, b: 5.6, t: 1.4 } };
}

// The board: one row for each item, one column for each strategy
const BOARD_ORDER = [19, 24, 5, 6, 1, 2, 3, 8, 18, 21, 23, 7, 16, 25, 4, 9, 10, 11, 20, 17, 13, 14, 15, 12, 22];
function board() {
  const blocks = hidden();
  const labels = [];
  const tiles = [];
  const cx = 3.5;
  const cz = 1.12;
  const x = (i) => i * cx + (i >= 4 ? 0.6 : 0);
  BOARD_ORDER.forEach((no, r) => {
    const item = byNo(no);
    WHO.forEach((who, k) => {
      blocks[id(item, who)] = { p: [x(step(item[who].code)) + (k ? 0.72 : -0.72), 0.05, r * cz], s: [1.36, 0.75, 0.86], letter: 1, face: 'top', ...coded(item[who].code) };
    });
    labels.push(label([-2.1, 0, r * cz], fa(item.fa), { short: String(no), ax: 1, ay: 0.5, cls: 'is-fa is-small' }));
    const pair = [step(item.spooner.code), step(item.bashiri.code)].sort((a, b) => a - b);
    if (pair[0] !== pair[1]) tiles.push({ x: (x(pair[0]) + x(pair[1])) / 2, z: r * cz, w: x(pair[1]) - x(pair[0]), d: 0.1, y: 0.03, color: '#a9abaf' });
  });
  ORDER.forEach((code, i) => {
    tiles.push({ x: x(i), z: 12 * cz, w: cx - 0.2, d: 25 * cz, color: i < 4 ? COLOR.tileKept : COLOR.tileReplaced });
    labels.push(strategyLabel(code, [x(i), 0, 24.8 * cz]));
  });
  return { blocks, labels, tiles, bounds: [[-1.9, 0, -0.6], [x(7) + 1.8, 0.8, 24.7 * cz]], az: 0, el: 56, pad: { l: 9.8, b: 3.6 } };
}

// A few rows of the board, close up
function focus(nos) {
  const blocks = hidden();
  const labels = [];
  const tiles = [];
  const cx = 2.4;
  const [cz, deep, h, d] = [[0, 5.6, 2.8, 3], [6.2, 4.6, 1.8, 2.6], [5, 3.7, 1.3, 2]][nos.length - 1];
  const x = (i) => i * cx + (i >= 4 ? 0.5 : 0);
  nos.forEach((no, r) => {
    const item = byNo(no);
    const z = r * cz;
    const same = item.spooner.code === item.bashiri.code;
    WHO.forEach((who, k) => {
      const px = x(step(item[who].code)) + (same ? (k ? 0.54 : -0.54) : 0);
      blocks[id(item, who)] = { p: [px, 0.05, z], s: [same ? 1.02 : 1.9, h, d], ...coded(item[who].code) };
      if (!same) labels.push(above([px, h, z - d / 2], k ? 'Bashiri' : 'Spooner', { short: k ? 'B' : 'S', cls: 'is-name' }));
    });
    if (same) labels.push(above([x(step(item.spooner.code)), h, z - d / 2], 'Both', { cls: 'is-name' }));
    for (let i = 0; i < 8; i++) tiles.push({ x: x(i), z, w: cx - 0.14, d: deep, color: i < 4 ? COLOR.tileKept : COLOR.tileReplaced });
    labels.push(label([-1.5, 0, z], fa(item.fa), { short: '', ax: 1, ay: 0.5, cls: 'is-fa', w: 7.4 }));
  });
  const front = (nos.length - 1) * cz + deep / 2 + 0.15;
  ORDER.forEach((code, i) => labels.push(strategyLabel(code, [x(i), 0, front])));
  labels.push(below([x(0) - 1.1, 0, front], 'least intervention', { ax: 0, cls: 'is-group', dy: 3 }));
  labels.push(below([x(7) + 1.1, 0, front], 'most intervention', { ax: 1, cls: 'is-group', dy: 3 }));
  return { blocks, labels, tiles, bounds: [[-1.3, 0, -deep / 2], [x(7) + 1.3, h, front]], az: 0, el: 40, pad: { l: 7.8, b: 4.6, t: 2 } };
}

// The kept items split: close translation, other ways of keeping, and Persian words
const WORDS = { spooner: { 7: '<i>jub</i>' }, bashiri: { 7: 'juy', 20: 'bia' } };
function keptSplit() {
  const blocks = hidden();
  const labels = [];
  const x = (i) => i * 1.04;
  WHO.forEach((who, k) => {
    const z = k ? 5.7 : -5.7;
    const rank = (item) => {
      const code = item[who].code;
      if (group(code) !== 'conservation') return 3;
      if (WORDS[who][item.no]) return 2;
      return code === 'LT' ? 0 : 1;
    };
    const sorted = [...ITEMS].sort((a, b) => rank(a) - rank(b) || a.no - b.no);
    const count = [0, 0, 0, 0];
    sorted.forEach((item, i) => {
      const r = rank(item);
      count[r] += 1;
      const color = [COLOR.keptLight, COLOR.kept, COLOR.mark, '#e6e7e9'][r];
      blocks[id(item, who)] = { p: [x(i), 0, z], s: [0.95, r === 3 ? 0.6 : 3.2, 3], color };
      if (r === 2) labels.push(above([x(i), 3.2, z - 1.5], WORDS[who][item.no], { short: who === 'bashiri' && item.no === 7 ? 'juy, bia' : who === 'bashiri' ? '' : 'jub', cls: 'is-mark' }));
    });
    labels.push(label([-0.9, 1.6, z], NAME[who], { short: SHORT[who], ax: 1, ay: 0.5, cls: 'is-name' }));
    labels.push(above([x(count[0] / 2 - 0.5), 3.2, z - 1.5], `<b>${count[0]}</b> linguistic translation`, { short: `<b>${count[0]}</b>`, cls: 'is-value is-text' }));
    labels.push(above([x(count[0] + count[1] / 2 - 0.5), 3.2, z - 1.5], `<b>${count[1]}</b> others`, { short: `<b>${count[1]}</b>`, cls: 'is-value is-text' }));
    labels.push(above([x(25 - count[3] / 2 - 0.5), 0.6, z - 1.5], `${count[3]} replaced`, { cls: 'is-axis', w: 10 }));
  });
  return { blocks, labels, bounds: [[-0.6, 0, -7.2], [x(24) + 0.6, 3.2, 7.2]], az: 0, el: 34, pad: { l: 7.6, t: 3, b: 1.4 } };
}

// Where the foreign marks fall. These are the examples the paper names, not a count.
export const MARKS = [
  { who: 0, row: 0, text: '“<i>jub</i>”', on: true },
  { who: 0, row: 0, text: '“the desert”', on: true },
  { who: 0, row: 0, text: '“high mud wall”', mid: '“high mud<br>wall”', on: true },
  { who: 1, row: 0, text: '“a sluice”', on: false },
  { who: 1, row: 0, text: '“some fields”', mid: '“some<br>fields”', on: false },
  { who: 1, row: 0, text: '“the village”', on: false },
  { who: 0, row: 1, text: '“Here . . . here!”', mid: '“Here . . .<br>here!”', on: false },
  { who: 0, row: 1, text: '“to please God”', mid: '“to please<br>God”', on: false },
  { who: 0, row: 1, text: '“carefully”', on: false },
  { who: 1, row: 1, text: '“bia... bia!”', mid: '“bia...<br>bia!”', on: true },
  { who: 1, row: 1, text: '“To please Allah”', mid: '“To please<br>Allah”', on: true },
  { who: 1, row: 1, text: '“ritually”', on: true },
];
function markGrid({ z0 = 0, text = true } = {}) {
  const labels = [];
  const boxes = [];
  const tiles = [];
  const cx = (who) => (who ? 6.9 : -6.9);
  const cz = (row) => z0 + (row ? 4.6 : -4.6);
  MARKS.forEach((m, i) => {
    const px = cx(m.who) + ((i % 3) - 1) * 4.2;
    boxes.push({ p: [px, 0.05, cz(m.row)], s: [3.5, m.on ? 2.6 : 0.7, 3], color: m.on ? COLOR.mark : COLOR.idle });
    if (text) labels.push(above([px, m.on ? 2.65 : 0.75, cz(m.row) - 1.5], m.text, { mid: m.mid, short: '', cls: m.on ? 'is-quote' : 'is-quote is-plain' }));
  });
  for (const who of [0, 1]) {
    for (const row of [0, 1]) tiles.push({ x: cx(who), z: cz(row), w: 13.2, d: 8.8, color: COLOR.tile });
    labels.push(below([cx(who), 0, z0 + 9.2], NAME[WHO[who]], { short: SHORT[WHO[who]], cls: 'is-name' }));
  }
  labels.push(label([-13.9, 0, cz(0)], 'The place', { short: 'Place', ax: 1, ay: 0.5, cls: 'is-name' }));
  labels.push(label([-13.9, 0, cz(1)], 'The people', { short: 'People', ax: 1, ay: 0.5, cls: 'is-name' }));
  return { blocks: hidden(), boxes, tiles, labels, bounds: [[-13.6, 0, z0 - 9], [13.6, 2.6, z0 + 9]], az: 0, el: 36, pad: { l: 6.4, b: 2.4, t: 2 } };
}

// The conclusion: how many marks (the two bars, behind) and where they fall (the grid, in front)
function conclusion() {
  const bars = totalBars({ z: -18, gap: 7.8, scale: 0.92, tall: 1.8, detail: false });
  const shift = -12;
  for (const b of bars.blocks) b.p[0] += shift;
  for (const l of bars.labels) l.p[0] += shift;
  const grid = markGrid({ z0: 0 });
  return { ...grid, blocks: bars.blocks, labels: [...bars.labels, ...grid.labels], bounds: [[-13.6, 0, -23.3], [13.6, 1.8, 9]], el: 40, pad: { l: 7.6, b: 2.4, t: 2.4 } };
}

export const VIEWS = {
  title: strategies({ labels: false, az: 38, el: 20 }),
  pages: pages(),
  twoWalls: twoWalls(),
  staircase: staircase(),
  rows25: rows25(),
  categories: categories(),
  totals: totalBars(),
  strategies: strategies({ az: 12, el: 12, pad: { b: 5, t: 1.6 } }),
  crosstab: crosstab(),
  board: board(),
  food: focus([5, 6]),
  place: focus([7, 16, 25]),
  unclean: focus([13, 14, 15]),
  god: focus([12]),
  washing: focus([22]),
  speech: focus([11, 20, 17]),
  kept: keptSplit(),
  marks: markGrid(),
  conclusion: conclusion(),
  thanks: dogView,
};
