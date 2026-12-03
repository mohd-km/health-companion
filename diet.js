// Food and meal data come from the structured nutrition reference.
// The locally bundled WebPs are generated food photographs illustrating each item.
const foodRows = [
  ["egg-white","Egg white (1 large, 33 g)","17","4","Pure lean protein; zero saturated fat",null,null,"0 g"],
  ["boiled-egg","Whole boiled egg (1 large, 50 g)","72","6","B12, Vit D, choline (~1.6 g sat. fat)","B12 · D · choline",null,"~1.6 g"],
  ["omelette","Omelette with 1 tsp oil (2 large eggs, 105 g)","185","13","Keep oil to 1 tsp; low GI","B12 · D (yolks)","Low"],
  ["skimmed-milk","Skimmed milk / Amul Slim (250 mL)","85","8","Calcium + B12; almost zero sat. fat (LDL-friendly)","Calcium · B12",null,"Almost 0 g"],
  ["toned-milk","Toned / regular milk (250 mL)","150","8","More saturated fat (~4.5 g) than skimmed","Calcium · B12",null,"~4.5 g"],
  ["protein-shake","Protein shake (1 scoop 30 g in water)","120","24","High protein, negligible sat. fat/sugar",null,null,"Negligible"],
  ["tofu","Tofu, firm (100 g)","80","8","Plant protein; low sat. fat (LDL-friendly)",null,null,"~1 g"],
  ["dal","Cooked moong / masoor / toor dal (100 g)","90","6","Low GI (28) + soluble fiber (LDL & glucose friendly)","Iron · folate · potassium","28 (moong / masoor)"],
  ["rajma-chana","Cooked rajma / chana (100 g)","135","8","High fiber, low GI, zero sat. fat","Folate","24–28","0 g"],
  ["chicken-breast","Chicken breast, cooked (100 g)","165","31","Very lean; ~1 g sat. fat (LDL-friendly)","B12",null,"~1 g"],
  ["chicken-curry","Chicken curry cut / thigh, cooked (100 g)","210","25","Moderate fat; watch heavy oil/ghee in restaurant curries","B12"],
  ["oily-fish","Sardines or mackerel, cooked (100 g)","205","22","Omega-3, B12, Vit D; heart & LDL protective","B12 · D · omega-3 · iodine",null],
  ["seer-fish","Seer fish (neymeen, surmai), cooked (100 g)","135","26","Approximate. Confirm the species for mercury guidance."],
  ["mutton","Mutton / red meat, cooked (100 g)","250","26","Higher saturated fat (~5–7 g); keep occasional for LDL","Iron",null,"~5–7 g"],
  ["paneer","Paneer (100 g)","265","18","High saturated fat (~13 g); limit portion if lowering LDL",null,null,"~13 g"],
  ["greens","Cucumber, tomato, cabbage, or palak (100 g)","20","2","High volume, fiber, potassium; negligible sugar","Potassium · folate (palak)",null],
  ["sabzi","Bhindi, carrots, or green beans (100 g)","35","2","Soluble fiber; slows glucose absorption"],
  ["potato","Boiled potato (100 g)","87","2","High GI (70); keep portion small & eat after protein",null,"70 · High"],
  ["tropical-fruit","Guava, papaya, or orange (100 g)","50","1","Low GI, high fiber & Vitamin C","Vitamin C","29 guava · 38 papaya"],
  ["apple","Apple (1 medium, 150 g)","80","0","Pectin (soluble fiber); eat whole, not juiced"],
  ["banana","Banana (1 medium, 120 g)","105","1","Potassium + pre-workout energy; low GI (52)","Potassium","52 · Low"],
  ["wheat-bread","Whole-wheat bread (1 slice, 30 g)","75","3","Check label for added sugar/maida"],
  ["chapati","Whole-wheat chapati (1 medium, 40 g)","120","4","Low GI (52), fiber; avoid heavy ghee brushing",null,"52 · Low"],
  ["oats","Plain rolled oats (40 g dry)","150","5","Beta-glucan soluble fiber (actively lowers LDL)",null,"52 · Low"],
  ["instant-oats","Flavoured instant oats (1 pack, 40 g)","155","4","Higher GI (instant ~79) + added salt or sugar; plain oats are better",null,"~79 · High",null,"Check label"],
  ["ragi","Ragi porridge (25 g ragi flour, in water)","85","2","~85 mg calcium; cook in skimmed milk for protein","Calcium (~85 mg)"],
  ["brown-rice","Cooked brown rice (100 g)","115","3","Medium GI (58), more fiber than white rice",null,"58 · Medium"],
  ["matta-rice","Cooked matta / Kerala red rice (100 g)","115","3","Parboiled with the bran; more fiber than white rice; still keep to a half portion"],
  ["white-rice","Cooked white rice (100 g)","130","3","High GI (72); keep to half portion with dal & sabzi",null,"72 · High (Sona Masuri)"],
  ["pasta","Cooked pasta (80 g dry, ~200 g cooked)","295","10","Low GI (49) when al dente; the sauce and oil add the rest",null,"49 · Low (al dente)"],
  ["idli","Idli (2 medium, 120 g)","150","4","Steamed, zero oil; pair with sambar + eggs"],
  ["sambar","Sambar (1 bowl, 150 g)","100","5","Dal + vegetables with little oil; the best partner for idli and dosa"],
  ["dosa","Plain dosa (1 medium, 100 g)","170","4","Lightly oiled; watch restaurant ghee/butter"],
  ["poha","Poha or upma (1 bowl, 150 g)","220","5","Moderate GI; low protein unless paired with eggs/peanuts",null,"Moderate"],
  ["masala-dosa","Masala dosa with sambar & chutney (250 g)","380","9","Potato filling + oil/ghee; moderate-high glycemic load"],
  ["home-meal","Home meal (2 chapatis + 150 g dal + 150 g bhurji + 100 g sabzi)","550","38","Balanced benchmark: high protein, high fiber, low GI",null,"Low"],
  ["biryani","Chicken biryani (1 restaurant plate, 400 g)","700","28","High refined rice + heavy oil/ghee (high GI & sat. fat)",null,"High (guide description)","High"],
  ["chia-flax","Chia or flaxseeds (1 tbsp, 12 g)","60","2","Soluble fiber + ALA omega-3 (lowers LDL & glucose spikes)","ALA omega-3"],
  ["ground-flax","Ground flaxseed (1 tbsp, 7 g)","35","1","~1.6 g ALA omega-3 (a day's target); grind it, whole seeds pass undigested","ALA omega-3 (~1.6 g)"],
  ["cooking-oil","Cooking oil (5 g, weighed)","45","0","For butter and packaged spreads use the label."],
  ["cooking-oil-15","Cooking oil (15 g, weighed)","135","0","For butter and packaged spreads use the label."],
  ["coconut-oil","Coconut oil (1 tsp, 5 g)","45","0","~4 g saturated fat, the highest of common oils; use for flavour",null,null,"~4 g"],
  ["grated-coconut","Grated fresh coconut (2 tbsp, 15 g)","55","1","~4.5 g saturated fat; keep to 2–3 tbsp per dish",null,null,"~4.5 g"],
  ["coconut-milk","Thick coconut milk (1/4 cup, 60 mL)","115","1","~11 g saturated fat; cook in thin coconut milk, finish with a little thick",null,null,"~11 g"],
  ["mayonnaise","Mayonnaise (1 tbsp, 14 g)","95","0","Calorie dense; a 3-tbsp dressing adds ~285 kcal"],
  ["peanut-butter","Natural peanut butter (1 tbsp, 16 g)","95","4","Unsaturated fats; avoid brands with added sugar/palm oil"],
  ["peanuts-almonds","Peanuts or almonds (30 g handful)","175","6","Heart-healthy unsaturated fat + fiber; keep to 1 handful"],
  ["walnuts","Walnuts (30 g, about 14 halves)","195","5","~2.7 g ALA omega-3, the most of any common nut","ALA omega-3 (~2.7 g)"],
  ["black-tea","Black tea or black coffee, unsweetened (200 mL)","5","0","Unsweetened; keep 1 hr away from meals"],
  ["sweet-chai","Milk tea or coffee with sugar (150 mL)","85","2","Added sugar (~10 g); fast glucose spike"],
  ["soft-drink","Sugary soft drink or packaged juice (330 mL)","140","0","About 35 g sugar in this example. Check the label. Water or unsweetened drinks are easy swaps.",null,"63–68 (guide: Medium–High)"],
  ["dark-chocolate","Dark chocolate (20 g)","115","2","Choose 70%+ cocoa; still calorie & sat. fat dense",null,null,"High"],
  ["samosa","Samosa (1 medium, 80 g)","210","4","Refined maida + reused frying oil (high GI + trans/sat. fat)",null,"High","Saturated and trans fat"],
  ["cream-biscuits","Cream biscuits (4 pieces, 50 g)","240","3","Maida + added sugar + palm oil (spikes glucose & LDL)",null,null,"Palm oil"],
  ["chips","Potato chips or namkeen (50 g small pack)","270","3","High sodium, refined starch, frying oil",null,null,null,"High"],
  ["gulab-jamun","Gulab jamun (2 pieces, 100 g)","350","4","Deep-fried maida/khoya in sugar syrup (worst combo)"],
  ["fries","French fries (medium, 115 g)","360","4","High GI (75) + frying oil + high sodium",null,"75 · High",null,"High"],
  ["pizza","Cheese pizza (2 large slices, 220 g)","580","22","Refined maida + high sat. fat (~12–15 g) + high sodium",null,null,"~12–15 g","High"],
  ["burger-combo","Double burger + fries + soda combo","1,050","32","Excess calories, sat./trans fat, sodium, and liquid sugar",null,null,"High; also trans fat","High"],
  ["ghee","Butter or ghee (1 tbsp)",null,null,"Use oil for tadka, dosa and roti to cut saturated fat.",null,null,"7 g"],
  ["roasted-chana","Roasted chana (1 handful)",null,null,"A planned snack and a swap for chips, namkeen or cream biscuits."],
  ["white-bread","White bread / maida snacks",null,null,"Refined carbohydrates. Choose whole-wheat bread for the meal examples.",null,"75 · High"],
  ["fried-fish","Deep-fried or batter-fried fish",null,null,"Pan-fried, curried or steamed fish uses less oil."],
];

