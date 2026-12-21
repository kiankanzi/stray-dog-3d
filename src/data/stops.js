import { CATEGORIES, CATEGORY_ORDER, ITEMS, STRATEGIES, STRATEGY, USED_STRATEGIES, totals } from './items.js';

// ---------------------------------------------------------------------------
// Small helpers for the recurring pieces of a stop.
// The slides carry a headline, a graphic and at most one short line;
// the full explanation of each stop is in its `notes`.
// ---------------------------------------------------------------------------

const fa = (text) => `<span class="fa" lang="fa" dir="rtl">${text}</span>`;
const pg = (n) => `<span class="pg">p.&nbsp;${n}</span>`;

export const kind = (code) => (code === 'D' ? 'deleted' : STRATEGY[code].group === 'conservation' ? 'kept' : 'replaced');
const ORDER = USED_STRATEGIES.map((s) => s.code);

// A rendering's place on Aixelá's scale, from the least intervention (left) to the most (right).
const steps = (code) =>
  `<span class="steps" aria-hidden="true">${ORDER.map((c) => `<i${c === code ? ` class="on-${kind(code)}"` : ''}></i>`).join('')}</span>`;
const codeTag = (code) => `<p class="code code-${kind(code)}">${steps(code)}${STRATEGY[code].name}</p>`;

const HEAD = `<div class="cmp-head" aria-hidden="true"><span>Spooner, 1979</span><span>Bashiri, 1995</span></div>`;

/**
 * One source item with its two renderings side by side.
 * Spooner is always on the left and Bashiri on the right.
 */
function compare({ source, page, gloss, spooner, bashiri, long }) {
  const col = (who, r) => `
    <div class="cmp-col">
      <p class="q"><span class="who">${who}: </span>${r.text}${r.page ? ' ' + pg(r.page) : ''}</p>
      ${r.code ? codeTag(r.code) : ''}
    </div>`;
  return `
  <section class="cmp${long ? ' cmp-long' : ''}">
    <p class="cmp-src">${fa(source)}${page ? pg(page) : ''}</p>
    ${gloss ? `<p class="cmp-gloss">${gloss}</p>` : ''}
    <div class="cmp-cols">${col('Spooner', spooner)}${col('Bashiri', bashiri)}</div>
  </section>`;
}

const pct = (n) => `${Math.round((n / 25) * 100)}%`;
const bricks = (n, k) => `<i class="b-${k}"></i>`.repeat(n);
const NAMES = { spooner: 'Spooner, 1979', bashiri: 'Bashiri, 1995' };

// Each translator's 25 renderings as one row of bricks: kept, replaced, deleted.
function totalBars() {
  const row = (who) => {
    const t = totals(who);
    const deleted = t.counts.D;
    return `
    <div class="tot">
      <p class="tot-head"><b>${NAMES[who]}</b><span>${pct(t.conservation)} conservation, ${pct(t.substitution)} substitution</span></p>
      <div class="tot-bar" role="img" aria-label="${t.conservation} items kept, ${t.substitution - deleted} replaced, ${deleted} deleted">
        ${bricks(t.conservation, 'kept')}${bricks(t.substitution - deleted, 'replaced')}${bricks(deleted, 'deleted')}
      </div>
    </div>`;
  };
  return `<div class="tots">${row('spooner')}${row('bashiri')}</div>`;
}

// Table 2 as a mirrored bar chart: Spooner's bricks grow to the left, Bashiri's to the right.
function butterfly() {
  const s = totals('spooner').counts;
  const b = totals('bashiri').counts;
  const row = (st) => `
    <div class="fly-bar fly-left" aria-hidden="true">${bricks(s[st.code], kind(st.code))}</div>
    <span class="fly-n">${s[st.code]}</span>
    <span class="fly-name">${st.name}</span>
    <span class="fly-n">${b[st.code]}</span>
    <div class="fly-bar" aria-hidden="true">${bricks(b[st.code], kind(st.code))}</div>`;
  const group = (name) => USED_STRATEGIES.filter((st) => st.group === name).map(row).join('');
  return `
  <div class="fly">
    <span class="fly-who fly-left">Spooner</span><span></span><span class="fly-who fly-mid">Aixelá’s strategies</span><span></span><span class="fly-who">Bashiri</span>
    ${group('conservation')}
    <span class="fly-rule"></span>
    ${group('substitution')}
  </div>`;
}

const CATEGORY_EXAMPLES = {
  E: 'درخت چنار، صحرا',
  MF: 'شیربرنج، تخمه کدو، ماست، کباب',
  MP: 'جوی، راه آب، عطاری، قهوه‌خانه',
  S: 'پادو، شاگرد، «بیاه... بیاه!»',
  R: 'نجس، ثواب، آب کر',
  G: 'لقمه گرفتن',
};

function categoryList() {
  const rows = CATEGORY_ORDER.map((cat) => {
    const n = ITEMS.filter((i) => i.cat === cat).length;
    return `
    <li>
      <button type="button" class="cat" data-cat="${cat}">
        <span class="cat-n">${n}</span>
        <span class="cat-name">${CATEGORIES[cat].name}</span>
        <span class="cat-dots" aria-hidden="true">${'<i></i>'.repeat(n)}</span>
        <span class="cat-ex">${fa(CATEGORY_EXAMPLES[cat])}</span>
      </button>
    </li>`;
  });
  return `<ul class="cats">${rows.join('')}</ul>`;
}

