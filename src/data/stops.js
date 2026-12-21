import { CATEGORIES, CATEGORY_ORDER, ITEMS, STRATEGIES, STRATEGY, USED_STRATEGIES, totals } from './items.js';

// ---------------------------------------------------------------------------
// Small helpers for the recurring pieces of a stop
// ---------------------------------------------------------------------------

const fa = (text) => `<span class="fa" lang="fa" dir="rtl">${text}</span>`;
const pg = (n) => `<span class="pg">p.&nbsp;${n}</span>`;

const kind = (code) => (code === 'D' ? 'deleted' : STRATEGY[code].group === 'conservation' ? 'kept' : 'replaced');
const codeTag = (code) => `<p class="code code-${kind(code)}">${STRATEGY[code].name}</p>`;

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

function strategyTable() {
  const s = totals('spooner');
  const b = totals('bashiri');
  const row = (st) => `
    <tr class="row-${st.group}">
      <th scope="row"><span class="dot dot-${kind(st.code)}"></span>${st.name}</th>
      <td>${s.counts[st.code]} <small>${pct(s.counts[st.code])}</small></td>
      <td>${b.counts[st.code]} <small>${pct(b.counts[st.code])}</small></td>
    </tr>`;
  const total = (label, key) => `
    <tr class="row-total">
      <th scope="row">${label}</th>
      <td>${s[key]} <small>${pct(s[key])}</small></td>
      <td>${b[key]} <small>${pct(b[key])}</small></td>
    </tr>`;
  const cons = USED_STRATEGIES.filter((st) => st.group === 'conservation');
  const subs = USED_STRATEGIES.filter((st) => st.group === 'substitution');
  return `
  <table class="tally">
    <thead><tr><th scope="col">Strategy (Aixelá, 1996)</th><th scope="col">Spooner</th><th scope="col">Bashiri</th></tr></thead>
    <tbody>
      ${cons.map(row).join('')}
      ${total('Conservation, total', 'conservation')}
      ${subs.map(row).join('')}
      ${total('Substitution, total', 'substitution')}
    </tbody>
  </table>`;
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

function strategyScale() {
  const list = (group) =>
    STRATEGIES.filter((s) => s.group === group)
      .map((s) => `<li class="${s.used ? '' : 'unused'}"><span class="dot dot-${group === 'conservation' ? 'kept' : s.code === 'D' ? 'deleted' : 'replaced'}"></span>${s.name}</li>`)
      .join('');
  return `
  <div class="scale">
    <div><p class="scale-h">Conservation: the item is kept</p><ol>${list('conservation')}</ol></div>
    <div><p class="scale-h">Substitution: the item is replaced</p><ol>${list('substitution')}</ol></div>
  </div>
  <p class="fine">Each list runs from the least intervention to the most. The faded strategies do not occur in either translation.</p>`;
}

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
      <p>Pat, a Scottish dog, loses his master in the square of Varamin and lives there for two winters. The people of the square beat him. The narrator gives their reason in one sentence: they find it natural to torment</p>
      <p class="lead-fa">${fa('سگ نجسی را که مذهب نفرین کرده و هفتا جان دارد برای ثواب')}${pg(11)}</p>
      <p class="cmp-gloss">[an unclean dog that religion has cursed and that has seven lives, for religious merit]</p>
      <p>The only way to understand it for him is through the religious and everyday items of the text.</p>`,
    notes: `Hedayat’s story was published in 1942. Pat loses his master in the square of Varamin and lives there for two winters, until he collapses beside the road after chasing a car. The people of the square beat him, and the narrator gives their reason in one sentence, on page 11. Pat understands none of this, so the reader has to understand it for him, and the only way to do that is through the religious and everyday items of the text.`,
  },
  {
    id: 'questions',
    section: '1. Introduction',
    title: 'Two translations, three questions',
    layout: 'side',
    cam: { pos: [-33, 10.5, 25], look: [2, 2.5, -9], fov: 42 },
    tod: 0.08,
    html: `
      <h2>Two translations, three questions</h2>
      <div class="pair">
        <div><h3>Brian Spooner, 1979</h3><p>In <i>Sadeq Hedayat: An Anthology</i>, edited by Ehsan Yarshater, pp.&nbsp;119–126. One footnote.</p></div>
        <div><h3>Iraj Bashiri, 1995</h3><p>On the translator’s own website. Two numbered notes, and no page numbers.</p></div>
      </div>
      <ol class="questions">
        <li>What types of culture-specific items appear in ${fa('سگ ولگرد')}, and how often does each type occur?</li>
        <li>Which strategies does each translator use, and where do the two translations differ?</li>
        <li>Is each translation closer to foreignization or to domestication, and how does this affect the image of Iranian society in the story?</li>
      </ol>`,
    notes: `The story has two English translations. Brian Spooner’s was printed in 1979 in an anthology of Hedayat’s stories; Iraj Bashiri’s, from 1995, is published on the translator’s own website. I compare how the two handle the culture-specific items of the story, within one analytical area of the course: cultural representation and culture-specific items. I ask three questions.`,
  },
  {
    id: 'framework',
    section: '2. Theoretical framework',
    title: 'Newmark, Aixelá, Venuti, Toury',
    layout: 'side',
    wide: true,
    dense: true,
    cam: { pos: [19, 3.2, 12.5], look: [6.5, 5.4, 0], fov: 44 },
    tod: 0.12,
    html: `
      <h2>One framework for each question</h2>
      <dl class="frames">
        <dt>What kind of item is it?</dt>
        <dd><b>Newmark (1988)</b>: five categories of “cultural words”, from ecology and material culture to customs, concepts and gestures.</dd>
        <dt>What did the translator do with it?</dt>
        <dd><b>Aixelá (1996)</b>: an item becomes culture-specific when it causes a translation problem. The solutions fall into two groups.
          ${strategyScale()}
        </dd>
        <dt>What does the reader meet?</dt>
        <dd><b>Venuti (2018)</b>: a domesticating translation reads fluently and stays close to the target culture; a foreignizing one lets the reader feel the difference.</dd>
      </dl>
      <p class="fine">Following Toury (2012), the aim is to describe what the two translators did, not to decide which translation is better.</p>`,
    notes: `Newmark calls such items “cultural words” and sorts them into five categories. I use these to answer the first question. For the strategies I use Aixelá, who does not treat culture-specific items as a fixed list of words: an item becomes one when it causes a translation problem, because the thing it refers to does not exist in the target culture or has a different value there. In conservation the translator keeps the item or stays close to it; in substitution the translator replaces it. Venuti gives the wider frame. Conservation usually pushes a translation toward foreignization and substitution toward domestication, but the link is not automatic, and I come back to that in the discussion. I also follow Toury’s descriptive approach.`,
  },
  {
    id: 'method',
    section: '3. Methodology and corpus',
    title: 'How the items were counted',
    layout: 'side',
    cam: { pos: [-10, 5.2, 4], look: [-22, 11.5, -46], fov: 40 },
    tod: 0.17,
    html: `
      <h2>25 items, 50 renderings, one strategy each</h2>
      <p>I compared the whole story with both translations, sentence by sentence, from Persian into English.</p>
      <ul class="plain">
        <li>An item counts when it belongs to one of Newmark’s categories and is tied to Iranian daily life or belief.</li>
        <li>Each item is counted once, at its first occurrence.</li>
        <li>Where a rendering combines two strategies, such as a transliteration with a footnote, I coded the one that tells the reader more.</li>
        <li>Left out: idioms, which Khoshhal (2020) has studied, and Pat’s first home (his name, his breed, Scotland), which is not foreign for an English reader.</li>
      </ul>
      <p class="fine">Limits: I coded alone; the border between linguistic translation and absolute universalization is not sharp; and with 25 items the percentages show only a tendency.</p>`,
    notes: `The corpus has three texts. The source is the title story of Hedayat’s 1942 collection, in the seventh printing of 1963, pages 9 to 22, which I read in the proofread transcription on Persian Wikisource. Spooner’s translation is in the Yarshater anthology, pages 119 to 126, with one footnote. Bashiri’s is on his website, with two numbered notes and no page numbers, so I quote it without them. One earlier study, Khoshhal (2020), classified one hundred idiomatic expressions of the story with Mona Baker’s strategies; I found no study comparing the culture-specific items in these two translations. Repetition could not occur, because the two languages use different scripts, and I found no case of synonymy or autonomous creation.`,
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
      <p>Religion has only five items, but four of them stand together in two sentences on page&nbsp;11, the passage that gives the reason for the dog’s suffering.</p>
      <p class="fine">Point at a category to find its items in the square.</p>`,
    notes: `Table 1 of the paper. Material culture has 13 of the 25 items: the food sold and eaten in the square, and the places and objects of a small Iranian town. Religious concepts and customs have only 5 items, but four of them stand together in two sentences on page 11, the passage that gives the reason for the dog’s suffering. In the square, each marker stands where its item belongs.`,
  },
  {
    id: 'strategies',
    section: '4.1 Overview',
    title: 'Table 2: the strategies',
    layout: 'side',
    wide: true,
    cam: { pos: [20.2, 2.9, 13.4], look: [16.85, 1.05, 0.4], fov: 44 },
    tod: 0.28,
    params: { walls: 1 },
    labels: ['walls'],
    html: `
      <h2>Spooner replaces more, Bashiri keeps more</h2>
      ${strategyTable()}
      <p>The two translators use the same strategy for 10 items and different strategies for 15.</p>
      <p class="fine legend"><span><i class="dot dot-kept"></i>glazed brick: conservation</span> <span><i class="dot dot-replaced"></i>mud brick: substitution</span> <span><i class="dot dot-deleted"></i>outline: deletion, a form of substitution</span></p>`,
    notes: `Table 2 of the paper. Spooner uses conservation for 11 items, 44 percent, and substitution for 14, 56 percent. Bashiri uses conservation for 17 items, 68 percent, and substitution for 8, 32 percent. Bashiri’s most frequent strategy is linguistic translation, with 11 items. In Spooner, linguistic translation and absolute universalization are equal, with 7 items each. Spooner deletes two items and Bashiri none. Each wall has 25 bricks, one for each rendering.`,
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
      <p>On page 13 the smell of the rice pudding reminds Pat of his mother:</p>
      ${compare({
        source: 'این مایع سفید که آنقدر شبیه شیر مادرش بود',
        page: 13,
        long: true,
        gloss: '[this white liquid that was so like his mother’s milk]',
        spooner: { text: '“the smell of rice”, then “This white mess, so like his mother’s milk”', page: 121 },
        bashiri: { text: '“rice custard”, then “This white liquid”' },
      })}`,
    notes: `The two translators agree on the shops. The attari, a shop that sells herbs, spices and traditional remedies, becomes “grocer’s” in Spooner and “a drugstore” in Bashiri, and the traditional teahouse becomes a café in both. These are the clearest cases of naturalization. The food is treated differently. Spooner reduces the two items to “nuts and rice”, while Bashiri keeps both. The difference matters on page 13. Bashiri’s reader can follow the link from “rice custard” to “This white liquid”. Spooner’s reader meets “the smell of rice” and then “This white mess, so like his mother’s milk”, and plain rice does not explain the comparison.`,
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
      <p>Spooner explains <i>jub</i> in the translation’s only footnote, then uses the word nine times. Bashiri gives no note and keeps the two things apart.</p>`,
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
    labels: ['sahra'],
    html: `
      <div class="low-grid">
        <div class="low-side"><p class="q">“the desert” ${pg(126)}</p>${codeTag('LT')}<p class="who-line">Spooner, 1979</p></div>
        <div class="low-mid">
          <p class="cmp-src">${fa('صحرا')}${pg(21)}</p>
          <p class="cmp-gloss">the open country outside the town</p>
          <p>“Desert” is the dictionary equivalent, but it makes the landscape more exotic than it is in the source.</p>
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
      <p>“Allah” is not in the source at this point. It marks the people of the square as Muslims more strongly than the Persian sentence does.</p>
      <p>Spooner marks the distance in another way, by adding a possessive: “a creature which their religion had pronounced unclean and cursed” ${pg(120)}. The source only says that religion has cursed it.</p>`,
    notes: `This is the most interesting pair. Hedayat uses the ordinary Persian word for God, and Spooner translates it directly. Bashiri writes “To please Allah, they beat him.” The word “Allah” is not in the source at this point, but it is a word of the source culture that every English reader recognizes, so in Aixelá’s terms it is a limited universalization. Its effect is to mark the people of the square as Muslims more strongly than the Persian sentence does. Spooner marks the distance in another way, by adding a possessive: “their religion”, where the source only says that religion has cursed the dog.`,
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
      <p>A man feeds Pat and takes off his collar. Pat is then kicked away, and the shop owner makes his hand ritually clean again in the water of the channel, because he has touched an unclean animal.</p>
      ${HEAD}
      ${compare({
        source: 'دستش را لب جوی آب کر داد',
        page: 18,
        long: true,
        spooner: { text: '“washed his hands carefully in the <i>jub</i>”', page: 124, code: 'AU' },
        bashiri: { text: '“walked to the juy and, ritually, washed his hands three times”', code: 'IG' },
      })}
      <p>In Spooner the act is there, but a reader may think the man is only washing off dirt. In Bashiri, “ritually” and the number are not in the source: they work as a gloss inside the sentence.</p>`,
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
    cam: { pos: [-35, 12.5, 30], look: [1, 1.5, -6], fov: 44 },
    tod: 0.78,
    html: `
      <h2>Keeping an item does not make it foreign</h2>
      <p>In numbers, Bashiri conserves more and Spooner substitutes more. That would settle the third question if conservation always meant foreignization. Three things show it does not.</p>
      <ol class="questions">
        <li>Most of Bashiri’s conservation is linguistic translation: “pumpkin seeds”, “the apprentice”, “an unclean dog”. These are accurate, but an English reader passes over them without noticing another culture.</li>
        <li>The two translators foreignize in different places.</li>
        <li>That difference changes the image of Iranian society.</li>
      </ol>
      <p class="fine">Persian words brought into the English text: one in Spooner (<i>jub</i>) and two in Bashiri (juy, bia). Both also write Varamin, and “kebab” or “kabob”, which English already has.</p>`,
    notes: `In numbers, Bashiri conserves more and Spooner substitutes more. That would answer the third question if conservation always meant foreignization, but the examples show three reasons why it does not. First, most of Bashiri’s conservation is linguistic translation. These renderings are accurate but do not sound foreign. Very few renderings bring a Persian word into the English text: Spooner has one and Bashiri has two. The second and third reasons are the next two stops.`,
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
        <dd>“<i>jub</i>”, which repetition makes part of the scenery; “the desert”; and on page 122 a “high mud wall” that the source does not mention.</dd>
        <dt><span class="dot dot-replaced"></span>Made ordinary English</dt>
        <dd>The food, the call, the curse and the ritual washing.</dd>
      </dl>
      <p>The statement of the cause stays (“unclean”, “to please God”), but in the vocabulary of religion in general. The people could be believers of almost any religion, although the added “their” keeps them at a distance from the reader.</p>`,
    notes: `Spooner’s one Persian word names a thing, the water channel, and repetition makes it part of the scenery. Spooner’s reader also gets “the desert” and, on page 122, a “high mud wall” that the source does not mention. At the same time, the food, the call, the curse and the ritual washing all become ordinary English. Spooner’s square is an exotic place with ordinary people in it. In the source the narrator openly names the cause of the square’s cruelty: popular religious belief. Spooner keeps the statement but puts it in the vocabulary of religion in general, and removes the religious sense from the washing and the curse. In Venuti’s terms, Spooner’s fluent text hides part of the difference.`,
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
        <dd>“some fields”, “a sluice”, “the village”.</dd>
        <dt><span class="dot dot-kept"></span>Foreign marks on the people</dt>
        <dd>They say “bia”, act “To please Allah”, and wash “ritually”.</dd>
      </dl>
      <p>The belief is explicit and specific, so readers are more likely to see the cruelty as Islamic. That is close to what a Persian reader understands from ${fa('نجس')} and ${fa('آب کر')}, but “Allah” goes further than the source, which says ${fa('خدا')}.</p>
      <p class="fine">Showing the difference has its own risk: the foreign culture can look stranger, and more defined by religion, than the original makes it.</p>`,
    notes: `Bashiri does the reverse. The place is plainer, and the foreign marks are on the people, who say “bia”, act “To please Allah”, and wash “ritually”. Bashiri makes the belief explicit and specific, so readers of that version are more likely to see the cruelty as Islamic. This is close to what a Persian reader understands from the source, but “Allah” goes further than the source. In Venuti’s terms, Spooner’s fluent text hides part of the difference and Bashiri’s text shows it. Showing it has its own risk: the foreign culture can look stranger, and more defined by religion, than the original makes it. The texts alone cannot show why each translator made these choices. That question needs evidence from outside them.`,
  },
  {
    id: 'conclusion',
    section: '6. Conclusion',
    title: 'Conclusion',
    layout: 'side',
    cam: { pos: [77.2, 1.2, 21.6], look: [62, 2.2, 13.6], fov: 42 },
    tod: 1,
    params: { ending: 1 },
    html: `
      <h2>Where the foreign marks fall matters as much as how many there are</h2>
      <div class="pair">
        <div><h3>Spooner, 1979</h3><p>56% substitution, 44% conservation. The more domesticating translation, except for the word <i>jub</i>.</p></div>
        <div><h3>Bashiri, 1995</h3><p>68% conservation, 32% substitution. The more foreignizing, except for the shops and one curse.</p></div>
      </div>
      <p>Spooner puts the marks on the place, and Bashiri on the people and their religion. The two versions give different pictures of the society that destroys the dog.</p>
      <p class="fine">A larger study could add other stories that both have translated, such as “Three Drops of Blood”, to see whether these patterns belong to the translators or only to this story.</p>`,
    notes: `I compared 25 culture-specific items of the story in the two translations. Most belong to material culture, and a small group of religious items carries the central idea of the story. Spooner’s translation substitutes more than it conserves, mainly through general words and items of the target culture. Bashiri’s conserves more than it substitutes, mainly through close translation and glosses. The comparison also showed that counting strategies is not enough, because where the foreign marks fall matters as much as how many there are. The full list of 25 items is one key away: press A.`,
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