const dailyStaples = [
  "Protein, B12, iron & Vitamin D: 2 whole eggs + post-gym protein shake + 1 serving chicken, sardines/mackerel, or thick dal.",
  "Soluble fiber (cholesterol & blood sugar): 1 bowl plain oats (or whole-wheat chapati) + 1 tbsp soaked chia or flaxseeds.",
  "Micronutrients & Vitamin C: 2 bowls seasonal sabzi/greens (palak, bhindi, cabbage, carrot) + 1 whole fruit (guava, papaya, orange, or banana) + fresh nimbu on dal/greens.",
  "Calcium & healthy fats: 1 glass skimmed milk + 1 handful peanuts or almonds.",
  "Oily fish: sardines or mackerel at least twice a week (100–150 g cooked per serving) for omega-3, B12 and vitamin D.",
  "Cooking oil: about 25–30 g (5–6 tsp) of visible oil a day in total (ICMR-NIN); sunflower or groundnut oil by default, coconut only as a flavour.",
  "Fluids: drink to thirst and aim for pale-yellow urine; water, unsweetened tea or coffee, dal and fruit all count. Cut back on drinks in the 2 hours before bed; caffeine increases urine output.",
];

const timingRules = [
  "Order & movement: Eat vegetables and protein first, carbs last; take a 10-minute walk after your largest meal.",
  "Tea/coffee gap: Keep tea and coffee at least 1 hour away from meals so iron absorption is not blocked.",
  "Meal timing option: For a 12-hour eating window, use 3 structured meals between 8:00 AM and 8:00 PM (or 9:00 AM to 9:00 PM) with zero snacks after dinner (~3 hours before sleep). Use a planned snack when needed.",
  "Hunger control: Anchor every meal with ~35 g protein + soluble fiber + 150 g low-calorie volume (cucumber, cabbage, palak, guava); drink water or unsweetened black tea/coffee between meals.",
];

const nutritionPriorities = [
  ["Cholesterol (LDL & non-HDL)","Soluble fiber (1 bowl plain oats + 1 tbsp soaked chia or flaxseeds daily); fish (sardines/mackerel), chicken breast, dal, nuts","Saturated & trans fats: ghee-heavy sweets, butter glazes, deep-fried snacks, fatty red meat, palm-oil packaged foods"],
  ["Blood sugar (HbA1c & glycemic load)","Eat vegetables & protein first, carbs last; default to low-GI staples (dal, oats, chapati, matta rice); 10-min walk after largest meal","Added sugars & refined carbs: sugary drinks, fruit juices, sweet chai, maida, large white rice or potato servings, between-meal grazing"],
  ["Vitamin B12","2 whole eggs + chicken or sardines/mackerel + skimmed milk daily","Skipping animal protein days without a B12-fortified food"],
  ["Vitamin D","Egg yolks, sardines/mackerel; pair with a little oil or nuts (fat-soluble)","Taking high-dose supplements without medical advice"],
];