const MATRIX_NAMES = { E: 'Ecology', MF: 'Food', MP: 'Places, objects', S: 'Work, speech', R: 'Religion', G: 'Gestures' };

// Table A1 as bricks: one pair for each item, Spooner on the left and Bashiri on the right.
// A pair is joined when the two translators use the same strategy.
function itemMatrix() {
  const rows = CATEGORY_ORDER.map((cat) => {
    const items = ITEMS.filter((i) => i.cat === cat);
    const pairs = items
      .map((i) => {
        const same = i.spooner.code === i.bashiri.code;
        const label = `Item ${i.no}. Spooner: ${STRATEGY[i.spooner.code].name}. Bashiri: ${STRATEGY[i.bashiri.code].name}.`;
        return `<button type="button" class="pairbtn${same ? ' is-same' : ''}" data-no="${i.no}" aria-label="${label}" aria-pressed="false"><i class="b-${kind(i.spooner.code)}"></i><i class="b-${kind(i.bashiri.code)}"></i></button>`;
      })
      .join('');
    return `<p class="mx-name"><b>${items.length}</b>${MATRIX_NAMES[cat]}</p><div class="mx-pairs">${pairs}</div>`;
  });
  return `<div class="matrix">${rows.join('')}</div>`;
}

/** The two renderings of one item, shown when a pair of bricks is pointed at. */
export function itemDetail(no) {
  const i = ITEMS.find((item) => item.no === no);
  const col = (who, r) => `
    <div><p class="q"><span class="who">${who}: </span>${r.text}${r.page ? ' ' + pg(r.page) : ''}</p>${codeTag(r.code)}</div>`;
  return `
    <p class="mx-src">${fa(i.fa)}${pg(i.page)}</p>
    <div class="cmp-cols">${col('Spooner', i.spooner)}${col('Bashiri', i.bashiri)}</div>`;
}

// The story, the printing used as source text and the two translations, on one line of time.
function timeline() {
  const at = (year) => `${(((year - 1942) / (1995 - 1942)) * 100).toFixed(1)}%`;
  const mark = (year, cls, title, text) =>
    `<div class="tl ${cls}" style="left:${at(year)}"><b>${year}</b><span class="tl-t">${title}</span><span>${text}</span></div>`;
  return `
  <div class="timeline">
    ${mark(1942, 'tl-first', 'Hedayat', `${fa('سگ ولگرد')}`)}
    ${mark(1963, '', 'Source text', 'the seventh printing')}
    ${mark(1979, 'tl-en', 'Spooner', 'in an anthology, one footnote')}
    ${mark(1995, 'tl-en tl-last', 'Bashiri', 'on his website, two notes')}
  </div>`;
}

// How the corpus was counted: one story, 25 items, 50 renderings, 8 strategies.
function methodFlow() {
  const grid = (k) => `<span class="grid25">${`<i class="b-${k}"></i>`.repeat(25)}</span>`;
  const scale = `<span class="steps steps-big">${ORDER.map((c) => `<i class="on-${kind(c)}"></i>`).join('')}</span>`;
  return `
  <div class="flow">
    <div class="flow-step"><div class="flow-art">${grid('kept')}</div><p><b>25</b> items</p><p class="fine">each counted once, at its first occurrence</p></div>
    <div class="flow-step"><div class="flow-art">${grid('plain')}${grid('plain')}</div><p><b>50</b> renderings</p><p class="fine">25 by Spooner, 25 by Bashiri</p></div>
    <div class="flow-step"><div class="flow-art">${scale}</div><p><b>8</b> strategies</p><p class="fine">one for each rendering</p></div>
  </div>`;
}

// Aixelá's strategies as a scale, with Venuti's two poles under it.
function frameworkDiagram() {
  const cell = (s) => `<i class="${s.used ? `on-${s.code === 'D' ? 'deleted' : s.group === 'conservation' ? 'kept' : 'replaced'}` : 'off'}"></i>`;
  const names = (group) =>
    STRATEGIES.filter((s) => s.group === group)
      .map((s) => `<li class="${s.used ? '' : 'unused'}">${s.name}</li>`)
      .join('');
  const cells = (group) => STRATEGIES.filter((s) => s.group === group).map(cell).join('');
  return `
  <div class="fw">
    <p class="fw-axis"><span>least intervention</span><span>most intervention</span></p>
    <div class="fw-scale" aria-hidden="true"><span class="fw-keep">${cells('conservation')}</span><span class="fw-replace">${cells('substitution')}</span></div>
    <div class="fw-lists">
      <div><p class="fw-h"><i class="dot dot-kept"></i>Conservation: the item is kept</p><ol>${names('conservation')}</ol></div>
      <div><p class="fw-h"><i class="dot dot-replaced"></i>Substitution: the item is replaced</p><ol>${names('substitution')}</ol></div>
    </div>
  </div>`;
}

