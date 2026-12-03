// words.js - DOM-free dictionary built from 7-letter seed families.
// Each seed's subwords are formable from its letters; plus common words.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const SEEDS = [
  'LETTERS','FORGING','HAMMERS','BLASTED','CHARGES','DIAMOND',
  'FORTUNE','GARDENS','HARVEST','JOURNEY','KITCHEN','LANTERN',
  'MYSTERY','PICTURE','RAINBOW','SAILING','THUNDER','VOLCANO',
  'WHISPER','BALANCE','CAPTURE','DOLPHIN','FANTASY','GLACIER',
  'HARMONY','ISLANDS','KINGDOM','LIBRARY','NATURAL','ORCHARD',
  'PENGUIN','ROCKETS','SUNRISE','UNICORN','VILLAGE','ANCIENT',
  'BRIDGES','CASTLES','ENGINES','FALCONS','ICEBERG','HOLIDAY',
  'JACKETS','MAGNETS','PLANETS','SPARROW','TORNADO','VIOLINS',
];
const FAMILIES = [
  'letters letter tester steer steel reset sleet trees ester rest test lest reel leer else seer sere let set tee tree',
  'forging going gringo gong ring grin frog iron giro rig gin fig fir fog for ion nor org',
  'hammers hammer share smear harms mars mare ream seam sham mesh hare hear mash harm arms era arm ham her mar ram sea',
  'blasted stable basted slated blade beast blast least steal stale slate table tales baled salt last able bale belt deal east seat bed lad led',
  'charges charge chaser graces search reach grace chase gears rages shear share cache cares chars crash gear hare race rage sage age arc car ear gas',
  'diamond domain daimon monad main moan maid amid dino add aid aim and dam din don mad man mid mod nod',
  'fortune outer route tenor toner forte often front four fret noun note tore true turf fern fore tune turn fur foe fun net nor nut one our out run ten toe ton',
  'gardens garden danger grades grands ranged sander anger grand range snare grade dare dear drag gear near read sage sand send aged age and are den ear end gad rag ran red sad sea',
  'harvest shaver averts vaster heart earth shave share avert raves saver trash verse hare hear heat rave rest save seat star tare tear vase vast vest ear era has hat her rat sat sea set tar tea the vat',
  'journey euro jury your roue rune joy eon one our rue run yen you nor',
  'kitchen thick niche chink etch hint tech then thin chin tick kite knit inch neck hen hit ink kit ten the tie tin net nit ken',
  'lantern antler rental learn alert alter later rent tale tear tern near lean lane late rate real rant earn ant are art ate ear eat era let net ran rat tar tea ten',
  'mystery tryst term test rest stem tyre try yes yet met set rye',
  'picture price pier cure pure ripe rice tier trip true cute epic cut cup ice per pet pie pit put rue rut tie tip',
  'rainbow brain brown robin rain born brow iron roan warn worn wain air bar bow bra ion nab nor oar orb ran raw rib rob row war win won',
  'sailing signal sling snail align snag sail sing gain lain nail sag sin ail gin lag nag nil',
  'thunder hunted turned under thud hunt turn dune herd rude run red den due end her hut net nut rut ten the tun',
  'volcano canal colon nova oval loan coal con can van coo loo col ava',
  'whisper wisher shire whips wipes wipe ship wise wire wish pier ripe rise sire her hip his pew pie rip she sip sir',
  'balance cable canal lance clean bane bean able bale cane lean lane ace ale ban can lab lea nab',
  'capture pater taper crate cater trace react cute pure cape care cart cap car cat cup cut ear eat era per pet put rue rut tap tar tea',
  'dolphin lion hold dino lino pond pin pod dip hid hip hod hop ion lid lip lop nil nod oil old',
  'fantasy antsy santa nasty satay tansy fast fans ants fats fays tans ant tan fan fat aft any nay say sat sty',
  'glacier garlic glare large regal cigar clear grace crag gear race care rice lice girl liar rail real acre cage air arc car ear era ice lag leg lie rag rig',
  'harmony rayon roman mayor manor armor aroma moan roam harm horn morn yarn many army ram arm man mar may nor oar ohm ray',
  'islands island lands land sand slid dial sail nail said sans lads alas din sin lid sad lad ail nil',
  'kingdom king kind doom gong mink monk ding dong kin kid dig dog don gin god ion mid mod nod nog',
  'library briar liar rail airy baby lib rib bar bay air lay ray',
  'natural rural ultra lunar altar aural aunt luna rant turn tuna urn run rat tar art ant tan nut rut',
  'orchard hoard chard chord char road hard arch card cord roar car arc oar rod ado',
  'penguin pine nine ping gun gin peg pen pie pin pig pun uni',
  'rockets rocket socket crest stock cork rock sock tore core coke trek rest rot cot tor ore set toe',
  'sunrise insure rinse ruins arise raise urine sure sire rise ruse user run sun sir sin sue use urn',
  'unicorn union onion corn coin icon iron urn run nor con ion cur',
  'village villa gill vile veil give gale gall vial live evil age ale all gal ill lag leg lie via',
  'ancient cant nice neat tent cent cite tine teen nine cane acne can cat eat ice inn net nit tan tea ten tie tin ant ate',
  'bridges bridge ridge bride birds grids dirge gibe sire dig bid rig rib sir bed beg big',
  'castles castle steal stale least slate tales casts class seal sale tale cast last salt seat east eats acts cat sat sea set ale ate eat let',
  'engines engine seeing genes singe siege sing sign nine seen gene gin sin sen',
  'falcons falcon clans salon cans clan coal cola con fan can son oaf sac lac sol',
  'horizon iron horn noir ion nor ooh zoo',
  'iceberg beige crib rice beer berg ice rib rig beg erg',
  'jackets jacket cakes stake skate takes tack cake sack seat task take ace act ask ate cat eat jet sat sea set tea',
  'magnets magnet agents stamen mange gnats stage steam meats teams gates names tames man men met net sat sea set tag tam tan tea',
  'planets planet plants planes pastel plant plane panel penal petal stale steal least slate tales pant lane lean lent nest sale seal tale tape teal ape ate eat lap lea let nap net pal pan pat pea pen pet sap sat sea set tap tea ten',
  'sparrow arrow spar rasp wrap soar soap swap pro sap saw war was oar par paw rap raw row sow',
  'tornado radon adorn darn road rant roan torn tar ton tor ado and ant art oar oat',
  'violins violin lions lino lion oils soil viol sin son ion nil oil',
  'holiday daily lady dial idol hold load laid hail holy idly day hay hid lad lid old oil aid ail day',
];
// Everyday words beyond the seed families, so natural guesses count.
const COMMON = [
  'the and for are but not you all any can had her was one our out day get has him his how man new now old see two way who boy did its let put say she too use',
  'cat dog sun run fun big red top box car bus bed egg fish bird tree book door hand head home time year work play rain snow wind fire star moon king song road',
  'water house light night world sound place thing story point paper music river stone earth horse plant green happy smile laugh dance dream heart bread sweet',
  'about above after again below black blue boat body bring brown build busy call calm camp card care carry catch chair chart check cheese chest chief child city claim class clean clear climb clock close cloud coach coast color come cook cool corn cost count cover crack cream cross crowd crown cry cup cure cute dark date dawn dead deal dear deep deer desk dial diamond dice die diet dig dim dip dirt dish dive dock doll door dose dot down draw dream dress drift drill drink drive drop drum dry duck dull dust duty each eagle early earn east easy eat edge edit egg eight either elbow elder elect eleven else email empty end enemy enjoy enter equal era error even event every exact exam exit extra eye face fact fail fair faith fall false fame family famous fancy farm fast fate fear feast feather feed feel fence few field fierce fight figure file fill film final find fine finger finish fire firm first fish fit fix flag flame flash flat flavor flee flesh float flock flood floor flour flow fluent fly foam focus fog fold folk follow food fool foot force forest forget fork form fort fortune forum forward found frame free freeze fresh friend frog front frost fruit fuel full fun funny fur gain game gap garden garlic garment gas gate gather gear gem general gentle ghost giant gift girl give glad glance glare glass glide globe glory glove glow glue goal goat gold golf good goose gorge govern grab grace grade grain grand grant grape graph grasp grass grave gray great green greet grief grin grind grip grit grocery ground group grove grow guard guess guest guide guilt guitar gun habit hair half hall hand handle hang happen happy harbor hard harm harvest hat hate have hazard head heal health hear heart heat heaven heavy hedge heel height hello helmet help herb here hero hide high hill hint hip hire history hit hobby hockey hold hole holy home honest honey honor hook hope horn horse host hotel hour house hover hub huge human humor hunt hurry hurt husband ice icon idea ideal idle idol ignore ill image imagine impact import impose inch income index indoor infant inform ingredient initial injury inner input insect inside insist inspire install insult intact intake integer intend intense interact interest intern invent invest invite iron island issue item ivory jacket jaguar jail jam jar jazz jeans jelly jewel job join joint joke journal journey joy judge juice jump jungle junior junk just keen keep kernel key kick kid kind kingdom kiss kit kitchen knee knife knock know label labor lace lack ladder lady lake lamp land lane language lap large laser last late laugh laundry lava law lawn lawsuit layer lazy lead leaf league lean learn leather leave lecture left leg legal legend leisure lemon lend length lens lesson letter level lever liberty library license lid life lift light like limb limit line link lion lip liquid list listen little live load loan lobster local lock lodge log lonely long look loose lord lose loss lot loud lounge love lower loyal luck luggage lumber lunar lunch lung luxury lyric machine magic magnet maid mail main major make mammal manage manner mansion many maple marble march margin marine market marriage mask mass master match mate math matter maximum maze meadow meal mean measure meat medal media melon melt member memory mental mention menu mercy merge merit merry metal meter method middle might mild milk mill mind mine minor mint minute miracle mirror miss mistake mix mobile model modern modest moment money monitor monkey month mood moon moral more morning most mother motion motor mount mouse mouth move movie much mud muscle museum music must mutual myself mystery myth nail name napkin narrow nasty nation native nature near neat neck need negative neglect neighbor neither nerve nest net neutral never new next nice night noble noise noon nor normal north nose note nothing notice notion novel now nuclear number nurse nut oak obey object obscure observe obtain obvious occur ocean odd offer office often oil old olive olympic omit once one onion online only open opera opinion oppose optic option orange orbit orchard order organ origin other otter ought ounce our out outcome outer output outside oval oven over owl own owner oxygen oyster pace pack paddle page pain paint pair palace palm panda panel panic pants paper parade parent park parrot part party pass past patch path patient patrol pattern pause pave paw pay peace peach peak peanut pearl peasant pedal peer pen penalty pencil people pepper perfect perform perfume perhaps period permit person pest pet phase phone photo phrase piano pick picture piece pig pigeon pill pilot pin pink pioneer pipe pirate pitch pity pizza place plain plan plane planet plant plastic plate play plaza pleasant please pledge plenty plot plug plum plunge plural plus pocket poem poet point polar police policy polish polite poll pond pony pool poor popular pore port pose position possess post potato pouch pound pour powder power praise pray precise predict prefer prepare present press pretend pretty prevent price pride priest prime prince print prior prison private prize problem process produce profit program project promise prompt proof proper protect proud prove public pudding puff pull pulse pump pupil purchase pure purpose purse push put puzzle pyramid quail quality quarter queen query quest quick quiet quilt quit quota quote rabbit raccoon race rack radar radio rail rain raise rally ram ranch random range rapid rare rate rather ratio raven raw reach react read ready real realm reason rebel recall receive recent recipe record recycle reduce refer reform refuse region regret regular rehearse reign relax release relief rely remain remark remedy remind remote remove render rent repair repeat replace reply report rescue resemble reserve reset resist resort resource respect respond rest result retain retire return reunion reveal review reward rhythm rib ribbon rice rich ride ridge rifle right rigid rim ring rinse riot ripple risk rival river road roar roast robe robot robust rocket rod role roll roof rookie room root rope rose rotate rough round route royal rub rude rug rule run rural rush rust ruthless saddle safe saga sail salad sale salon salt salute same sample sand satisfy sauce save scale scan scare scene scheme school science scissors score scout scrap screen script scrub sea search season seat second secret section secure seed seek seem segment select self sell send senior sense sentence series serious serve session set settle seven several severe sew shade shadow shaft shake shallow share sharp shave shear shed sheep sheet shelf shell sheriff shield shift shine ship shirt shock shoe shoot shop shore short shout show shower shut shy sick side sigh sight sign silent silk silly silver similar simple since sing single sink sir sister site six size ski skill skin skirt sky slam sleep slice slide slight slim slip slope slow small smart smell smile smoke smooth snake snap snow soak soap soccer social sock soda sofa soft soil solar soldier solid solution solve some son song soon sore sorry sort soul sound soup source south space spare spark speak special speed spell spend sphere spice spill spin spirit split sponsor spoon sport spot spring square squash stable stadium staff stage stair stake stamp stand star stare start state station statue stay steady steak steal steam steel steep steer stem step stick still sting stock stomach stone stool stop store storm story stove straight strange strap straw stream street stress stretch strict strike string strip stroke strong structure struggle student studio study stuff style subject submit suburb succeed such sudden suffer sugar suit summer summit sun super supply supreme sure surface surge surprise surround survey suspect sustain swallow swamp swap swarm swear sweat sweep sweet swell swept swift swim swing switch sword symbol symptom syrup system table tackle tag tail take tale talent talk tall tame tank tap tape target task taste tattoo tax tea teach team tear tease teen tell temple tempo ten tenant tend tennis tenor tent term test text thank theater theme theory therapy there thick thief thin thing think third thirst thirty this thorn thorough those though thought thousand threat three throat through throw thumb thunder thus ticket tide tie tiger tight tile till timber time tin tiny tip tire tissue title toast today toddler toe together toilet token told tomato tomb ton tone tongue tonight tool tooth top topic torch tornado total touch tough tour toward towel tower town toy trace track trade trail train trait transfer trap trash travel tray tread treasure treat tree trend trial tribe trick trigger trim trio trip troop tropic trouble truck true truly trunk trust truth try tube tuition tumble tune tunnel turkey turn turtle tutor twice twin twist two type ugly ultimate unable unaware uncle uncover under undo unfair unfold union unique unit united universe unknown unlock until unusual update upgrade uphold upon upper upset urban urge usage use used useful usual utility utmost vacant vacuum vague valid valley value valve van vanish vapor various vary vase vast vegetable vehicle velvet vendor venture venue verb verdict version very vessel veteran via victim victory video view village vine vintage vinyl violin virtual virus visa visible vision visit visual vital vivid vocal voice void volcano volume vote voyage wage wagon waist wait wake walk wall walnut wander want ward warm warn wash waste watch water wave wax way weak wealth weapon wear weather weave wedding weed week weigh weird welcome weld well west wet whale wheat wheel when where whip whisper whistle white whole who wide wife wild will win wind window wine wing winner winter wipe wire wisdom wise wish wit withdraw witness wolf woman wonder wood wool word work world worry worse worth would wound wrap wrist write wrong yard year yeast yellow yes yesterday yet yield yoga young youth zebra zero zone zoom',
];