const nutrients = [
  ["Protein","Eggs, chicken, fish, dal, chana, rajma, skimmed milk, shake","~1.4 g/kg/day (~110 g/day at 80 kg); spread across meals."],
  ["Fiber","Oats, dal, chia/flax, whole-wheat chapati, sabzi, whole fruit","~35 g/day; soluble fiber lowers LDL and blunts glucose spikes."],
  ["Iron + Vitamin C","Dal, eggs, meat, palak + nimbu, guava, amla","19 mg iron + 80 mg Vit C; pair together, keep tea/coffee 1 hr away."],
  ["Folate","Dal, chana, rajma, palak and other greens, eggs","300 µg/day (ICMR-NIN); long boiling destroys it, so cook greens briefly with a lid."],
  ["Vitamin B12","Eggs, sardines/mackerel, chicken, skimmed milk","2.2 µg/day; animal foods and B12-fortified foods are sources."],
  ["Vitamin D","Sardines/mackerel, egg yolks","15 µg (600 IU)/day; fat-soluble, eat with oil, nuts, or egg yolk."],
  ["Omega-3 fats","Sardines/mackerel (EPA/DHA); ground flax, chia, walnuts (ALA)","Oily fish twice a week for direct EPA/DHA; 1.6 g ALA/day (1 tbsp ground flax covers it). Grind flax: whole seeds pass undigested."],
  ["Calcium & Potassium","Skimmed milk, sardines with bones, ragi, banana, palak, dal","1,000 mg calcium + 3,500 mg potassium/day."],
  ["Iodine & Salt","Iodized salt, fish, eggs, milk","Use iodized salt; keep total salt under 5 g/day."],
  ["Fluids","Water, unsweetened tea/coffee, dal, fruit","Drink to thirst; aim for pale-yellow urine; fewer drinks in the 2 h before bed; caffeine increases urine output."],
];

const giValues = [
  ["Rajma / chana (boiled)","24–28","Low"],
  ["Dal / lentils (moong, masoor)","28","Low"],
  ["Guava","29","Low"],
  ["Papaya","38","Low"],
  ["Pasta (spaghetti, boiled al dente)","49","Low"],
  ["Rolled oats","52","Low"],
  ["Whole-wheat chapati","52","Low"],
  ["Banana (ripe)","52","Low"],
  ["Brown rice","58","Medium"],
  ["Soft drink / packaged juice","63–68","Medium–High (fast liquid spike)"],
  ["Boiled potato","70","High"],
  ["White rice (Sona Masuri)","72","High"],
  ["White bread / maida snacks","75","High"],
  ["French fries / deep-fried potato","75","High"],
  ["Instant oat porridge","79","High"],
];

const swaps = [
  ["soft-drink","Water, unsweetened tea/coffee, whole fruit","Soft drinks, fruit juice, sweet chai","Keeps fiber and avoids fast blood-sugar and calorie spikes."],
  ["chips","Roasted chana or 1 handful peanuts/almonds","Chips, namkeen, cream biscuits","Cuts excess sodium, refined flour, and empty calories."],
  ["samosa","Grilled/bhurji protein + fruit","Deep-fried snacks, ghee-heavy sweets","Cuts saturated fat (lowers LDL) and calorie density."],
  ["white-rice","Half rice + extra dal and sabzi","Large white rice servings","Lowers glycemic load and increases protein and fiber."],
  ["coconut-oil","Sunflower or groundnut oil; 2–3 tbsp grated coconut or thin coconut milk for flavour","Coconut oil as the daily oil, thick coconut-milk gravies","Coconut fat is mostly saturated, which raises LDL."],
  ["fried-fish","Pan-fried (1–1.5 tbsp oil), curried or steamed fish","Deep-fried or batter-fried fish","Same omega-3 with far less oil and fewer calories."],
  ["instant-oats","Plain rolled or steel-cut oats","Flavoured instant oats packs","Lower GI (about 52 vs 79) and no added sugar or salt."],
  ["ghee","Oil for tadka, dosa and roti","Ghee or butter","Cuts saturated fat (LDL)."],
  ["paneer","Tofu","Paneer on most days","About 1 g vs 13 g saturated fat per 100 g."],
  ["mayonnaise","Lemon-mustard vinaigrette, 1 tbsp per serving","3 tbsp mayonnaise dressing","Saves about 200 kcal per serving."],
];

const mealPlans = [
  ["simple home prep",[["Morning / Post-Gym","Protein shake in water + 2 whole boiled eggs + 1 bowl plain oats in skimmed milk with 1 tbsp soaked chia/flax + 1 banana or guava"],["Lunch","2 whole-wheat chapatis + 150 g cooked dal (with nimbu) + 150 g chicken/fish curry + 100 g dry sabzi (bhindi/palak/cabbage)"],["Dinner","2-egg bhurji (or 100 g chicken/tofu) + 2 chapatis + 100 g sabzi/cucumber-tomato salad + 1 guava or papaya"]]],
  ["Kerala and South Indian meals",[["Morning / Post-Gym","Protein shake in water + 2 whole boiled eggs + 3 steamed idlis (or 2 plain dosas) with sambar"],["Lunch","Half portion matta (red) rice (100–150 g) + Kerala sardine/mackerel or chicken curry + thoran or avial (no curd/moru)"],["Dinner","2 steamed appams or puttu + kadala (black chana) curry or nadan chicken stew + 100 g thoran/greens"]]],
  ["busy or delivery day",[["Morning / Post-Gym","Protein shake in water + 2-egg omelette (1 tsp oil) + 2 slices whole-wheat bread + 1 whole fruit"],["Lunch","Grilled chicken salad/grain bowl (light dressing) OR 2 tawa phulkas + yellow dal + 150 g dry tandoori chicken (no butter) + sabzi"],["Dinner","2 tawa phulkas + moong dal or rajma + 100 g dry sabzi + cucumber/tomato + 1 orange or apple"]]],
];

const mealPlanningRange = "Use these as mix-and-match meal examples. The daily planning range is about 2,100–2,400 kcal and 105–115 g protein, with an emphasis on fiber and less saturated fat. Actual daily totals depend on your choices and portions. Swap proteins or sabzis freely.";

const optionalSnack = "If you need an afternoon bite (keep it structured): 1 handful roasted chana, 30 g peanuts or almonds, or 1 whole fruit (guava/papaya/apple) with unsweetened black coffee or tea.";

const guideUrl = 'https://www.nin.res.in/dietaryguidelines/index.html';
const pdfUrl = 'https://glycemicindex.com/faqs/';

const eatGroups = [
  ['Protein and the post-gym shake', 'The shake is 1 scoop (30 g) in water after morning training.', [
    'protein-shake', 'boiled-egg', 'egg-white', 'omelette', 'chicken-breast', 'chicken-curry', 'tofu', 'seer-fish',
  ]],
  ['Pulses and legumes', 'Dal and beans add fibre, protein and folate. Add nimbu to iron-rich dal.', [
    'dal', 'rajma-chana', 'sambar', 'roasted-chana',
  ]],
  ['Vegetables and greens', 'Aim for 2 bowls of seasonal sabzi or greens. Briefly cook greens with a lid.', ['greens', 'sabzi']],
  ['Whole fruit', 'Choose 1 whole fruit. Guava and papaya are lower-GI options.', ['tropical-fruit', 'apple', 'banana']],
  ['Nuts, seeds and oils', 'Soak chia for at least 15 minutes. Grind flax and refrigerate it for up to 1–2 weeks.', [
    'chia-flax', 'ground-flax', 'peanuts-almonds', 'walnuts', 'peanut-butter', 'cooking-oil', 'cooking-oil-15',
  ]],
  ['Smarter carbs and prepared meals', 'Use whole grains and smaller rice portions. Pair idli or dosa with sambar and eggs.', [
    'oats', 'chapati', 'wheat-bread', 'ragi', 'brown-rice', 'matta-rice', 'pasta', 'idli', 'dosa', 'poha', 'home-meal',
  ]],
  ['B12, vitamin D and LDL-friendly staples', 'Choose oily fish twice a week. Oats, pulses and ground flax add soluble fibre.', [
    'oily-fish', 'skimmed-milk',
  ]],
  ['Unsweetened drinks', 'Drink to thirst. Keep tea and coffee at least 1 hour away from meals.', ['black-tea']],
];