// Venuti's two poles sit under the two halves of Aixelá's scale.
const VENUTI = `
  <div class="fw-lists fw-venuti">
    <p>usually towards <b>foreignization</b>: the reader feels the difference</p>
    <p>usually towards <b>domestication</b>: a fluent, familiar text</p>
  </div>`;

// What the kept items look like in English: most of them are linguistic translation.
function conservationBars() {
  const row = (who) => {
    const t = totals(who);
    const lt = t.counts.LT;
    return `
    <div class="tot">
      <p class="tot-head"><b>${NAMES[who]}</b><span>${lt} of ${t.conservation} kept items are linguistic translation</span></p>
      <div class="tot-bar tot-bar-fixed" role="img" aria-label="${lt} of ${t.conservation} kept items are linguistic translation">
        ${bricks(lt, 'pale')}${bricks(t.conservation - lt, 'kept')}
      </div>
    </div>`;
  };
  return `<div class="tots">${row('spooner')}${row('bashiri')}</div>`;
}

// The finding in one grid: where each translator puts the foreign marks.
const PLACE_PEOPLE = `
  <div class="grid22">
    <span></span><span class="g-head">Spooner, 1979</span><span class="g-head">Bashiri, 1995</span>
    <span class="g-row">The place</span>
    <p class="g-cell g-marked"><b>marked</b><i>jub</i>, the desert, a high mud wall</p>
    <p class="g-cell"><b>plain</b>some fields, a sluice, the village</p>
    <span class="g-row">The people</span>
    <p class="g-cell"><b>plain</b>the call, the curse, the washing</p>
    <p class="g-cell g-marked"><b>marked</b>bia, Allah, ritually</p>
  </div>`;

// ---------------------------------------------------------------------------
// The stops. `cam` is where the camera stands and what it looks at, in metres.
// `tod` is the time of day, from 0 (noon) to 1 (dusk).
// ---------------------------------------------------------------------------

