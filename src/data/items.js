// The 25 culture-specific items of the paper (Table A1), each counted once at its first occurrence.
// Page numbers: source = Hedayat (1963); Spooner = Hedayat (1979). Bashiri's web text has no page numbers.
export const ITEMS = [
  {"no":1,"fa":"میدان ورامین","page":9,"cat":"MP","spooner":{"text":"“A square and a few small shops.” (the name is left out here)","page":119,"code":"D"},"bashiri":{"text":"“the Varamin square”, with a note on Varamin","code":"EG"}},
  {"no":2,"fa":"عطاری","page":9,"cat":"MP","spooner":{"text":"“grocer’s”","page":119,"code":"N"},"bashiri":{"text":"“a drugstore”","code":"N"}},
  {"no":3,"fa":"قهوه‌خانه","page":9,"cat":"MP","spooner":{"text":"“a couple of cafés”","page":119,"code":"N"},"bashiri":{"text":"“two cafes”","code":"N"}},
  {"no":4,"fa":"درخت چنار","page":9,"cat":"E","spooner":{"text":"“an old plane tree”","page":119,"code":"LT"},"bashiri":{"text":"“an ancient plane tree”","code":"LT"}},
  {"no":5,"fa":"شیربرنج","page":9,"cat":"MF","spooner":{"text":"“rice”","page":119,"code":"AU"},"bashiri":{"text":"“rice custard”","code":"LT"}},
  {"no":6,"fa":"تخمه کدو","page":9,"cat":"MF","spooner":{"text":"“nuts”","page":119,"code":"AU"},"bashiri":{"text":"“pumpkin seeds”","code":"LT"}},
  {"no":7,"fa":"جوی","page":10,"cat":"MP","spooner":{"text":"“the <i>jub</i>”, with the footnote “Water channel.”","page":119,"code":"EG"},"bashiri":{"text":"“the juy”","code":"OA"}},
  {"no":8,"fa":"برج معروف ورامین","page":10,"cat":"MP","spooner":{"text":"“the famous tower of Varamin”","page":119,"code":"OA"},"bashiri":{"text":"“the famous Varamin Tower”","code":"OA"}},
  {"no":9,"fa":"پادو","page":10,"cat":"S","spooner":{"text":"“the errand boy”","page":120,"code":"LT"},"bashiri":{"text":"“the errand boy”","code":"LT"}},
  {"no":10,"fa":"شاگرد","page":10,"cat":"S","spooner":{"text":"“the assistant”","page":120,"code":"AU"},"bashiri":{"text":"“the apprentice”","code":"LT"}},
  {"no":11,"fa":"بدمسب صاحاب!","page":11,"cat":"S","spooner":{"text":"“The man who had thrown the stone swore”","page":120,"code":"D"},"bashiri":{"text":"“Lousy mutt!”","code":"N"}},
  {"no":12,"fa":"محض رضای خدا","page":11,"cat":"R","spooner":{"text":"“It was to please God”","page":120,"code":"LT"},"bashiri":{"text":"“To please Allah”","code":"LU"}},
  {"no":13,"fa":"سگ نجس","page":11,"cat":"R","spooner":{"text":"“a creature which their religion had pronounced unclean”","page":120,"code":"LT"},"bashiri":{"text":"“an unclean dog”","code":"LT"}},
  {"no":14,"fa":"هفتا جان دارد","page":11,"cat":"R","spooner":{"text":"“had seventy lives”","page":120,"code":"LT"},"bashiri":{"text":"“possessed of seven lives”","code":"LT"}},
  {"no":15,"fa":"برای ثواب","page":11,"cat":"R","spooner":{"text":"“to earn their place in heaven”","page":120,"code":"N"},"bashiri":{"text":"“worthy of eternal reward”","code":"LT"}},
  {"no":16,"fa":"راه آب","page":11,"cat":"MP","spooner":{"text":"“the bed of an empty <i>jub</i>”","page":120,"code":"LU"},"bashiri":{"text":"“a sluice”","code":"AU"}},
  {"no":17,"fa":"یک لقمۀ مهر و محبت","page":14,"cat":"G","spooner":{"text":"“a piece of meat, a token of her affection for him”","page":122,"code":"IG"},"bashiri":{"text":"“one or two choice pieces of meat”","code":"AU"}},
  {"no":18,"fa":"آبادی","page":16,"cat":"MP","spooner":{"text":"“the town”","page":123,"code":"AU"},"bashiri":{"text":"“the village”","code":"AU"}},
  {"no":19,"fa":"ماست","page":17,"cat":"MF","spooner":{"text":"“yogurt”","page":124,"code":"LT"},"bashiri":{"text":"“yogurt”","code":"LT"}},
  {"no":20,"fa":"بیاه... بیاه!","page":17,"cat":"S","spooner":{"text":"“Here . . . here!”","page":124,"code":"N"},"bashiri":{"text":"“bia... bia!”, with the note ‘Persian for “come... come!”’","code":"EG"}},
  {"no":21,"fa":"سکوی دکان","page":17,"cat":"MP","spooner":{"text":"“the step in front of the shop”","page":124,"code":"AU"},"bashiri":{"text":"“the platform of the shop”","code":"LT"}},
  {"no":22,"fa":"دستش را لب جوی آب کر داد","page":18,"cat":"R","spooner":{"text":"“washed his hands carefully in the <i>jub</i>”","page":124,"code":"AU"},"bashiri":{"text":"“walked to the juy and, ritually, washed his hands three times”","code":"IG"}},
  {"no":23,"fa":"ضرب چماق","page":18,"cat":"MP","spooner":{"text":"“beatings”","page":124,"code":"AU"},"bashiri":{"text":"“beat him with clubs”","code":"LT"}},
  {"no":24,"fa":"کباب","page":19,"cat":"MF","spooner":{"text":"“kebab”","page":125,"code":"OA"},"bashiri":{"text":"“kabob”","code":"OA"}},
  {"no":25,"fa":"صحرا","page":21,"cat":"E","spooner":{"text":"“the desert”","page":126,"code":"LT"},"bashiri":{"text":"“some fields”","code":"AU"}},
];