const avoidIds = [
  'soft-drink', 'sweet-chai', 'samosa', 'cream-biscuits', 'chips', 'gulab-jamun', 'fries', 'pizza', 'burger-combo',
  'white-bread', 'fried-fish',
];
const reduceIds = [
  'potato', 'white-rice', 'instant-oats', 'biryani', 'masala-dosa', 'mutton', 'paneer', 'toned-milk', 'ghee',
  'coconut-oil', 'grated-coconut', 'coconut-milk', 'mayonnaise', 'dark-chocolate',
];
const foodById = new Map(foodRows.map(row => [row[0], row]));

const mealEstimates = [
  [
    { choices: [[
      'Example with 40 g dry oats, 250 mL skimmed milk, 12 g chia or flax and 1 medium banana',
      [['protein-shake', 1], ['boiled-egg', 2], ['oats', 1], ['skimmed-milk', 1], ['chia-flax', 1], ['banana', 1]],
    ]], additional: 'Uses one guide serving for each ingredient. A bowl made with different amounts or fruit will differ.' },
    { choices: [['Chapatis, dal and vegetables before curry', [['chapati', 2], ['dal', 1.5], ['sabzi', 1]]]], additional: 'Uses the 35 kcal sabzi entry. Chicken or fish curry and cooking oil change the total.' },
    { choices: [['Chapatis and vegetables before protein and fruit', [['chapati', 2], ['sabzi', 1]]]], additional: 'Uses the 35 kcal sabzi entry. Add bhurji, chicken or tofu, and weigh the fruit to finish the estimate.' },
  ],
  [
    { choices: [
      ['With 3 idlis and 1 bowl sambar', [['protein-shake', 1], ['boiled-egg', 2], ['idli', 1.5], ['sambar', 1]]],
      ['With 2 dosas and 1 bowl sambar', [['protein-shake', 1], ['boiled-egg', 2], ['dosa', 2], ['sambar', 1]]],
    ], additional: 'Each estimate uses the guide’s 150 g sambar serving.' },
    { choices: [
      ['100 g matta rice before curry and vegetables', [['matta-rice', 1]]],
      ['150 g matta rice before curry and vegetables', [['matta-rice', 1.5]]],
    ], additional: 'Curry, thoran and avial portions and recipes vary.' },
    { additional: 'The guide gives 100 g of thoran or greens, with appam or puttu and kadala curry or chicken stew. Matching nutrition entries for the prepared dishes are unspecified.' },
  ],
  [
    { choices: [['Shake, omelette and bread before fruit', [['protein-shake', 1], ['omelette', 1], ['wheat-bread', 2]]]], additional: 'Add the chosen whole fruit using its edible weight.' },
    { additional: 'The guide gives 150 g dry tandoori chicken for the phulka option. The sauce, oil, dal and sabzi portions or a matching entry for the delivery bowl are unspecified.' },
    { choices: [['Using 2 guide-sized chapatis and 100 g dry sabzi', [['chapati', 2], ['sabzi', 1]]]], additional: 'Uses chapati as the phulka reference. Dal or rajma, salad and fruit change the total.' },
  ],
];

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function list(items, extraClass = '') {
  return `<ul class="diet-list${extraClass}">${items.map(line => {
    const colon = line.indexOf(': ');
    return colon < 0
      ? `<li>${escapeHtml(line)}</li>`
      : `<li><strong>${escapeHtml(line.slice(0, colon))}.</strong> ${escapeHtml(line.slice(colon + 2))}</li>`;
  }).join('')}</ul>`;
}

function section(title, content, modifier = '') {
  return `<details class="section${modifier}">
    <summary>${title}</summary>
    <div class="diet-section-body">${content}</div>
  </details>`;
}

function photo(id) {
  const name = id === 'cooking-oil-15' ? 'cooking-oil' : id;
  const url = new URL(`./assets/diet/${name}.webp`, import.meta.url);
  return `<img class="diet-photo" src="${escapeHtml(url)}" width="64" height="64" loading="lazy" decoding="async" alt="">`;
}

function pill(label, value) {
  const content = value ?? 'Unspecified';
  return `<span class="diet-pill${value == null ? ' diet-pill-missing' : ''}"><span>${label}</span> ${escapeHtml(content)}</span>`;
}

function foodCard(id, tone) {
  const [, name, kcal, protein, why, nutrients, gi, satFat, sodium] = foodById.get(id);
  const energyProtein = pill('Calories', kcal == null ? null : `${kcal} kcal`)
    + pill('Protein', protein == null ? null : `${protein} g`);
  const details = tone === 'green'
    ? pill('Key nutrients', nutrients)
    : pill('Sat. fat / LDL', satFat) + pill('Sodium', sodium);
  return `<li class="diet-food diet-${tone}">
    ${photo(id)}
    <div class="diet-food-copy">
      <h4>${escapeHtml(name)}</h4>
      <div class="diet-pills">${energyProtein}${pill('GI', gi)}${details}</div>
      <p>${escapeHtml(why)}</p>
    </div>
  </li>`;
}

function dailyFloor() {
  return `<h3>Daily food floor</h3>${list(dailyStaples, ' diet-checklist')}`;
}