export const STOPS = [
  {
    id: 'title',
    section: 'The square of Varamin',
    title: 'Title',
    layout: 'title',
    cam: { pos: [-7.5, 2.1, 17.5], look: [-5, 3.4, -12], fov: 46 },
    tod: 0,
    html: `
      <p class="title-fa" lang="fa" dir="rtl">سگ ولگرد</p>
      <h1>An analysis of culture-specific items in Sadeq Hedayat’s “The Stray Dog” and its English translations by Brian Spooner and Iraj Bashiri</h1>
      <p class="byline">Kian Kanzi</p>
      <p class="affil">Allameh Tabataba’i University, Department of English Translation Studies<br>
      Comparative Analysis of Translated Islamic Texts II, Fall 2026</p>
      <p class="hint">Press the right arrow key, or click the square, to walk in.</p>`,
    notes: `Culture-specific items are words and phrases tied to the daily life, beliefs and habits of one culture, with no ready equivalent in another. Each time one appears, the translator must decide whether to keep it, explain it, or replace it with something the reader already knows. These decisions matter most when the meaning of the text depends on the items. This talk stays in the place where the story happens: the square of Varamin, a small town south of Tehran.`,
  },
  {
    id: 'story',
    section: '1. Introduction',
    title: 'The reason for the beating',
    layout: 'side',
    cam: { pos: [-4.9, 1.2, -1.5], look: [-6.3, 0.85, -8.6], fov: 42 },
    tod: 0.04,
    html: `
      <h2>Pat understands none of it, so the reader has to</h2>
      <p>The people of the square beat him. The narrator gives their reason in one sentence:</p>
      <p class="lead-fa">${fa('سگ نجسی را که مذهب نفرین کرده و هفتا جان دارد برای ثواب')}${pg(11)}</p>
      <p class="cmp-gloss">[an unclean dog that religion has cursed and that has seven lives, for religious merit]</p>`,
    notes: `Hedayat’s story was published in 1942. Pat, a Scottish dog, loses his master in the square of Varamin and lives there for two winters, until he collapses beside the road after chasing a car. The people of the square beat him, and the narrator gives their reason in one sentence, on page 11: they find it natural to torment an unclean dog that religion has cursed and that has seven lives, for religious merit. Pat understands none of this, so the reader has to understand it for him, and the only way to do that is through the religious and everyday items of the text.`,
  },
  {
    id: 'questions',
    section: '1. Introduction',
    title: 'Two translations, three questions',
    layout: 'side',
    wide: true,
    cam: { pos: [-33, 10.5, 25], look: [2, 2.5, -9], fov: 42 },
    tod: 0.08,
    html: `
      <h2>Two translations, three questions</h2>
      ${timeline()}
      <ol class="questions">
        <li>Which types of items, and how often?</li>
        <li>Which strategies, and where do the two differ?</li>
        <li>Foreignization or domestication, and what image of Iranian society?</li>
      </ol>`,
    notes: `The story has two English translations. Brian Spooner’s was printed in 1979 in Sadeq Hedayat: An Anthology, edited by Ehsan Yarshater; Iraj Bashiri’s, from 1995, is published on the translator’s own website. I compare how the two handle the culture-specific items of the story, within one analytical area of the course: cultural representation and culture-specific items. I ask three questions. One: what types of culture-specific items appear in the story, and how often does each type occur? Two: which strategies does each translator use, and where do the two translations differ? Three: is each translation closer to foreignization or to domestication, and how does this affect the image of Iranian society in the story?`,
  },
  {
    id: 'framework',
    section: '2. Theoretical framework',
    title: 'Newmark, Aixelá, Venuti, Toury',
    layout: 'side',
    wide: true,
    cam: { pos: [19, 3.2, 12.5], look: [6.5, 5.4, 0], fov: 44 },
    tod: 0.12,
    html: `
      <h2>One framework for each question</h2>
      <p class="fw-q"><b>Newmark (1988)</b> What kind of item?</p>
      <ul class="chips">
        <li>Ecology</li><li>Material culture</li><li>Social culture</li><li>Customs and concepts</li><li>Gestures and habits</li>
      </ul>
      <p class="fw-q"><b>Aixelá (1996)</b> What did the translator do?</p>
      ${frameworkDiagram()}
      <p class="fw-q"><b>Venuti (2018)</b> What does the reader meet?</p>
      ${VENUTI}
      <p class="fine">Following Toury (2012), the aim is to describe, not to decide which translation is better.</p>`,
    notes: `Newmark calls such items “cultural words” and sorts them into five categories: ecology; material culture, such as food, clothes, houses and towns; social culture, that is, work and leisure; organisations, customs and concepts, including religious ones; and gestures and habits. I use these to answer the first question. For the strategies I use Aixelá, who does not treat culture-specific items as a fixed list of words: an item becomes one when it causes a translation problem, because the thing it refers to does not exist in the target culture or has a different value there. In conservation the translator keeps the item or stays close to it; in substitution the translator replaces it. The list moves from the least intervention by the translator to the most. The three faded strategies do not occur in either translation. Venuti gives the wider frame: a domesticating translation brings the foreign text close to the values of the target culture and reads fluently, while a foreignizing translation lets the reader feel the cultural difference. Conservation usually pushes a translation toward foreignization and substitution toward domestication, but the link is not automatic, and I come back to that in the discussion. I also follow Toury’s descriptive approach.`,
  },
  {
    id: 'method',
    section: '3. Methodology and corpus',
    title: 'How the items were counted',
    layout: 'side',
    wide: true,
    cam: { pos: [-10, 5.2, 4], look: [-22, 11.5, -46], fov: 40 },
    tod: 0.17,
    html: `
      <h2>25 items, 50 renderings, one strategy each</h2>
      ${methodFlow()}
      <ul class="plain">
        <li>Where two strategies combine, I coded the one that tells the reader more.</li>
        <li>Left out: idioms (Khoshhal, 2020) and Pat’s Scottish home.</li>
        <li>Limits: one coder, soft borders between strategies, small numbers.</li>
      </ul>`,
    notes: `The direction is Persian into English. The corpus has three texts. The source is the title story of Hedayat’s 1942 collection, in the seventh printing of 1963, pages 9 to 22, which I read in the proofread transcription on Persian Wikisource. Spooner’s translation is in the Yarshater anthology, pages 119 to 126, with one footnote. Bashiri’s is on his website, with two numbered notes and no page numbers, so I quote it without them. I compared the whole story with both translations sentence by sentence and recorded an item when it belonged to one of Newmark’s categories and was tied to Iranian daily life or belief. I counted each item once, at its first occurrence, which gave 25 items and 50 renderings. When a rendering combined two strategies, for example a transliteration with a footnote, I coded the one that tells the reader more. I left out idioms, which Khoshhal (2020) has already studied, and the foreign elements of the dog’s first home, his name, his breed and Scotland, which are not foreign for an English reader. Repetition could not occur, because the two languages use different scripts, and I found no case of synonymy or autonomous creation. The limits: I did the coding alone; some borders are not sharp, especially the one between linguistic translation and absolute universalization; and the number of items is small, so the percentages show only a tendency.`,
  },
  {
    id: 'categories',
    section: '4.1 Overview',
    title: 'Table 1: the items by category',
    layout: 'side',
    cam: { pos: [0, 43, 31], look: [0, 0, -6], fov: 48 },
    tod: 0.22,
    params: { markers: 1 },
    labels: ['markers'],
    html: `
      <h2>Thirteen of the 25 items are material culture</h2>
      ${categoryList()}
      <p>Only five are religious, but four of them stand in two sentences on page&nbsp;11.</p>
      <p class="fine">Point at a row to light up its items in the square.</p>`,
    notes: `Table 1 of the paper. Material culture has 13 of the 25 items: the food sold and eaten in the square, and the places and objects of a small Iranian town. Religious concepts and customs have only 5 items, but four of them stand together in two sentences on page 11, the passage that gives the reason for the dog’s suffering. In the square, each marker stands where its item belongs.`,
  },
  {
    id: 'items',
    section: '4.1 Overview',
    title: 'Item by item',
    layout: 'side',
    wide: true,
    cam: { pos: [0, 40, 33], look: [0, 0, -6], fov: 48 },
    tod: 0.26,
    params: { markers: 1, pairs: 1 },
    labels: ['markers'],
    html: `
      <h2>The same strategy for 10 items, a different one for 15</h2>
      ${itemMatrix()}
      <div class="mx-detail" aria-live="polite"><p class="fine">Point at a pair to read its two renderings.</p></div>
      <p class="fine legend"><span>left brick: Spooner</span> <span>right brick: Bashiri</span> <span>joined: the same strategy</span><br>
      <span><i class="dot dot-kept"></i>kept</span> <span><i class="dot dot-replaced"></i>replaced</span> <span><i class="dot dot-deleted"></i>deleted</span></p>`,
    notes: `This is the appendix of the paper, Table A1, drawn as bricks. Every item has two bricks: the left one is Spooner’s rendering and the right one is Bashiri’s. A glazed brick is an item kept, a mud brick an item replaced, and an outline an item deleted. Where the two bricks are joined, the two translators use the same strategy. They do so for 10 items and use different strategies for 15. The same pairs stand over the square, each where its item belongs. Pointing at a pair shows the two renderings.`,
  },
  {
    id: 'strategies',
    section: '4.1 Overview',
    title: 'Table 2: the strategies',
    layout: 'side',
    wide: true,
    cam: { pos: [20.2, 2.9, 13.4], look: [16.85, 1.05, 0.4], fov: 44 },
    tod: 0.3,
    params: { walls: 1 },
    labels: ['walls'],
    html: `
      <h2>Spooner replaces more, Bashiri keeps more</h2>
      ${totalBars()}
      ${butterfly()}
      <p class="fine legend"><span><i class="dot dot-kept"></i>conservation</span> <span><i class="dot dot-replaced"></i>substitution</span> <span><i class="dot dot-deleted"></i>deletion, a form of substitution</span></p>`,
    notes: `Table 2 of the paper. Spooner uses conservation for 11 items, 44 percent, and substitution for 14, 56 percent. Bashiri uses conservation for 17 items, 68 percent, and substitution for 8, 32 percent. Bashiri’s most frequent strategy is linguistic translation, with 11 items. In Spooner, linguistic translation and absolute universalization are equal, with 7 items each. Spooner deletes two items and Bashiri none. In the square, each wall has 25 bricks, one for each rendering.`,
  },
  {
    id: 'food',
    section: '4.2 Material culture and ecology',
    title: 'Rice pudding and pumpkin seeds',
    layout: 'side',
    wide: true,
    cam: { pos: [10.6, 2.0, 7.6], look: [6.6, 0.75, 3.3], fov: 38 },
    tod: 0.36,
    labels: ['food'],
    html: `
      <h2>Plain rice does not explain the mother’s milk</h2>
      ${HEAD}
      ${compare({
        source: 'شیربرنج و تخمه کدو',
        page: 9,
        spooner: { text: '“nuts and rice”', page: 119, code: 'AU' },
        bashiri: { text: '“rice custard and pumpkin seeds”', code: 'LT' },
      })}
      <p class="lead-in">Page 13, the smell that reminds Pat of his mother:</p>
      ${compare({
        source: 'این مایع سفید که آنقدر شبیه شیر مادرش بود',
        page: 13,
        long: true,
        gloss: '[this white liquid that was so like his mother’s milk]',
        spooner: { text: '“the smell of rice”, then “This white mess, so like his mother’s milk”', page: 121 },
        bashiri: { text: '“rice custard”, then “This white liquid”' },
      })}
      <p class="fine">${steps('LT')} The scale shows each strategy: further right means more intervention.</p>`,
    notes: `The two translators agree on the shops. The attari, a shop that sells herbs, spices and traditional remedies, becomes “grocer’s” in Spooner and “a drugstore” in Bashiri, and the traditional teahouse becomes a café in both. These are the clearest cases of naturalization. The food is treated differently. Spooner reduces the two items to “nuts and rice”, while Bashiri keeps both. The difference matters on page 13, where the smell of the rice pudding reminds Pat of his mother. Bashiri’s reader can follow the link from “rice custard” to “This white liquid”. Spooner’s reader meets “the smell of rice” and then “This white mess, so like his mother’s milk”, and plain rice does not explain the comparison. The small scale under each rendering shows its strategy: further right means more intervention by the translator.`,
  },
  {
    id: 'jub',
    section: '4.2 Material culture and ecology',
    title: 'The water channel',
    layout: 'side',
    wide: true,
    cam: { pos: [-21.5, 1.15, -8.6], look: [0, 0.4, -10.8], fov: 40 },
    tod: 0.43,
    labels: ['jub'],
    html: `
      <h2>One foreign word becomes a motif</h2>
      ${HEAD}
      ${compare({
        source: 'جوی',
        page: 10,
        spooner: { text: '“the <i>jub</i>”, with the footnote “Water channel.”', page: 119, code: 'EG' },
        bashiri: { text: '“the juy”', code: 'OA' },
      })}
      ${compare({
        source: 'راه آب',
        page: 11,
        gloss: 'the opening that lets water pass under a garden wall',
        spooner: { text: '“the bed of an empty <i>jub</i>”', page: 120, code: 'LU' },
        bashiri: { text: '“a sluice”', code: 'AU' },
      })}
      <p>Spooner: one footnote, then the word nine times.</p>`,
    notes: `The water channel shows the opposite pattern from the food. Spooner writes “jub” in italics, in its colloquial form, explains it in the translation’s only footnote, “Water channel.”, and then uses the word nine times. It even stands for the opening that lets water pass under a garden wall, which becomes “the bed of an empty jub”. One foreign word thus becomes a motif of Spooner’s translation. Bashiri transliterates the word as “juy” without a note and translates the opening as “a sluice”, which keeps the two things apart.`,
  },
  {
    id: 'sahra',
    section: '4.2 Material culture and ecology',
    title: 'The desert, or some fields',
    layout: 'low',
    cam: { pos: [41, 5.2, 12], look: [130, 1.5, 12], fov: 50 },
    tod: 0.5,
    params: { desertN: 1, fieldsS: 1 },
    html: `
      <div class="low-grid">
        <div class="low-side"><p class="q">“the desert” ${pg(126)}</p>${codeTag('LT')}<p class="who-line">Spooner, 1979</p></div>
        <div class="low-mid">
          <p class="cmp-src">${fa('صحرا')}${pg(21)}</p>
          <p class="cmp-gloss">the open country outside the town</p>
        </div>
        <div class="low-side"><p class="q">“some fields”</p>${codeTag('AU')}<p class="who-line">Bashiri, 1995</p></div>
      </div>`,
    notes: `On page 21 the word means the open country outside the town. Spooner translates it as “the desert”, although a few lines later the same translation has a field beside the road. Bashiri writes “some fields”. “Desert” is the dictionary equivalent, but it makes the landscape more exotic than it is in the source. The road out of Varamin is shown here with Spooner’s landscape on the left and Bashiri’s on the right.`,
  },
  {
    id: 'unclean',
    section: '4.3 Religious concepts and customs',
    title: 'Unclean, seven lives, merit',
    layout: 'side',
    wide: true,
    cam: { pos: [-13.2, 1.7, -3.4], look: [-6.4, 0.95, -8.6], fov: 40 },
    tod: 0.56,
    html: `
      <h2>Both keep “unclean”, and they part over the merit</h2>
      ${HEAD}
      ${compare({
        source: 'سگ نجس',
        page: 11,
        spooner: { text: '“a creature which their religion had pronounced unclean”', page: 120, code: 'LT' },
        bashiri: { text: '“an unclean dog”', code: 'LT' },
      })}
      ${compare({
        source: 'هفتا جان دارد',
        page: 11,
        spooner: { text: '“had seventy lives”', page: 120, code: 'LT' },
        bashiri: { text: '“possessed of seven lives”', code: 'LT' },
      })}
      ${compare({
        source: 'برای ثواب',
        page: 11,
        gloss: 'the merit that a believer earns by a good act',
        spooner: { text: '“to earn their place in heaven”', page: 120, code: 'N' },
        bashiri: { text: '“worthy of eternal reward”', code: 'LT' },
      })}`,
    notes: `Both translators keep the word as “unclean”. They also keep the folk belief that a dog has seven lives instead of changing it to the nine lives of the English cat, although Spooner’s number, “seventy lives”, does not match the source. The third item is the merit that a believer earns by a good act. Bashiri stays close to it with “worthy of eternal reward”, while Spooner uses a phrase that English readers know from Christian usage, “to earn their place in heaven”.`,
  },
  {
    id: 'god',
    section: '4.3 Religious concepts and customs',
    title: 'God and Allah',
    layout: 'side',
    wide: true,
    cam: { pos: [3.2, 2.5, -1.2], look: [10.4, 1.2, -9.2], fov: 40 },
    tod: 0.62,
    html: `
      <h2>The source says God, and one translation says Allah</h2>
      ${HEAD}
      ${compare({
        source: 'محض رضای خدا',
        page: 11,
        gloss: 'Hedayat uses the ordinary Persian word for God.',
        spooner: { text: '“It was to please God that they all hurt him”', page: 120, code: 'LT' },
        bashiri: { text: '“To please Allah, they beat him.”', code: 'LU' },
      })}
      <p>Spooner adds distance another way: “their religion” ${pg(120)}.</p>`,
    notes: `This is the most interesting pair. Hedayat uses the ordinary Persian word for God, and Spooner translates it directly. Bashiri writes “To please Allah, they beat him.” The word “Allah” is not in the source at this point, but it is a word of the source culture that every English reader recognizes, so in Aixelá’s terms it is a limited universalization. Its effect is to mark the people of the square as Muslims more strongly than the Persian sentence does. Spooner marks the distance in another way, by adding a possessive: the dog is “a creature which their religion had pronounced unclean and cursed”, where the source only says that religion has cursed it.`,
  },
  {
    id: 'washing',
    section: '4.3 Religious concepts and customs',
    title: 'The ritual washing',
    layout: 'side',
    wide: true,
    cam: { pos: [0.4, 1.55, -5.2], look: [5.3, 0.6, -10.3], fov: 40 },
    tod: 0.67,
    labels: ['wash'],
    html: `
      <h2>The washing keeps its religious meaning in one version only</h2>
      <p class="lead-in">The shop owner has touched an unclean animal:</p>
      ${HEAD}
      ${compare({
        source: 'دستش را لب جوی آب کر داد',
        page: 18,
        long: true,
        spooner: { text: '“washed his hands carefully in the <i>jub</i>”', page: 124, code: 'AU' },
        bashiri: { text: '“walked to the juy and, ritually, washed his hands three times”', code: 'IG' },
      })}
      <p>The word “ritually” and the number are not in the source: a gloss inside the sentence.</p>`,
    notes: `The last religious item comes on page 18. A man feeds Pat and takes off his collar. Pat is then kicked away, and the shop owner makes his hand ritually clean again in the water of the channel, because he has touched an unclean animal. Spooner writes that he “washed his hands carefully in the jub”. The act is there, but its religious meaning is gone, and a reader may think the man is only washing off dirt. Bashiri writes that he “walked to the juy and, ritually, washed his hands three times”. The word “ritually” and the number are not in the source; they work as a gloss inside the sentence and tell the reader that the dog is being treated as a source of impurity.`,
  },
  {
    id: 'speech',
    section: '4.4 Social culture and gestures',
    title: 'A curse, a call and a morsel',
    layout: 'side',
    wide: true,
    cam: { pos: [-8.6, 1.5, -1.9], look: [-6.7, 1.0, -8.4], fov: 42 },
    tod: 0.72,
    labels: ['curse'],
    html: `
      <h2>A curse, a call and a morsel</h2>
      ${HEAD}
      ${compare({
        source: 'بدمسب صاحاب!',
        page: 11,
        gloss: 'literally “you whose owner has a bad religion”',
        spooner: { text: '“The man who had thrown the stone swore”', page: 120, code: 'D' },
        bashiri: { text: '“Lousy mutt!”', code: 'N' },
      })}
      ${compare({
        source: 'بیاه... بیاه!',
        page: 17,
        spooner: { text: '“Here . . . here!”', page: 124, code: 'N' },
        bashiri: { text: '“bia... bia!”, with the note ‘Persian for “come... come!”’', code: 'EG' },
      })}
      ${compare({
        source: 'یک لقمۀ مهر و محبت',
        page: 14,
        spooner: { text: '“a piece of meat, a token of her affection for him”', page: 122, code: 'IG' },
        bashiri: { text: '“one or two choice pieces of meat”', code: 'AU' },
      })}`,
    notes: `When the boy hits Pat with a stone he shouts a colloquial curse that insults an animal through its owner. Neither translator keeps it. Spooner deletes the words and reports the act; Bashiri uses an English insult aimed at the dog and not at the owner. In my reading, both versions lose a detail that fits the story well: even the curse is about religion, and it reaches Pat’s absent master. The call gets opposite treatments. The next sentence of the story says how strange the man’s voice sounded to Pat, so Bashiri’s reader meets a foreign word at the moment the dog hears a strange voice, and Spooner’s reader does not. The one gesture is the morsel the master’s wife makes for the dog with her own hand as a sign of love. Here Spooner is the one who explains, and Bashiri keeps only the food.`,
  },
  {
    id: 'discussion',
    section: '5. Discussion',
    title: 'Conservation is not foreignization',
    layout: 'side',
    wide: true,
    cam: { pos: [-35, 12.5, 30], look: [1, 1.5, -6], fov: 44 },
    tod: 0.78,
    html: `
      <h2>Keeping an item does not make it foreign</h2>
      ${conservationBars()}
      <p class="fine legend"><span><i class="dot dot-pale"></i>linguistic translation: “pumpkin seeds”, “an unclean dog”</span> <span><i class="dot dot-kept"></i>the other kept items</span></p>
      <div class="words">
        <p class="words-h">Persian words carried into the English text</p>
        <p><b>Spooner</b><span class="word"><i>jub</i></span></p>
        <p><b>Bashiri</b><span class="word">juy</span><span class="word">bia</span></p>
      </div>
      <ol class="questions short">
        <li>Most kept items do not sound foreign.</li>
        <li>The two foreignize in different places.</li>
        <li>That changes the image of Iranian society.</li>
      </ol>`,
    notes: `In numbers, Bashiri conserves more and Spooner substitutes more. That would answer the third question if conservation always meant foreignization, but the examples show three reasons why it does not. First, most of Bashiri’s conservation is linguistic translation, as in “pumpkin seeds”, “the apprentice” and “an unclean dog”. These renderings are accurate but do not sound foreign, and an English reader passes over them without noticing another culture. Very few renderings bring a Persian word into the English text: Spooner has one, “jub”, and Bashiri has two, “juy” and “bia”. Both also write the name Varamin and the word “kebab” or “kabob”, which English already has. The second and third reasons are the next two stops.`,
  },
  {
    id: 'spooner',
    section: '5. Discussion',
    title: 'Spooner’s square',
    layout: 'side',
    cam: { pos: [-30, 14, 25], look: [7, 1, -6.5], fov: 46 },
    tod: 0.84,
    params: { glowPlace: 1, mudWall: 1, desertN: 1, desertS: 1 },
    labels: ['lensPlace'],
    html: `
      <h2>Spooner: an exotic place with ordinary people</h2>
      <dl class="marks">
        <dt><span class="dot dot-kept"></span>Foreign marks on the place</dt>
        <dd>“<i>jub</i>”, “the desert”, a “high mud wall”</dd>
        <dt><span class="dot dot-replaced"></span>Made ordinary English</dt>
        <dd>the food, the call, the curse, the washing</dd>
      </dl>
      <p>The people could be believers of almost any religion.</p>`,
    notes: `Second, the two translators foreignize in different places. Spooner’s one Persian word names a thing, the water channel, and repetition makes it part of the scenery. Spooner’s reader also gets “the desert” and, on page 122, a “high mud wall” that the source does not mention. At the same time, the food, the call, the curse and the ritual washing all become ordinary English. Spooner’s square is an exotic place with ordinary people in it. In the source the narrator openly names the cause of the square’s cruelty: popular religious belief. Spooner keeps the statement (“unclean”, “to please God”) but puts it in the vocabulary of religion in general, and removes the religious sense from the washing and the curse. The people in Spooner’s version could be believers of almost any religion, although the added “their” keeps them at a distance from the reader. In Venuti’s terms, Spooner’s fluent text hides part of the difference.`,
  },
  {
    id: 'bashiri',
    section: '5. Discussion',
    title: 'Bashiri’s square',
    layout: 'side',
    cam: { pos: [-17, 7.2, 9.5], look: [2.5, 0.9, -8], fov: 44 },
    tod: 0.88,
    params: { glowPeople: 1, fieldsN: 1, fieldsS: 1 },
    labels: ['lensPeople'],
    html: `
      <h2>Bashiri: a plainer place with marked people</h2>
      <dl class="marks">
        <dt><span class="dot dot-replaced"></span>A plainer place</dt>
        <dd>“some fields”, “a sluice”, “the village”</dd>
        <dt><span class="dot dot-kept"></span>Foreign marks on the people</dt>
        <dd>“bia”, “To please Allah”, “ritually”</dd>
      </dl>
      <p>The cruelty is more likely to read as Islamic. “Allah” goes further than the source, which says ${fa('خدا')}.</p>`,
    notes: `Bashiri does the reverse. The place is plainer, and the foreign marks are on the people, who say “bia”, act “To please Allah”, and wash “ritually”. Third, this difference changes the image of Iranian society. Bashiri makes the belief explicit and specific, so readers of that version are more likely to see the cruelty as Islamic. This is close to what a Persian reader understands from the words for unclean and for the ritual washing, but “Allah” goes further than the source. In Venuti’s terms, Spooner’s fluent text hides part of the difference and Bashiri’s text shows it. Showing it has its own risk: the foreign culture can look stranger, and more defined by religion, than the original makes it. The texts alone cannot show why each translator made these choices. That question needs evidence from outside them.`,
  },
  {
    id: 'conclusion',
    section: '6. Conclusion',
    title: 'Conclusion',
    layout: 'side',
    wide: true,
    cam: { pos: [77.2, 1.2, 21.6], look: [62, 2.2, 13.6], fov: 42 },
    tod: 1,
    params: { ending: 1 },
    html: `
      <h2>Where the foreign marks fall matters as much as how many there are</h2>
      ${PLACE_PEOPLE}
      ${totalBars()}
      <p class="fine">Next: other stories that both have translated, such as “Three Drops of Blood”.</p>`,
    notes: `I compared 25 culture-specific items of the story in the two translations. Most belong to material culture, and a small group of religious items carries the central idea of the story. Spooner’s translation substitutes more than it conserves, 56 percent against 44, mainly through general words and items of the target culture. Bashiri’s conserves more than it substitutes, 68 percent against 32, mainly through close translation and glosses. Overall, Spooner’s is the more domesticating translation, except for the word “jub”, and Bashiri’s the more foreignizing, except for the shops and one curse. The comparison also showed that counting strategies is not enough, because where the foreign marks fall matters as much as how many there are. Spooner puts them on the place and Bashiri on the people and their religion, so the two versions give different pictures of the society that destroys the dog. A larger study could add other stories that both translators have translated, such as “Three Drops of Blood”, to see whether these patterns belong to the translators or only to this story. The full list of 25 items is one key away: press A.`,
  },
];

export const SOURCES = [
  'Aixelá (1996): conservation and substitution strategies for culture-specific items',
  'Hedayat (1963): «سگ ولگرد», seventh printing, pp. 9–22, read in the proofread transcription on Persian Wikisource',
  'Hedayat (1979): “The Stray Dog”, translated by Brian Spooner, in <i>Sadeq Hedayat: An Anthology</i>, edited by Ehsan Yarshater, pp. 119–126',
  'Hedayat (1995): “The Stray Dog”, translated by Iraj Bashiri, on the translator’s website',
  'Khoshhal (2020): idiomatic expressions in “The Stray Dog”, classified with Mona Baker’s strategies',
  'Newmark (1988): the five categories of cultural words',
  'Toury (2012): the descriptive approach',
  'Venuti (2018): domestication and foreignization',
];
