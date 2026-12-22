import { ITEMS, STRATEGY } from './items.js';

// ---------------------------------------------------------------------------
// The slides carry a headline, a chart and at most a line or two of text.
// `view` names the arrangement of the 50 blocks in src/scene/views.js.
// The full explanation of each stop is in its `notes`.
// ---------------------------------------------------------------------------

const fa = (text) => `<span class="fa" lang="fa" dir="rtl">${text}</span>`;
const pg = (n) => `<span class="pg">p.&nbsp;${n}</span>`;

export const kind = (code) => (code === 'D' ? 'deleted' : STRATEGY[code].group === 'conservation' ? 'kept' : 'replaced');
export const codeTag = (code) => `<p class="code"><i class="dot dot-${kind(code)}"></i>${STRATEGY[code].name}</p>`;

const LEGEND = `
  <ul class="legend">
    <li><i class="dot dot-kept"></i>Conservation: the item is kept</li>
    <li><i class="dot dot-replaced"></i>Substitution: the item is replaced</li>
    <li><i class="dot dot-deleted"></i>Deletion, a form of substitution</li>
  </ul>`;

/** One source item with its two renderings: Spooner first, then Bashiri. */
function compare({ source, page, gloss, spooner, bashiri }) {
  const row = (who, r) => `
    <dt>${who}</dt>
    <dd><p class="q">${r.text}${r.page ? ' ' + pg(r.page) : ''}</p>${r.code ? codeTag(r.code) : ''}</dd>`;
  return `
  <section class="cmp">
    <p class="cmp-src">${fa(source)}${pg(page)}</p>
    ${gloss ? `<p class="gloss">${gloss}</p>` : ''}
    <dl>${row('Spooner', spooner)}${row('Bashiri', bashiri)}</dl>
  </section>`;
}

/** What the tooltip says about one item. */
export function itemDetail(item) {
  const i = typeof item === 'number' ? ITEMS.find((x) => x.no === item) : item;
  return compare({ source: i.fa, page: i.page, spooner: i.spooner, bashiri: i.bashiri });
}