function guidelines() {
  const priorities = nutritionPriorities.map(([name, emphasize, limit]) => `<li>
    <strong>${escapeHtml(name)}</strong><span>Choose more often · ${escapeHtml(emphasize)}</span>
    <span>Limit · ${escapeHtml(limit)}</span>
  </li>`).join('');
  const absorption = nutrients.map(([name, sources, rule]) => `<li>
    <strong>${escapeHtml(name)}</strong><span>${escapeHtml(sources)}</span>
    <span>${escapeHtml(rule)}</span>
  </li>`).join('');
  const referenceGI = giValues.map(([name, value, band]) => `<li>
    <span>${escapeHtml(name)}</span><strong>${escapeHtml(value)}</strong><span>${escapeHtml(band)}</span>
  </li>`).join('');
  return `<div class="target-tiles" aria-label="Daily nutrition targets">
      <div class="target-tile tone-green"><strong>~110 g</strong><span>Protein / day</span></div>
      <div class="target-tile tone-teal"><strong>~35 g</strong><span>Fibre / day</span></div>
      <div class="target-tile tone-amber"><strong>2,100–2,300</strong><span>kcal / day</span></div>
    </div>
    <div class="plate-visual" aria-label="Balanced plate diagram">
      <svg viewBox="0 0 120 120" width="108" height="108" role="img" aria-label="Half vegetables, quarter lean protein, quarter smart carbs">
        <circle cx="60" cy="60" r="54" fill="#fff" stroke="#d5dfd9" stroke-width="2"/>
        <path d="M60 10 A50 50 0 0 0 60 110 Z" fill="#185a44" opacity="0.88"/>
        <path d="M60 10 A50 50 0 0 1 110 60 L60 60 Z" fill="#0c6b82" opacity="0.88"/>
        <path d="M110 60 A50 50 0 0 1 60 110 L60 60 Z" fill="#d97706" opacity="0.85"/>
        <line x1="60" y1="10" x2="60" y2="110" stroke="#fff" stroke-width="2.5"/>
        <line x1="60" y1="60" x2="110" y2="60" stroke="#fff" stroke-width="2.5"/>
        <text x="36" y="64" text-anchor="middle" fill="#fff" font-size="13" font-weight="800">1/2</text>
        <text x="83" y="42" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">1/4</text>
        <text x="83" y="86" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">1/4</text>
      </svg>
      <div class="plate-legend">
        <h3>Anchor every meal</h3>
        <div class="pl-row"><i class="pl-veg"></i><span><b>Half:</b> Palak, bhindi, cabbage, cucumber, tomato</span></div>
        <div class="pl-row"><i class="pl-pro"></i><span><b>Quarter:</b> ~35 g protein (eggs, chicken, fish, dal)</span></div>
        <div class="pl-row"><i class="pl-carb"></i><span><b>Quarter:</b> Oats, chapati, matta/brown rice</span></div>
      </div>
    </div>
    <div class="diet-intro">
      <h3>Nutrition priorities</h3>
      <p>For an ~80 kg active adult (scale proportionally to your weight), the guide estimates about 2,400 kcal/day for maintenance, 2,100 for gradual fat loss, or 2,200–2,300 for recomposition, with ~110 g protein/day.</p>
    </div>
    <ul class="diet-reference">${priorities}</ul>
    <h3>Glycaemic index (GI)</h3>
    <p>GI compares how much a standard amount of carbohydrate raises blood glucose. Glycaemic load also accounts for the carbohydrate in the portion you eat. Variety and cooking can change GI.</p>
    <ul class="diet-gi-bands" aria-label="GI bands">
      <li class="diet-green">Low · 55 or less</li><li class="diet-amber">Medium · 56–69</li><li class="diet-red">High · 70 or more</li>
    </ul>
    <ul class="diet-gi-table" aria-label="Representative GI values in the guide">${referenceGI}</ul>
    <p class="diet-note"><a href="https://glycemicindex.com/faqs/">University of Sydney GI bands</a></p>
    <h3>Nutrient absorption</h3>
    <ul class="diet-reference">${absorption}</ul>
    ${dailyFloor()}
    <h3>Meal rules</h3>
    ${list(timingRules)}
    <h3>Food colour key</h3>
    <ul class="diet-gi-bands" aria-label="Food colour key">
      <li class="diet-green">Green · Choose more often</li>
      <li class="diet-amber">Amber · Reduce or swap</li>
      <li class="diet-red">Red · Keep occasional</li>
    </ul>`;
}

function foodsToEat() {
  return `${dailyFloor()}
    <p class="diet-note">Calories and protein are guide estimates for the stated servings. “Unspecified” means the guide gives no matching value.</p>
    ${eatGroups.map(([title, note, ids]) => `<div class="diet-group">
      <h3>${title}</h3>
      <p>${note}</p>
      <ul class="diet-foods">${ids.map(id => foodCard(id, 'green')).join('')}</ul>
    </div>`).join('')}`;
}

function foodsToAvoid() {
  return `<h3>Keep occasional</h3>
    <ul class="diet-foods">${avoidIds.map(id => foodCard(id, 'red')).join('')}</ul>
    <div class="diet-swap-block diet-amber">
      <h3>Reduce / Smart Swaps</h3>
      <ul class="diet-swaps">${swaps.map(([id, more, less, why]) => `<li>
        ${photo(id)}
        <div>
          <p>Choose less often · ${escapeHtml(less)}</p>
          <p><strong>Swap to ${escapeHtml(more)}</strong></p>
          <p>${escapeHtml(why)}</p>
        </div>
      </li>`).join('')}</ul>
    </div>
    <h3>Reduce portions or frequency</h3>
    <ul class="diet-foods">${reduceIds.map(id => foodCard(id, 'amber')).join('')}</ul>
    <h3>Packet label check</h3>
    <ul class="diet-list">
      <li>Compare similar foods per 100 g and similar drinks per 100 mL. Check the serving size and servings per pack.</li>
      <li>Read calories, protein, total carbohydrate, added sugar, saturated fat and sodium. Added sugar is part of total sugar, which is part of total carbohydrate.</li>
      <li>Multiply the per-100 g or per-100 mL value by what you ate or drank, then divide by 100. For values per serving, multiply by servings eaten.</li>
      <li>For example, 240 kcal and 12 g protein per 100 g gives 108 kcal and about 5 g protein for a 45 g portion, or 216 kcal and about 11 g protein for the full 90 g pack.</li>
    </ul>
    <p class="diet-note"><a href="https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling%20Display_Version%20VIII_09_09_2025.pdf#page=10">FSSAI nutrition labelling reference</a></p>`;
}

function rhythmChart() {
  return `<figure class="diet-rhythm">
    <h3>Insulin / glucose rhythm</h3>
    <svg viewBox="0 0 640 160" role="img" aria-label="Illustrative glucose and insulin rises after breakfast, lunch and dinner">
      <path class="diet-chart-grid" d="M10 40H630M10 80H630M10 120H630M105 15V145M315 15V145M525 15V145"/>
      <path class="diet-chart-glucose" d="M10 115H105C131 115 131 43 161 43S194 115 245 115H315C341 115 341 27 371 27S404 115 455 115H525C551 115 551 55 581 55S608 115 630 115"/>
      <path class="diet-chart-insulin" d="M10 134H105C133 134 147 67 179 67S217 134 260 134H315C343 134 357 55 389 55S427 134 470 134H525C553 134 567 79 599 79S620 121 630 132"/>
    </svg>
    <div class="diet-chart-meals"><span>Post-gym breakfast</span><span>Lunch</span><span>Dinner</span></div>
    <div class="diet-chart-legend"><span>Blood glucose</span><span>Insulin response</span></div>
    <figcaption>Illustrative curves. Glucose typically rises after eating carbohydrates. Insulin helps move glucose into cells.
      <a href="https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes">NIDDK</a>
    </figcaption>
  </figure>`;
}

