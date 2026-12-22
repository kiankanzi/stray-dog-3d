// Checks that the data behind the presentation still agrees with the tables of the paper.
// Run it with `npm run check` after editing src/data/items.js.
import { ITEMS, CATEGORY_ORDER, STRATEGY, totals } from '../src/data/items.js';

const problems = [];
const expect = (label, actual, wanted) => {
  if (JSON.stringify(actual) !== JSON.stringify(wanted)) {
    problems.push(`${label}: expected ${JSON.stringify(wanted)}, found ${JSON.stringify(actual)}`);
  }
};

// Table A1: 25 items, numbered 1 to 25, each with a known category and strategy
expect('number of items', ITEMS.length, 25);
expect('item numbers', ITEMS.map((i) => i.no), Array.from({ length: 25 }, (_, i) => i + 1));
for (const item of ITEMS) {
  if (!CATEGORY_ORDER.includes(item.cat)) problems.push(`item ${item.no}: unknown category ${item.cat}`);
  for (const who of ['spooner', 'bashiri']) {
    if (!STRATEGY[item[who].code]?.used) problems.push(`item ${item.no}: unknown strategy for ${who}`);
  }
}

// Table 1: the items by category
const byCategory = Object.fromEntries(CATEGORY_ORDER.map((c) => [c, ITEMS.filter((i) => i.cat === c).length]));
expect('Table 1', byCategory, { E: 2, MF: 4, MP: 9, S: 4, R: 5, G: 1 });

// Table 2: the strategies of each translator
expect('Table 2, Spooner', totals('spooner'), {
  counts: { OA: 2, LT: 7, EG: 1, IG: 1, LU: 1, AU: 7, N: 4, D: 2 },
  conservation: 11,
  substitution: 14,
  total: 25,
});
expect('Table 2, Bashiri', totals('bashiri'), {
  counts: { OA: 3, LT: 11, EG: 2, IG: 1, LU: 1, AU: 4, N: 3, D: 0 },
  conservation: 17,
  substitution: 8,
  total: 25,
});

// "The two translators use the same strategy for 10 items and different strategies for 15."
const same = ITEMS.filter((i) => i.spooner.code === i.bashiri.code).length;
expect('same strategy', same, 10);
expect('different strategies', ITEMS.length - same, 15);

// Figures the charts add to the paper's own tables, all counted from Table A1
const kept = (i, who) => STRATEGY[i[who].code].group === 'conservation';
expect('religious items on page 11', ITEMS.filter((i) => i.cat === 'R' && i.page === 11).length, 4);
expect('general in Spooner, close in Bashiri', ITEMS.filter((i) => i.spooner.code === 'AU' && i.bashiri.code === 'LT').map((i) => i.no), [5, 6, 10, 21, 23]);
expect('kept items that are linguistic translation', ['spooner', 'bashiri'].map((who) => ITEMS.filter((i) => kept(i, who) && i[who].code === 'LT').length), [7, 11]);

// Every view must place each rendering at most once, and the coded charts must place all 50
const { VIEWS } = await import('../src/scene/views.js');
for (const [name, view] of Object.entries(VIEWS)) {
  expect(`${name}: slots`, view.blocks.length, 50);
  if (['title', 'pages', 'twoWalls', 'rows25', 'categories', 'totals', 'strategies', 'crosstab', 'board', 'kept', 'conclusion', 'thanks'].includes(name)) {
    expect(`${name}: blocks shown`, view.blocks.filter(Boolean).length, 50);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('The data agrees with Tables 1, 2 and A1 of the paper.');