export const STOPS = [
  {
    id: 'title',
    section: 'Title',
    title: 'Title',
    view: 'title',
    layout: 'title',
    html: `
      <p class="title-fa" lang="fa" dir="rtl">سگ ولگرد</p>
      <h1>An analysis of culture-specific items in Sadeq Hedayat’s “The Stray Dog” and its English translations by Brian Spooner and Iraj Bashiri</h1>
      <p class="byline">Kian Kanzi</p>
      <p class="affil">Allameh Tabataba’i University, Department of English Translation Studies<br>
      Comparative Analysis of Translated Islamic Texts II, Fall 2026</p>
      <p class="fine">Press the right arrow key to start.</p>`,
    notes: `Culture-specific items are words and phrases tied to the daily life, beliefs and habits of one culture, with no ready equivalent in another. Each time one appears, the translator must decide whether to keep it, explain it, or replace it with something the reader already knows. These decisions matter most when the meaning of the text depends on the items. The 50 blocks on the screen are the data of this paper: 25 items, each translated twice. Every chart in this talk is the same 50 blocks in a new order.`,
  },
  {
    id: 'story',
    section: '1. Introduction',
    title: 'The reason for the beating',
    view: 'pages',
    html: `
      <h2>Four religious items on one page give the reason for the beating</h2>
      <p class="lead-fa">${fa('سگ نجسی را که مذهب نفرین کرده و هفتا جان دارد برای ثواب')}</p>
      <p class="gloss">[an unclean dog that religion has cursed and that has seven lives, for religious merit] ${pg(11)}</p>
      <p class="fine">Each block is one item, on the page where it first occurs.</p>`,
    notes: `Hedayat’s story was published in 1942. Pat, a Scottish dog, loses his master in the square of Varamin, a small town south of Tehran, and lives there for two winters, until he collapses beside the road after chasing a car. The people of the square beat him, and the narrator gives their reason in one sentence, on page 11: they find it natural to torment an unclean dog that religion has cursed and that has seven lives, for religious merit. Pat understands none of this, so the reader has to understand it for him, and the only way to do that is through the religious and everyday items of the text. The chart shows where the 25 items first occur. The dark blocks on page 11 are four of the five religious items.`,
  },
  {
    id: 'questions',
    section: '1. Introduction',
    title: 'Two translations, three questions',
    view: 'twoWalls',
    html: `
      <h2>Two translations, three questions</h2>
      <ol>
        <li>Which types of items, and how often?</li>
        <li>Which strategies, and where do the two differ?</li>
        <li>Foreignization or domestication, and what image of Iranian society?</li>
      </ol>`,
    notes: `The story has two English translations. Brian Spooner’s was printed in 1979 in Sadeq Hedayat: An Anthology, edited by Ehsan Yarshater; Iraj Bashiri’s, from 1995, is published on the translator’s own website. I compare how the two handle the culture-specific items of the story, within one analytical area of the course: cultural representation and culture-specific items. I ask three questions. One: what types of culture-specific items appear in the story, and how often does each type occur? Two: which strategies does each translator use, and where do the two translations differ? Three: is each translation closer to foreignization or to domestication, and how does this affect the image of Iranian society in the story? In the chart, S is a rendering by Spooner and B a rendering by Bashiri.`,
  },
  {
    id: 'framework',
    section: '2. Theoretical framework',
    title: 'Newmark, Aixelá, Venuti, Toury',
    view: 'staircase',
    html: `
      <h2>Each step up is more intervention by the translator</h2>
      <dl class="frames">
        <dt>Newmark (1988)</dt><dd>What kind of item is it?</dd>
        <dt>Aixelá (1996)</dt><dd>What did the translator do? (the steps)</dd>
        <dt>Venuti (2018)</dt><dd>Does the text feel foreign or familiar?</dd>
        <dt>Toury (2012)</dt><dd>Describe, do not rank.</dd>
      </dl>
      <p class="fine">The three grey steps do not occur in either translation.</p>`,
    notes: `Newmark calls such items “cultural words” and sorts them into five categories: ecology; material culture, such as food, clothes, houses and towns; social culture, that is, work and leisure; organisations, customs and concepts, including religious ones; and gestures and habits. I use these to answer the first question. For the strategies I use Aixelá, who does not treat culture-specific items as a fixed list of words: an item becomes one when it causes a translation problem, because the thing it refers to does not exist in the target culture or has a different value there. In conservation the translator keeps the item or stays close to it; in substitution the translator replaces it. The staircase shows only the order, from the least intervention by the translator to the most; the height of a step is not a measurement. Venuti gives the wider frame: a domesticating translation brings the foreign text close to the values of the target culture and reads fluently, while a foreignizing translation lets the reader feel the cultural difference. Conservation usually pushes a translation toward foreignization and substitution toward domestication, but the link is not automatic, and I come back to that in the discussion. I also follow Toury’s descriptive approach: the aim is to describe what the two translators did, not to decide which translation is better.`,
  },
  {
    id: 'method',
    section: '3. Methodology and corpus',
    title: 'How the items were counted',
    view: 'rows25',
    html: `
      <h2>25 items, 50 renderings, one strategy each</h2>
      ${LEGEND}
      <p class="fine">Each item is counted once, at its first occurrence. One coder and small numbers, so the percentages show only a tendency.</p>`,
    notes: `The direction is Persian into English. The corpus has three texts. The source is the title story of Hedayat’s 1942 collection, in the seventh printing of 1963, pages 9 to 22, which I read in the proofread transcription on Persian Wikisource. Spooner’s translation is in the Yarshater anthology, pages 119 to 126, with one footnote. Bashiri’s is on the translator’s website, with two numbered notes and no page numbers, so I quote it without them. I compared the whole story with both translations sentence by sentence and recorded an item when it belonged to one of Newmark’s categories and was tied to Iranian daily life or belief. I counted each item once, at its first occurrence, which gave 25 items and 50 renderings. When a rendering combined two strategies, for example a transliteration with a footnote, I coded the one that tells the reader more. I left out idioms, which Khoshhal (2020) has already studied, and the foreign elements of the dog’s first home, his name, his breed and Scotland, which are not foreign for an English reader. Repetition could not occur, because the two languages use different scripts, and I found no case of synonymy or autonomous creation. The limits: I did the coding alone; some borders are not sharp, especially the one between linguistic translation and absolute universalization; and the number of items is small, so the percentages show only a tendency.`,
  },
  {
    id: 'categories',
    section: '4.1 Overview',
    title: 'Table 1: the items by category',
    view: 'categories',
    html: `
      <h2>Thirteen of the 25 items are material culture</h2>
      <p>Religion has only five, but four of them stand in two sentences on page&nbsp;11.</p>`,
    notes: `Table 1 of the paper. Material culture has 13 of the 25 items: the food sold and eaten in the square, and the places and objects of a small Iranian town. Religious concepts and customs have only 5 items, but four of them stand together in two sentences on page 11, the passage that gives the reason for the dog’s suffering.`,
  },
  {
    id: 'totals',
    section: '4.1 Overview',
    title: 'Table 2: kept or replaced',
    view: 'totals',
    html: `
      <h2>Spooner replaces more, Bashiri keeps more</h2>
      ${LEGEND}`,
    notes: `The totals of Table 2. Spooner uses conservation for 11 items, 44 percent, and substitution for 14, 56 percent. Bashiri uses conservation for 17 items, 68 percent, and substitution for 8, 32 percent. Spooner deletes two items and Bashiri none.`,
  },
  {
    id: 'strategies',
    section: '4.1 Overview',
    title: 'Table 2: the eight strategies',
    view: 'strategies',
    html: `
      <h2>Bashiri leans on one strategy, Spooner on two</h2>
      <p>Bashiri: 11 linguistic translations.</p>
      <p>Spooner: 7 linguistic translations and 7 absolute universalizations.</p>
      <p class="fine">S is Spooner, B is Bashiri.</p>`,
    notes: `Table 2 of the paper in full. Bashiri’s most frequent strategy is linguistic translation, with 11 items. In Spooner, linguistic translation and absolute universalization are equal, with 7 items each. S marks Spooner’s blocks and B Bashiri’s.`,
  },
  {
    id: 'crosstab',
    section: '4.1 Overview',
    title: 'Same strategy or a different one',
    view: 'crosstab',
    html: `
      <h2>The same strategy for 10 items, a different one for 15</h2>
      <p>On the dark squares the two agree.</p>
      <p>The tall stack off them is 5 items that Spooner makes general and Bashiri translates closely.</p>`,
    notes: `Every item has one place in this chart. Left to right is Spooner’s strategy; back to front is Bashiri’s. On the dark diagonal the two translators use the same strategy: 10 items. Everywhere else they use different ones: 15 items. The tallest stack off the diagonal is the most common difference: five items for which Spooner uses absolute universalization and Bashiri linguistic translation. They are the rice pudding, the pumpkin seeds, the apprentice, the shop platform and the beating with clubs.`,
  },
  {
    id: 'board',
    section: '4.1 Overview',
    title: 'All 25 items on one scale',
    view: 'board',
    html: `
      <h2>All 25 items on one scale</h2>
      <p>One row for each item. Blue columns keep it, orange columns replace it.</p>
      <p class="fine">Point at a block to read its two renderings. The next slides look at a few rows close up.</p>`,
    notes: `This is the appendix of the paper, Table A1, as a chart. Each row is one item, with its Persian text on the left. The eight columns are the eight strategies, from the least intervention by the translator on the left to the most on the right. Each row has one block for Spooner and one for Bashiri. The further apart the two blocks are, the more differently they treat the item. The next slides look at some of these rows close up.`,
  },
  {
    id: 'food',
    section: '4.2 Material culture and ecology',
    title: 'Rice pudding and pumpkin seeds',
    view: 'food',
    html: `
      <h2>Plain rice does not explain the mother’s milk</h2>
      ${compare({
        source: 'شیربرنج و تخمه کدو',
        page: 9,
        spooner: { text: '“nuts and rice”', page: 119, code: 'AU' },
        bashiri: { text: '“rice custard and pumpkin seeds”', code: 'LT' },
      })}
      ${compare({
        source: 'این مایع سفید',
        page: 13,
        gloss: 'the rice pudding, which reminds Pat of his mother’s milk',
        spooner: { text: '“This white mess”', page: 121 },
        bashiri: { text: '“This white liquid”' },
      })}`,
    notes: `The two translators agree on the shops. The attari, a shop that sells herbs, spices and traditional remedies, becomes “grocer’s” in Spooner and “a drugstore” in Bashiri, and the traditional teahouse becomes a café in both. These are the clearest cases of naturalization. The food is treated differently. Spooner reduces the two items to “nuts and rice”, while Bashiri keeps both. The difference matters on page 13, where the smell of the rice pudding reminds Pat of his mother, because this white liquid was so like his mother’s milk. Bashiri’s reader can follow the link from “rice custard” to “This white liquid”. Spooner’s reader meets “the smell of rice” and then “This white mess, so like his mother’s milk”, and plain rice does not explain the comparison.`,
  },
  {
    id: 'place',
    section: '4.2 Material culture and ecology',
    title: 'The water channel and the open country',
    view: 'place',
    html: `
      <h2>Spooner makes the place sound foreign</h2>
      ${compare({
        source: 'جوی',
        page: 10,
        spooner: { text: '“the <i>jub</i>”, with a footnote', page: 119, code: 'EG' },
        bashiri: { text: '“the juy”', code: 'OA' },
      })}
      ${compare({
        source: 'راه آب',
        page: 11,
        spooner: { text: '“the bed of an empty <i>jub</i>”', page: 120, code: 'LU' },
        bashiri: { text: '“a sluice”', code: 'AU' },
      })}
      ${compare({
        source: 'صحرا',
        page: 21,
        spooner: { text: '“the desert”', page: 126, code: 'LT' },
        bashiri: { text: '“some fields”', code: 'AU' },
      })}`,
    notes: `The water channel shows the opposite pattern from the food. Spooner writes “jub” in italics, in its colloquial form, explains it in the translation’s only footnote, “Water channel.”, and then uses the word nine times. It even stands for the opening that lets water pass under a garden wall, which becomes “the bed of an empty jub”. One foreign word thus becomes a motif of Spooner’s translation. Bashiri transliterates the word as “juy” without a note and translates the opening as “a sluice”, which keeps the two things apart. The third row is the open country outside the town, on page 21. Spooner translates it as “the desert”, although a few lines later the same translation has a field beside the road. Bashiri writes “some fields”. “Desert” is the dictionary equivalent, but it makes the landscape more exotic than it is in the source.`,
  },
  {
    id: 'unclean',
    section: '4.3 Religious concepts and customs',
    title: 'Unclean, seven lives, merit',
    view: 'unclean',
    html: `
      <h2>Both keep “unclean”, and they part over the merit</h2>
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
        spooner: { text: '“to earn their place in heaven”', page: 120, code: 'N' },
        bashiri: { text: '“worthy of eternal reward”', code: 'LT' },
      })}`,
    notes: `Both translators keep the word as “unclean”. They also keep the folk belief that a dog has seven lives instead of changing it to the nine lives of the English cat, although Spooner’s number, “seventy lives”, does not match the source. The third item is the merit that a believer earns by a good act. Bashiri stays close to it with “worthy of eternal reward”, while Spooner uses a phrase that English readers know from Christian usage, “to earn their place in heaven”.`,
  },
  {
    id: 'god',
    section: '4.3 Religious concepts and customs',
    title: 'God and Allah',
    view: 'god',
    html: `
      <h2>The source says God, and one translation says Allah</h2>
      ${compare({
        source: 'محض رضای خدا',
        page: 11,
        gloss: 'Hedayat uses the ordinary Persian word for God.',
        spooner: { text: '“It was to please God that they all hurt him”', page: 120, code: 'LT' },
        bashiri: { text: '“To please Allah, they beat him.”', code: 'LU' },
      })}
      <p>“Allah” marks the people as Muslims more strongly than the source does.</p>`,
    notes: `This is the most interesting pair. Hedayat uses the ordinary Persian word for God, and Spooner translates it directly. Bashiri writes “To please Allah, they beat him.” The word “Allah” is not in the source at this point, but it is a word of the source culture that every English reader recognizes, so in Aixelá’s terms it is a limited universalization. Its effect is to mark the people of the square as Muslims more strongly than the Persian sentence does. Spooner marks the distance in another way, by adding a possessive: the dog is “a creature which their religion had pronounced unclean and cursed”, where the source only says that religion has cursed it.`,
  },
  {
    id: 'washing',
    section: '4.3 Religious concepts and customs',
    title: 'The ritual washing',
    view: 'washing',
    html: `
      <h2>The washing keeps its religious meaning in one version only</h2>
      ${compare({
        source: 'دستش را لب جوی آب کر داد',
        page: 18,
        gloss: 'He has touched the dog, so he makes his hand ritually clean.',
        spooner: { text: '“washed his hands carefully in the <i>jub</i>”', page: 124, code: 'AU' },
        bashiri: { text: '“walked to the juy and, ritually, washed his hands three times”', code: 'IG' },
      })}`,
    notes: `The last religious item comes on page 18. A man feeds Pat and takes off his collar. Pat is then kicked away, and the shop owner makes his hand ritually clean again in the water of the channel, because he has touched an unclean animal. Spooner writes that he “washed his hands carefully in the jub”. The act is there, but its religious meaning is gone, and a reader may think the man is only washing off dirt. Bashiri writes that he “walked to the juy and, ritually, washed his hands three times”. The word “ritually” and the number are not in the source; they work as a gloss inside the sentence and tell the reader that the dog is being treated as a source of impurity.`,
  },
  {
    id: 'speech',
    section: '4.4 Social culture and gestures',
    title: 'A curse, a call and a morsel',
    view: 'speech',
    html: `
      <h2>A curse, a call and a morsel</h2>
      ${compare({
        source: 'بدمسب صاحاب!',
        page: 11,
        spooner: { text: '“The man who had thrown the stone swore”', page: 120, code: 'D' },
        bashiri: { text: '“Lousy mutt!”', code: 'N' },
      })}
      ${compare({
        source: 'بیاه... بیاه!',
        page: 17,
        spooner: { text: '“Here . . . here!”', page: 124, code: 'N' },
        bashiri: { text: '“bia... bia!”, with a note', code: 'EG' },
      })}
      ${compare({
        source: 'یک لقمۀ مهر و محبت',
        page: 14,
        spooner: { text: '“a piece of meat, a token of her affection for him”', page: 122, code: 'IG' },
        bashiri: { text: '“one or two choice pieces of meat”', code: 'AU' },
      })}`,
    notes: `When the boy hits Pat with a stone he shouts a colloquial curse that insults an animal through its owner, literally “you whose owner has a bad religion”. Neither translator keeps it. Spooner deletes the words and reports the act; Bashiri uses an English insult aimed at the dog and not at the owner. In my reading, both versions lose a detail that fits the story well: even the curse is about religion, and it reaches Pat’s absent master. The call gets opposite treatments. The next sentence of the story says how strange the man’s voice sounded to Pat, so Bashiri’s reader meets a foreign word at the moment the dog hears a strange voice, and Spooner’s reader does not. The one gesture is the morsel the master’s wife makes for the dog with her own hand as a sign of love. Here Spooner is the one who explains, and Bashiri keeps only the food.`,
  },
  {
    id: 'kept',
    section: '5. Discussion',
    title: 'Conservation is not foreignization',
    view: 'kept',
    html: `
      <h2>Keeping an item does not make it foreign</h2>
      <p>Most kept items are plain, close English: “pumpkin seeds”, “an unclean dog”.</p>
      <ul class="legend">
        <li><i class="dot dot-pale"></i>Linguistic translation</li>
        <li><i class="dot dot-kept"></i>Other ways of keeping</li>
        <li><i class="dot dot-mark"></i>A Persian word in the English text</li>
      </ul>`,
    notes: `In numbers, Bashiri conserves more and Spooner substitutes more. That would answer the third question if conservation always meant foreignization, but the examples show three reasons why it does not. First, most of Bashiri’s conservation is linguistic translation, as in “pumpkin seeds”, “the apprentice” and “an unclean dog”: 11 of 17 kept items, and 7 of 11 in Spooner. These renderings are accurate but do not sound foreign, and an English reader passes over them without noticing another culture. Very few renderings bring a Persian word into the English text: Spooner has one, “jub”, and Bashiri has two, “juy” and “bia”. In the chart each word is marked once, where it first appears. Both also write the name Varamin and the word “kebab” or “kabob”, which English already has.`,
  },
  {
    id: 'marks',
    section: '5. Discussion',
    title: 'Where the foreign marks fall',
    view: 'marks',
    html: `
      <h2>Spooner marks the place, Bashiri marks the people</h2>
      <ul class="legend">
        <li><i class="dot dot-mark"></i>Sounds foreign to an English reader</li>
        <li><i class="dot dot-idle"></i>Reads as ordinary English</li>
      </ul>
      <p>So the cruelty in Bashiri is more likely to read as Islamic.</p>
      <p class="fine">The blocks are examples from the paper, not a count.</p>`,
    notes: `Second, the two translators foreignize in different places. Spooner’s one Persian word names a thing, the water channel, and repetition makes it part of the scenery. Spooner’s reader also gets “the desert” and, on page 122, a “high mud wall” that the source does not mention. At the same time, the food, the call, the curse and the ritual washing all become ordinary English. Spooner’s square is an exotic place with ordinary people in it. Bashiri does the reverse: the place is plainer (“some fields”, “a sluice”, “the village”), and the foreign marks are on the people, who say “bia”, act “To please Allah”, and wash “ritually”. Third, this difference changes the image of Iranian society. In the source the narrator openly names the cause of the square’s cruelty: popular religious belief. Spooner puts it in the vocabulary of religion in general, so the people could be believers of almost any religion, although the added “their” keeps them at a distance. Bashiri makes the belief explicit and specific, so readers of that version are more likely to see the cruelty as Islamic. This is close to what a Persian reader understands, but “Allah” goes further than the source. In Venuti’s terms, Spooner’s fluent text hides part of the difference and Bashiri’s text shows it. Showing it has its own risk: the foreign culture can look stranger, and more defined by religion, than the original makes it. The texts alone cannot show why each translator made these choices.`,
  },
  {
    id: 'conclusion',
    section: '6. Conclusion',
    title: 'Conclusion',
    view: 'conclusion',
    html: `
      <h2>Where the foreign marks fall matters as much as how many there are</h2>
      <p>The bars count the choices. The grid shows where the reader notices them.</p>
      <p>The two versions give different pictures of the society that destroys the dog.</p>`,
    notes: `I compared 25 culture-specific items of the story in the two translations. Most belong to material culture, and a small group of religious items carries the central idea of the story. Spooner’s translation substitutes more than it conserves, 56 percent against 44, mainly through general words and items of the target culture. Bashiri’s conserves more than it substitutes, 68 percent against 32, mainly through close translation and glosses. Overall, Spooner’s is the more domesticating translation, except for the word “jub”, and Bashiri’s the more foreignizing, except for the shops and one curse. The comparison also showed that counting strategies is not enough, because where the foreign marks fall matters as much as how many there are. Spooner puts them on the place and Bashiri on the people and their religion, so the two versions give different pictures of the society that destroys the dog. A larger study could add other stories that both translators have translated, such as “Three Drops of Blood”, to see whether these patterns belong to the translators or only to this story.`,
  },
  {
    id: 'thanks',
    section: 'Thank you',
    title: 'Thank you for your time',
    view: 'thanks',
    layout: 'title',
    html: `
      <h2 class="thanks">Thank you for your time</h2>`,
    notes: `Thank you for your time. The dog is Pat, built from the same 50 blocks as every chart in this talk. For questions, the full list of 25 items is one key away: press A.`,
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