function estimate(components) {
  let kcal = 0;
  let protein = 0;
  for (const [id, servings] of components) {
    const [, , energy, grams] = foodById.get(id);
    kcal += Number(energy) * servings;
    protein += Number(grams) * servings;
  }
  return `~${Math.round(kcal)} kcal · ~${Math.round(protein)} g protein`;
}

function mealExamples() {
  const plans = mealPlans.map(([name, meals], planIndex) => `<div class="diet-plan">
    <h4>${escapeHtml(name[0].toUpperCase() + name.slice(1))}</h4>
    <ul>${meals.map(([time, description], mealIndex) => {
      const {choices = [], additional} = mealEstimates[planIndex][mealIndex];
      return `<li>
        <h5>${escapeHtml(time)}</h5>
        <p>${escapeHtml(description)}</p>
        ${choices.map(([label, components]) => `<p class="diet-meal-estimate">
          <strong>${escapeHtml(estimate(components))}</strong> · ${escapeHtml(label)}
        </p>`).join('')}
        <p class="diet-note">${escapeHtml(additional)}</p>
      </li>`;
    }).join('')}</ul>
  </div>`).join('');
  return `${rhythmChart()}
    <h3>Simple daily meal plans</h3>
    <p>${escapeHtml(mealPlanningRange)} These meals skip curd, yogurt and artificial sweeteners.</p>
    <p class="diet-note">Meal estimates use the guide’s serving table. When a meal has unmeasured ingredients, the amount shown covers the listed components only.</p>
    ${plans}
    <p>${escapeHtml(optionalSnack)}</p>
    <h3>When to eat and move</h3>
    ${list(timingRules)}
    <p>Squeeze nimbu on dal or greens for iron absorption and eat vitamin D foods with a little oil, nuts or egg yolk.</p>
    <p class="diet-note">Sources <a href="${guideUrl}">ICMR-NIN Dietary Guidelines</a> · <a href="${pdfUrl}">University of Sydney GI Database</a></p>`;
}

function mealRecipe({ title, time, steps, video }) {
  const demo = video ? `<figure class="diet-demo">
    <figcaption>${escapeHtml(video.title)}</figcaption>
    <div class="diet-player" data-video="${escapeHtml(video.id)}" data-title="${escapeHtml(video.title)}"></div>
  </figure>` : '';
  return `<details class="section diet-recipe">
    <summary>${escapeHtml(title)}</summary>
    <div class="diet-recipe-body">
      ${time ? `<p class="diet-note">${escapeHtml(time)}</p>` : ''}
      <ol class="diet-list">${steps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
      ${demo}
    </div>
  </details>`;
}

function mealsGuide({ mealGroups, mealReference, mealSources }) {
  return `<p>Use the amounts in each recipe and check the cooking cues as you go. Times and induction watts are starting points.</p>
    <div class="diet-disclosures">
      ${mealGroups.map(({ title, photo: image, note, recipes }) => section(
        `<span class="diet-meal-heading">${photo(image)}${escapeHtml(title)}</span>`,
        `${note ? `<p>${escapeHtml(note)}</p>` : ''}
          <div class="diet-recipes">${recipes.map(mealRecipe).join('')}</div>`,
        ' diet-meal-group'
      )).join('')}
    </div>
    <h3 class="diet-meal-reference">Preparation reference</h3>
    <div class="diet-recipes">
      ${mealReference.map(({ title, points }) => `<details class="section diet-recipe">
        <summary>${escapeHtml(title)}</summary>
        <div class="diet-recipe-body">${list(points)}</div>
      </details>`).join('')}
    </div>
    <p class="diet-note">Sources <a href="${mealSources.notion}">ICMR-NIN Dietary Guidelines</a> · <a href="${mealSources.pdf}">FSSAI Food Safety &amp; Nutrition</a></p>`;
}

function buildEmbedUrl(videoId) {
  const url = new URL(`https://www.youtube.com/embed/${videoId}`);
  url.searchParams.set('playsinline', '1');
  url.searchParams.set('rel', '0');
  url.searchParams.set('modestbranding', '1');
  url.searchParams.set('controls', '1');
  return url.href;
}

function bindMealVideos(root) {
  const guide = root.querySelector('.diet-meals-guide');
  const walls = [...guide.querySelectorAll('.diet-player[data-video]')];
  let active = !root.hidden;

  guide.addEventListener('toggle', event => {
    if (!active || !(event.target instanceof HTMLDetailsElement)) return;

    for (const wall of walls) {
      const recipe = wall.closest('.diet-recipe');
      const frame = wall.firstElementChild;
      if (!guide.open || !recipe.closest('.diet-meal-group').open) {
        recipe.open = false;
        frame?.remove();
      } else if (!recipe.open) {
        frame?.remove();
      } else if (!frame) {
        const iframe = document.createElement('iframe');
        iframe.src = buildEmbedUrl(wall.dataset.video);
        iframe.title = wall.dataset.title;
        iframe.loading = 'lazy';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        wall.append(iframe);
      }
    }
  }, true);

  root.addEventListener('health:activate', () => { active = true; });
  root.addEventListener('health:deactivate', () => {
    active = false;
    for (const wall of walls) {
      wall.closest('.diet-recipe').open = false;
      wall.replaceChildren();
    }
  });
}