// The full dictionary: every family word, every common word, every seed.
export const DICTIONARY = new Set();
for (const chunk of [...FAMILIES, ...COMMON]) {
  for (const w of chunk.toUpperCase().split(/\s+/)) {
    if (w.length >= 3 && w.length <= 7) DICTIONARY.add(w);
  }
}
for (const s of SEEDS) DICTIONARY.add(s);

// True when `word` (any case) can be built from `rack` (array of
// uppercase letters), using each tile at most once.
export function canForm(word, rack) {
  const pool = new Map();
  for (const ch of rack) pool.set(ch, (pool.get(ch) || 0) + 1);
  for (const ch of word.toUpperCase()) {
    const left = pool.get(ch) || 0;
    if (left === 0) return false;
    pool.set(ch, left - 1);
  }
  return true;
}

// Case-insensitive dictionary membership.
export function isWord(word) {
  return DICTIONARY.has(word.toUpperCase());
}

// Every dictionary word formable from this rack, longest first.
export function wordsForRack(rack) {
  const out = [];
  for (const w of DICTIONARY) {
    if (w.length <= rack.length && canForm(w, rack)) out.push(w);
  }
  out.sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  return out;
}

// A shuffled rack of a seed word's letters, never the seed in order.
export function shuffledRack(seedWord, rng) {
  const letters = seedWord.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  if (letters.join('') === seedWord) {
    const k = letters.findIndex((ch, i) => i > 0 && ch !== letters[0]);
    if (k > 0) [letters[0], letters[k]] = [letters[k], letters[0]];
  }
  return letters;
}