export const CATEGORIES = {
  E: { name: 'Ecology', short: 'Ecology' },
  MF: { name: 'Material culture: food', short: 'Food' },
  MP: { name: 'Material culture: places and objects', short: 'Places and objects' },
  S: { name: 'Social culture: work and speech', short: 'Work and speech' },
  R: { name: 'Religious concepts and customs', short: 'Religion' },
  G: { name: 'Gestures and habits', short: 'Gestures' },
};
export const CATEGORY_ORDER = ['E', 'MF', 'MP', 'S', 'R', 'G'];

// Aixelá (1996): from the least intervention by the translator to the most.
// `used: false` marks the strategies that do not occur in either translation.
export const STRATEGIES = [
  { code: 'RE', name: 'Repetition', group: 'conservation', used: false },
  { code: 'OA', name: 'Orthographic adaptation', group: 'conservation', used: true },
  { code: 'LT', name: 'Linguistic translation', group: 'conservation', used: true },
  { code: 'EG', name: 'Extratextual gloss', group: 'conservation', used: true },
  { code: 'IG', name: 'Intratextual gloss', group: 'conservation', used: true },
  { code: 'SY', name: 'Synonymy', group: 'substitution', used: false },
  { code: 'LU', name: 'Limited universalization', group: 'substitution', used: true },
  { code: 'AU', name: 'Absolute universalization', group: 'substitution', used: true },
  { code: 'N', name: 'Naturalization', group: 'substitution', used: true },
  { code: 'D', name: 'Deletion', group: 'substitution', used: true },
  { code: 'AC', name: 'Autonomous creation', group: 'substitution', used: false },
];
export const STRATEGY = Object.fromEntries(STRATEGIES.map((s) => [s.code, s]));
export const USED_STRATEGIES = STRATEGIES.filter((s) => s.used);

export function countBy(translator) {
  const counts = Object.fromEntries(USED_STRATEGIES.map((s) => [s.code, 0]));
  for (const item of ITEMS) counts[item[translator].code] += 1;
  return counts;
}

export function totals(translator) {
  const counts = countBy(translator);
  let conservation = 0;
  let substitution = 0;
  for (const s of USED_STRATEGIES) {
    if (s.group === 'conservation') conservation += counts[s.code];
    else substitution += counts[s.code];
  }
  return { counts, conservation, substitution, total: conservation + substitution };
}