const chevSvg = `<span class="chev" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

function cardSection(title, sub, pillText, pillClass, content, extraClass = '') {
  return `<details class="section-card${extraClass}">
    <summary>
      <span class="summary-text">
        <span class="summary-title">${title}</span>
        <span class="summary-sub">${sub}</span>
      </span>
      <span class="summary-right">
        ${pillText ? `<span class="count-pill ${pillClass}">${pillText}</span>` : ''}
        ${chevSvg}
      </span>
    </summary>
    <div class="card-body diet-section-body">${content}</div>
  </details>`;
}

const SIM_MODES = {
  balanced: {
    pill: 'Steady zone', pillTone: 'green', stroke: '#185a44', fill: 'rgba(24, 90, 68, 0.13)',
    peakLabel: 'Gentle rise', insulinLabel: 'Good rest between meals',
    points: [[18,108],[46,104],[74,78],[104,96],[134,104],[164,74],[194,92],[224,102],[254,78],[286,98],[322,108],[344,110]],
    insulin: [[18,114],[46,112],[86,86],[116,104],[142,112],[176,82],[206,100],[234,110],[266,86],[298,106],[330,114],[344,115]],
    caption: 'Vegetables and ~35 g protein before low-GI carbs across 3 spaced meals keep blood sugar steady and let insulin drop cleanly between meals.'
  },
  snacking: {
    pill: 'Insulin locked high', pillTone: 'amber', stroke: '#b45309', fill: 'rgba(180, 83, 9, 0.14)',
    peakLabel: 'Repeated bumps', insulinLabel: 'No rest all day',
    points: [[18,108],[46,100],[74,70],[104,76],[130,56],[164,62],[194,74],[224,52],[254,66],[286,78],[322,92],[344,98]],
    insulin: [[18,112],[46,106],[84,74],[114,68],[144,58],[176,56],[206,60],[236,52],[268,58],[298,68],[330,82],[344,88]],
    caption: 'Between-meal grazing (biscuits, chips, sweet tea) pushes insulin up before it settles, keeping fat burning switched off all day.'
  },
  walk: {
    pill: 'Lower spike', pillTone: 'green', stroke: '#0c6b82', fill: 'rgba(12, 107, 130, 0.13)',
    peakLabel: '~30% smaller rise', insulinLabel: 'Needs less insulin',
    points: [[18,108],[46,104],[74,84],[104,100],[134,106],[164,82],[194,98],[224,106],[254,84],[286,102],[322,110],[344,112]],
    insulin: [[18,114],[46,112],[86,94],[116,108],[142,114],[176,92],[206,106],[234,112],[266,94],[298,110],[330,115],[344,116]],
    caption: 'A 10-minute walk after your largest meal uses leg muscles to clear glucose directly from the blood — blunting the spike with less insulin.'
  },
  refined: {
    pill: 'Sharp spikes', pillTone: 'red', stroke: '#b91c1c', fill: 'rgba(185, 28, 28, 0.14)',
    peakLabel: 'High spike + crash', insulinLabel: 'Heavy surge',
    points: [[18,108],[46,102],[74,34],[104,112],[134,92],[164,24],[194,104],[224,42],[254,58],[286,86],[322,98],[344,102]],
    insulin: [[18,114],[46,108],[86,36],[116,82],[144,90],[176,28],[206,78],[236,44],[268,56],[298,78],[330,92],[344,98]],
    caption: 'Large white rice servings, maida, fries, or samosas push glucose into the red spike zone, triggering a heavy insulin surge and energy dip.'
  },
  sweet: {
    pill: 'Fastest spike', pillTone: 'red', stroke: '#b91c1c', fill: 'rgba(185, 28, 28, 0.15)',
    peakLabel: 'Instant liquid spike', insulinLabel: 'Sudden flood',
    points: [[18,108],[46,30],[74,96],[104,40],[134,98],[164,66],[194,88],[224,26],[254,92],[286,74],[322,94],[344,100]],
    insulin: [[18,114],[58,34],[86,76],[116,42],[144,80],[176,62],[206,76],[236,30],[266,74],[298,70],[330,88],[344,96]],
    caption: 'Sweet chai, soft drinks, or packaged juice carry liquid sugar with zero fibre — spiking glucose within 10 minutes.'
  },
  late: {
    pill: 'High all night', pillTone: 'amber', stroke: '#b45309', fill: 'rgba(180, 83, 9, 0.15)',
    peakLabel: 'Overnight elevation', insulinLabel: 'Sluggish at night',
    points: [[18,108],[46,104],[74,80],[104,94],[134,100],[164,74],[194,92],[224,96],[254,94],[286,38],[322,46],[344,60]],
    insulin: [[18,114],[46,110],[86,88],[116,102],[142,108],[176,82],[206,98],[234,104],[266,98],[298,46],[330,50],[344,62]],
    caption: 'Eating late at 10 pm when melatonin slows insulin keeps glucose and insulin elevated through sleep.'
  }
};

function smoothPath(pts) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const mx = ((x0 + x1) / 2).toFixed(1);
    d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

export function mountDiet(root) {
  root.innerHTML = `<div class="diet-tab">
    ${cardSection('Guidelines', 'Calories, protein, GI &amp; targets', 'Guide', '', guidelines(), ' guide-card')}

    <div class="eat-now-card" id="eat-now-card" aria-live="polite">
      <div class="eat-now-top">
        <span class="eat-now-badge" id="eat-now-badge">Checking time…</span>
        <span class="eat-now-clock" id="eat-now-clock"></span>
      </div>
      <h2 id="eat-now-title"></h2>
      <p id="eat-now-body"></p>
    </div>

    <div class="sim-card" id="glucose-sim" aria-label="Blood sugar and insulin simulator">
      <div class="sim-head">
        <div>
          <h3>Blood sugar &amp; insulin simulator</h3>
          <p>Tap any habit to see how glucose and insulin react</p>
        </div>
        <span class="sim-peak-pill" id="sim-peak">Steady</span>
      </div>
      <div class="sim-modes" role="tablist" aria-label="Meal pattern simulation">
        <button type="button" class="sim-btn" data-sim="balanced" aria-selected="true">Balanced plate</button>
        <button type="button" class="sim-btn" data-sim="snacking" aria-selected="false">Frequent snacks</button>
        <button type="button" class="sim-btn" data-sim="walk" aria-selected="false">Walk after meal</button>
        <button type="button" class="sim-btn" data-sim="refined" aria-selected="false">White rice / fried</button>
        <button type="button" class="sim-btn" data-sim="sweet" aria-selected="false">Sweet tea / juice</button>
        <button type="button" class="sim-btn" data-sim="late" aria-selected="false">Late dinner 10 pm</button>
      </div>
      <div class="sim-legend" aria-hidden="true">
        <span><i class="leg-g"></i>Blood sugar</span>
        <span><i class="leg-i"></i>Insulin level</span>
      </div>
      <div class="sim-svg-wrap" id="sim-svg"></div>
      <div class="sim-metrics" id="sim-metrics"></div>
      <p class="sim-caption" id="sim-caption"></p>
    </div>

    <div class="area-list">
      ${cardSection('What to eat', 'Daily food floor, lean protein &amp; fibre', 'Eat often', 'pill-good', foodsToEat())}
      ${cardSection('What to avoid &amp; swap', 'Refined carbs, LDL traps &amp; smart swaps', 'Limit', 'pill-limit', foodsToAvoid())}
      ${cardSection('When to eat &amp; meal plans', 'Daily templates, estimates &amp; sources', 'Timing', 'pill-info', mealExamples())}
      ${cardSection('Meals &amp; Preparation reference', 'Recipes, cooking cues, videos &amp; sources', 'Recipes', 'pill-warm-soft', '', ' diet-meals-guide')}
    </div>
  </div>`;

  let activeSim = 'balanced';
  function renderSim(mode = activeSim) {
    activeSim = mode;
    const cfg = SIM_MODES[mode] || SIM_MODES.balanced;
    root.querySelectorAll('[data-sim]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.sim === mode)));
    const peak = root.querySelector('#sim-peak');
    peak.textContent = cfg.pill;
    peak.className = `sim-peak-pill tone-${cfg.pillTone}`;
    root.querySelector('#sim-caption').textContent = cfg.caption;
    root.querySelector('#sim-metrics').innerHTML = `
      <div class="sim-metric"><span>Blood sugar</span><strong>${cfg.peakLabel}</strong></div>
      <div class="sim-metric"><span>Insulin</span><strong>${cfg.insulinLabel}</strong></div>`;

    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    const hh = Number(parts.find(p => p.type === 'hour')?.value || 12);
    const mm = Number(parts.find(p => p.type === 'minute')?.value || 0);
    const curHr = Math.max(6, Math.min(24, (hh < 6 ? 24 : hh) + mm / 60));
    const nowX = (18 + ((curHr - 6) / 18) * (344 - 18)).toFixed(1);
    const lineD = smoothPath(cfg.points);
    const insD = smoothPath(cfg.insulin);
    const areaD = `${lineD} L 344 126 L 18 126 Z`;

    root.querySelector('#sim-svg').innerHTML = `<svg viewBox="0 0 360 152" width="360" height="152" role="img" aria-label="24-hour glucose and insulin curve">
      <rect x="18" y="14" width="326" height="44" rx="6" fill="#fef2f2"/>
      <rect x="18" y="64" width="326" height="62" rx="6" fill="#edf7f2"/>
      <text x="24" y="28" font-size="9.5" font-weight="700" fill="#b91c1c">High spike zone</text>
      <text x="24" y="118" font-size="9.5" font-weight="700" fill="#185a44">Steady healthy zone</text>
      <path d="${areaD}" fill="${cfg.fill}"/>
      <path d="${insD}" fill="none" stroke="#6d28d9" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round" opacity="0.88"/>
      <path d="${lineD}" fill="none" stroke="${cfg.stroke}" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="${nowX}" y1="14" x2="${nowX}" y2="128" stroke="#14211b" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.65"/>
      <circle cx="${nowX}" cy="16" r="3.5" fill="#14211b"/>
      <text x="${Math.min(318, Math.max(36, Number(nowX)))}" y="11" text-anchor="middle" font-size="9" font-weight="700" fill="#14211b">Now</text>
      <text x="18" y="143" font-size="9.5" fill="#51625a">6 am</text>
      <text x="126" y="143" text-anchor="middle" font-size="9.5" fill="#51625a">12 pm</text>
      <text x="235" y="143" text-anchor="middle" font-size="9.5" fill="#51625a">6 pm</text>
      <text x="344" y="143" text-anchor="end" font-size="9.5" fill="#51625a">12 am</text>
    </svg>`;
  }

  function renderEatNow() {
    const card = root.querySelector('#eat-now-card');
    if (!card) return;
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(now);
    const hh = Number(parts.find(p => p.type === 'hour')?.value || 0);
    const mm = Number(parts.find(p => p.type === 'minute')?.value || 0);
    const mins = hh * 60 + mm;
    const clockStr = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true
    });

    let state = 'amber', badge = 'Let insulin settle', title = 'Water or unsweetened black tea/coffee',
      body = 'Give insulin 4–5 hours to drop back to baseline between meals. Keep tea/coffee at least 1 hour away from meals for iron absorption.';
    if (mins >= 21 * 60 || mins < 6 * 60) {
      state = 'red'; badge = 'Avoid eating now'; title = 'Night fasting window';
      body = 'Zero snacks after dinner (~3 hours before sleep). Insulin slows at night; plain water only until morning.';
    } else if (mins < 8 * 60) {
      state = 'amber'; badge = 'Hydrate & prep'; title = 'Water or pre-gym banana if training';
      body = 'Hydrate first. If heading to the gym, a banana works as clean pre-workout energy; otherwise open your 12-hour eating window at 8:00 am.';
    } else if (mins <= 10 * 60) {
      state = 'green'; badge = 'Good time to eat'; title = 'Breakfast window (~35 g protein + fibre)';
      body = 'Anchor breakfast with 2 whole eggs + post-gym protein shake or oats + soaked chia/flaxseeds. Keep tea/coffee 1 hour away.';
    } else if (mins < 12 * 60 + 30) {
      state = 'amber'; badge = 'Wait for lunch'; title = 'Skip between-meal grazing';
      body = 'Let insulin settle between breakfast and lunch. Stick to plain water or unsweetened black tea/coffee.';
    } else if (mins <= 14 * 60 + 30) {
      state = 'green'; badge = 'Best time for main meal'; title = 'Lunch window (veg & protein first)';
      body = 'Start with sabzi/salad and lean protein (chicken breast, sardines/mackerel, or thick dal with nimbu), then chapati or half-portion matta/brown rice. Walk 10 min after.';
    } else if (mins < 16 * 60 + 30) {
      state = 'amber'; badge = 'Digest & rest'; title = 'Avoid afternoon fried/sweet snacks';
      body = 'Let lunch clear cleanly. Plain water or black coffee/tea without sugar.';
    } else if (mins <= 17 * 60 + 30) {
      state = 'green'; badge = 'Optional planned snack'; title = 'Only if hungry: protein or whole fruit';
      body = 'Roasted chana, 30 g peanuts/almonds, guava, or skimmed milk — skip cream biscuits, namkeen, and sweet chai.';
    } else if (mins < 19 * 60) {
      state = 'amber'; badge = 'Hold for dinner'; title = 'Wait for structured dinner';
      body = 'Avoid grazing before dinner so insulin stays clean.';
    } else {
      state = 'green'; badge = 'Good time for dinner'; title = 'Dinner window (finish 3 h before sleep)';
      body = 'High-volume sabzi + ~35 g protein (fish, chicken, eggs, dal/tofu) + controlled low-GI carbs. Take a 10-minute walk after.';
    }
    card.className = `eat-now-card state-${state}`;
    root.querySelector('#eat-now-badge').textContent = badge;
    root.querySelector('#eat-now-clock').textContent = `${clockStr} IST`;
    root.querySelector('#eat-now-title').textContent = title;
    root.querySelector('#eat-now-body').textContent = body;
    renderSim(activeSim);
  }

  root.querySelectorAll('[data-sim]').forEach(btn => {
    btn.addEventListener('click', () => renderSim(btn.dataset.sim));
  });

  renderEatNow();
  root.addEventListener('health:activate', renderEatNow);

  const guide = root.querySelector('.diet-meals-guide');
  const body = guide.querySelector('.diet-section-body');
  let loadPending = false;
  let attempt = 0;
  async function loadMeals() {
    if (loadPending) return;
    loadPending = true;
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    message.textContent = 'Loading Meals & Preparation reference…';
    body.replaceChildren(message);
    try {
      const currentAttempt = attempt++;
      const data = await (currentAttempt
        ? import(`./diet-meals.js?v=1&retry=${currentAttempt}`)
        : import(`./diet-meals.js?v=1`));
      body.innerHTML = mealsGuide(data);
      bindMealVideos(root);
      guide.removeEventListener('toggle', openMeals);
    } catch {
      message.textContent = 'Could not load Meals Guide. ';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'refresh-btn';
      retry.textContent = 'Retry';
      retry.addEventListener('click', loadMeals, { once: true });
      message.append(retry);
    } finally {
      loadPending = false;
    }
  }

  function openMeals() {
    if (guide.open) loadMeals();
  }

  guide.addEventListener('toggle', openMeals);
}
