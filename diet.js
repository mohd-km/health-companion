// Open-source Health Companion — Diet tab (metabolic guide, live local-time window, 6-scenario glucose & insulin simulator)

const DIET_HTML = "<details class=\"section-card guide-card\">\r\n        <summary>\r\n          <span class=\"summary-text\">\r\n            <span class=\"summary-title\">Guidelines</span>\r\n            <span class=\"summary-sub\">Calories, protein, GI &amp; 5 rules</span>\r\n          </span>\r\n          <span class=\"summary-right\">\r\n            <span class=\"count-pill\">Guide</span>\r\n            <span class=\"chev\" aria-hidden=\"true\"><svg viewBox=\"0 0 16 16\" width=\"16\" height=\"16\" fill=\"none\"><path d=\"M4 6l4 4 4-4\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></span>\r\n          </span>\r\n        </summary>\r\n        <div class=\"card-body\">\r\n            <div class=\"target-tiles\" aria-label=\"Daily nutrition targets\">\r\n              <div class=\"target-tile tone-green\"><strong>70–90 g</strong><span>Protein / day</span></div>\r\n              <div class=\"target-tile tone-teal\"><strong>2,000–2,200</strong><span>kcal / day</span></div>\r\n              <div class=\"target-tile tone-amber\"><strong>By 7:30 pm</strong><span>Early dinner</span></div>\r\n            </div>\r\n\r\n            <div class=\"plate-visual\" aria-label=\"Balanced Kerala plate diagram\">\r\n              <svg viewBox=\"0 0 120 120\" width=\"112\" height=\"112\" role=\"img\" aria-label=\"Half vegetables, quarter protein, quarter carbs\">\r\n                <circle cx=\"60\" cy=\"60\" r=\"54\" fill=\"#fff\" stroke=\"#d5dfd9\" stroke-width=\"2\"/>\r\n                <path d=\"M60 10 A50 50 0 0 0 60 110 Z\" fill=\"#185a44\" opacity=\"0.88\"/>\r\n                <path d=\"M60 10 A50 50 0 0 1 110 60 L60 60 Z\" fill=\"#0c6b82\" opacity=\"0.88\"/>\r\n                <path d=\"M110 60 A50 50 0 0 1 60 110 L60 60 Z\" fill=\"#d97706\" opacity=\"0.85\"/>\r\n                <line x1=\"60\" y1=\"10\" x2=\"60\" y2=\"110\" stroke=\"#fff\" stroke-width=\"2.5\"/>\r\n                <line x1=\"60\" y1=\"60\" x2=\"110\" y2=\"60\" stroke=\"#fff\" stroke-width=\"2.5\"/>\r\n                <text x=\"36\" y=\"64\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"13\" font-weight=\"800\">1/2</text>\r\n                <text x=\"83\" y=\"42\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"12\" font-weight=\"800\">1/4</text>\r\n                <text x=\"83\" y=\"86\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"12\" font-weight=\"800\">1/4</text>\r\n              </svg>\r\n              <div class=\"plate-legend\">\r\n                <h3>The Kerala plate</h3>\r\n                <div class=\"pl-row\"><i class=\"pl-veg\"></i><span><b>Half plate:</b> Thoran, avial, salad, sambar veggies</span></div>\r\n                <div class=\"pl-row\"><i class=\"pl-pro\"></i><span><b>Quarter:</b> Fish, eggs, chicken, kadala, dal, curd</span></div>\r\n                <div class=\"pl-row\"><i class=\"pl-carb\"></i><span><b>Quarter:</b> ½–1 cup matta rice or 1–2 chapathi</span></div>\r\n              </div>\r\n            </div>\r\n\r\n            <div class=\"gi-explainer\">\r\n              <h3>What is GI (Glycaemic Index)?</h3>\r\n              <p>GI tells you <strong>how fast a food turns into sugar in your blood</strong>. It is a score from 0 to 100.</p>\r\n              <div class=\"gi-grid\">\r\n                <div class=\"gi-low\"><strong>Low GI <small>55 or less</small></strong><span>Slow, gentle rise. Eat often.</span></div>\r\n                <div class=\"gi-med\"><strong>Medium <small>56–69</small></strong><span>Small portions only.</span></div>\r\n                <div class=\"gi-high\"><strong>High GI <small>70 or more</small></strong><span>Fast spike, like eating sugar.</span></div>\r\n              </div>\r\n              <p class=\"gi-note\"><strong>Not sweet does not mean safe.</strong> White rice, puttu, appam, parotta and salty fried snacks made from maida or rice flour are all high GI. They raise blood sugar almost as fast as sugar itself.</p>\r\n            </div>\r\n\r\n            <div class=\"balance-box\">\r\n              <h3>Control sugar, but do not cut good food</h3>\r\n              <p>The goal is two things together: <strong>steady blood sugar</strong> and <strong>full nutrition</strong>. Avoiding every food that raises sugar a little (pulses, fruit, matta rice, curd) leads to weakness, muscle loss, low iron and low vitamin B12.</p>\r\n              <p>Pulses, vegetables, whole fruit, fish, eggs and curd raise sugar slowly and are needed every day. Control the <strong>portion</strong> and the <strong>pairing</strong>, not the food: eat fruit whole after a meal, rice with fish and thoran, puttu with kadala.</p>\r\n            </div>\r\n\r\n            <ul class=\"guide-list\">\r\n              <li>\r\n                <strong>1. Eat the daily must-haves every day</strong>\r\n                <span>Protein at every meal, pulses, vegetables with one leafy green, one or two fruits, a few nuts and curd or moru. These give the protein, fibre, iron, calcium and vitamins the body needs.</span>\r\n              </li>\r\n              <li>\r\n                <strong>2. Use the Kerala plate</strong>\r\n                <span>Half the plate vegetables, a quarter protein (fish, egg, chicken, kadala, dal), and only a quarter rice, chapathi or puttu.</span>\r\n              </li>\r\n              <li>\r\n                <strong>3. Eat in the right order and pair carbs</strong>\r\n                <span>Start with vegetables and protein, then the rice or chapathi. Never eat carbs alone: puttu with kadala, appam with egg curry, rice with fish and thoran. This alone softens the sugar rise.</span>\r\n              </li>\r\n              <li>\r\n                <strong>4. Avoid refined carbs and fried food</strong>\r\n                <span>Maida, bakery items, sweets, ghee rice, biryani, fried snacks and sweet drinks. If you do eat white rice or puttu, keep it to a small portion.</span>\r\n              </li>\r\n              <li>\r\n                <strong>5. Eat at steady times and walk after meals</strong>\r\n                <span>Three meals 4–5 hours apart, dinner by 7:30 pm, and a 10–15 minute walk after lunch and dinner.</span>\r\n              </li>\r\n            </ul>\r\n\r\n            <div class=\"why-block\">\r\n              <h3>Why this matters</h3>\r\n              <div class=\"why-item\">\r\n                <strong>What refined sugar and refined carbs do</strong>\r\n                <p>Sugar, maida and white rice turn into blood sugar within minutes. The body has to push out a large burst of insulin each time. Over years the cells stop listening to insulin, so sugar stays high. High sugar slowly damages blood vessels, eyes, kidneys, nerves and the heart, and the extra is stored as fat in the liver and belly.</p>\r\n              </div>\r\n              <div class=\"why-item\">\r\n                <strong>Why eat more pulses</strong>\r\n                <p>Kadala, cherupayar, vanpayar and dal give protein and fibre together. The fibre acts like a brake, so sugar enters the blood slowly. It also carries cholesterol out of the body, lowering LDL. Pulses add iron, folate, magnesium and potassium, and they keep you full for hours.</p>\r\n              </div>\r\n              <div class=\"why-item\">\r\n                <strong>Why protein at every meal</strong>\r\n                <p>Muscle shrinks with age unless it gets protein and exercise. Muscle is also where most of the sugar from a meal goes. More muscle means better sugar control, more strength and fewer falls.</p>\r\n              </div>\r\n              <div class=\"why-item\">\r\n                <strong>Why vegetables and fruit</strong>\r\n                <p>They carry the vitamins and minerals the body cannot make: vitamin C, potassium for blood pressure, magnesium that helps insulin work, iron and calcium from greens, and antioxidants that protect blood vessels.</p>\r\n              </div>\r\n            </div>\r\n\r\n            <div class=\"nutrient-table\">\r\n              <h3>Nutrients the body needs every day</h3>\r\n              <div class=\"nt-row nt-head\"><span>Nutrient</span><span>Why it matters</span><span>Kerala sources</span></div>\r\n              <div class=\"nt-row\"><span>Protein</span><span>Muscle, strength, steady sugar</span><span>Fish, eggs, chicken, kadala, dal, curd</span></div>\r\n              <div class=\"nt-row\"><span>Fibre</span><span>Slows sugar, lowers LDL, digestion</span><span>Pulses, thoran, guava, matta rice</span></div>\r\n              <div class=\"nt-row\"><span>Iron</span><span>Energy, prevents tiredness</span><span>Cheera, muringa ila, kadala, fish</span></div>\r\n              <div class=\"nt-row\"><span>Calcium</span><span>Bones and teeth</span><span>Curd, moru, mathi with bones, ragi, greens</span></div>\r\n              <div class=\"nt-row\"><span>Vitamin B12</span><span>Nerves and memory</span><span>Eggs, fish, curd, moru, chicken</span></div>\r\n              <div class=\"nt-row\"><span>Vitamin D</span><span>Bones, muscle strength</span><span>Morning sun 15 min, mathi, ayala, egg yolk</span></div>\r\n              <div class=\"nt-row\"><span>Magnesium</span><span>Helps insulin work</span><span>Nuts, pulses, greens, ragi</span></div>\r\n              <div class=\"nt-row\"><span>Potassium</span><span>Healthy blood pressure</span><span>Vegetables, pulses, orange, papaya</span></div>\r\n              <div class=\"nt-row\"><span>Omega-3</span><span>Heart, lowers triglycerides</span><span>Mathi, ayala, walnuts, flax seeds</span></div>\r\n              <div class=\"nt-row\"><span>Vitamin C</span><span>Immunity, healing, iron absorption</span><span>Guava, amla, orange, lemon, tomato</span></div>\r\n            </div>\r\n\r\n            <div class=\"legend-row\" aria-label=\"Colour key\">\r\n              <span class=\"tag tag-green\">Green: good, eat often</span>\r\n              <span class=\"tag tag-amber\">Amber: small portions</span>\r\n              <span class=\"tag tag-red\">Red: high sugar, fat or calories</span>\r\n            </div>\r\n        </div>\r\n      </details>\r\n\r\n      <div class=\"eat-now-card\" id=\"eat-now-card\" aria-live=\"polite\">\r\n        <div class=\"eat-now-top\">\r\n          <span class=\"eat-now-badge\" id=\"eat-now-badge\">Checking time…</span>\r\n          <span class=\"eat-now-clock\" id=\"eat-now-clock\"></span>\r\n        </div>\r\n        <h2 id=\"eat-now-title\"></h2>\r\n        <p id=\"eat-now-body\"></p>\r\n        <button type=\"button\" class=\"refresh-btn refresh-inline\" data-refresh>\r\n          <svg class=\"refresh-ico\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 12a9 9 0 1 1-2.64-6.36\"/><polyline points=\"21 3 21 9 15 9\"/></svg>\r\n          <span>Refresh for latest diet recommendation</span>\r\n        </button>\r\n      </div>\r\n\r\n      <div class=\"sim-card\" id=\"glucose-sim\" aria-label=\"Blood sugar and insulin simulator\">\r\n        <div class=\"sim-head\">\r\n          <div>\r\n            <h3>Blood sugar &amp; insulin simulator</h3>\r\n            <p>Tap any habit to see how glucose and insulin react</p>\r\n          </div>\r\n          <span class=\"sim-peak-pill\" id=\"sim-peak\">Steady</span>\r\n        </div>\r\n        <div class=\"sim-modes\" role=\"tablist\" aria-label=\"Meal pattern simulation\">\r\n          <button type=\"button\" class=\"sim-btn\" data-sim=\"balanced\" aria-selected=\"true\">Balanced plate</button>\r\n          <button type=\"button\" class=\"sim-btn\" data-sim=\"snacking\" aria-selected=\"false\">Frequent snacks</button>\r\n          <button type=\"button\" class=\"sim-btn\" data-sim=\"walk\" aria-selected=\"false\">Walk after meal</button>\r\n          <button type=\"button\" class=\"sim-btn\" data-sim=\"refined\" aria-selected=\"false\">White rice / fried</button>\r\n          <button type=\"button\" class=\"sim-btn\" data-sim=\"sweet\" aria-selected=\"false\">Sweet tea / juice</button>\r\n          <button type=\"button\" class=\"sim-btn\" data-sim=\"late\" aria-selected=\"false\">Late dinner 10 pm</button>\r\n        </div>\r\n        <div class=\"sim-legend\" aria-hidden=\"true\">\r\n          <span><i class=\"leg-g\"></i>Blood sugar</span>\r\n          <span><i class=\"leg-i\"></i>Insulin level</span>\r\n        </div>\r\n        <div class=\"sim-svg-wrap\" id=\"sim-svg\"></div>\r\n        <div class=\"sim-metrics\" id=\"sim-metrics\"></div>\r\n        <p class=\"sim-caption\" id=\"sim-caption\"></p>\r\n      </div>\r\n\r\n      <div class=\"area-list\" aria-label=\"Diet sections\">\r\n        <details class=\"section-card food-card\">\r\n          <summary>\r\n            <span class=\"summary-text\">\r\n              <span class=\"summary-title\">What to eat</span>\r\n              <span class=\"summary-sub\">Daily must-haves, protein, vitamins &amp; minerals</span>\r\n            </span>\r\n            <span class=\"summary-right\">\r\n              <span class=\"count-pill pill-good\">Eat often</span>\r\n              <span class=\"chev\" aria-hidden=\"true\"><svg viewBox=\"0 0 16 16\" width=\"16\" height=\"16\" fill=\"none\"><path d=\"M4 6l4 4 4-4\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></span>\r\n            </span>\r\n          </summary>\r\n          <div class=\"card-body\">\r\n            <div class=\"must-box\">\r\n              <h3>Eat these every day</h3>\r\n              <ul>\r\n                <li><b>Protein at every meal</b><span>fish, 2 eggs, chicken, kadala, dal or paneer (~20–25 g each meal)</span></li>\r\n                <li><b>1–2 cups pulses</b><span>kadala, cherupayar, vanpayar, dal or sambar</span></li>\r\n                <li><b>2–3 cups vegetables</b><span>including one leafy green (cheera, muringa ila)</span></li>\r\n                <li><b>1–2 whole fruits</b><span>guava, orange, apple or a small slice of papaya</span></li>\r\n                <li><b>A small handful of nuts</b><span>8–10 almonds or 30 g roasted chana</span></li>\r\n                <li><b>1 cup curd or 1–2 glasses moru</b><span>for calcium and good gut bacteria</span></li>\r\n                <li><b>8–10 glasses of water</b><span>plain water, unsweetened tea or jeera water</span></li>\r\n              </ul>\r\n            </div>\r\n            <p class=\"section-intro\">Many people with diabetes start cutting foods and end up missing protein, iron, calcium and vitamins. Do not skip these. They keep muscles strong, blood sugar steady and the heart healthy.</p>\r\n            <div class=\"food-group\">\r\n              <div class=\"group-head\">\r\n                <h3>Protein foods</h3>\r\n                <span>Builds and protects muscle · aim 70–90 g a day</span>\r\n              </div>\r\n              <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-fish.webp\" alt=\"Kerala fish: mathi, ayala, neymeen, choora\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Kerala fish: mathi, ayala, neymeen, choora</h3>\r\n                  <span class=\"portion portion-good\">100 g grilled, steamed or light curry (1 medium piece) · 3–4 times a week</span>\r\n                  <p>The best protein for diabetes and the heart. Omega-3 fats lower triglycerides and protect blood vessels. Avoid deep-frying.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> protein, omega-3, vitamin D, vitamin B12, calcium (mathi with bones)</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">~20–22 g protein</span><span class=\"tag tag-green\">~180 kcal</span><span class=\"tag tag-green\">GI 0</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-eggs-chicken.webp\" alt=\"Eggs and skinless chicken\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Eggs and skinless chicken</h3>\r\n                  <span class=\"portion portion-good\">2 boiled eggs or a light omelette (daily is fine) · 100 g grilled or curry chicken, 2–3 times a week</span>\r\n                  <p>Zero-sugar protein that keeps blood sugar flat after meals and repairs muscles after exercise. Keep to 1 yolk a day if LDL is high.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> protein, vitamin B12, vitamin D, choline, zinc</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">Eggs ~12 g protein, ~140 kcal</span><span class=\"tag tag-green\">Chicken ~27 g protein, ~165 kcal</span><span class=\"tag tag-green\">GI 0</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-dairy.webp\" alt=\"Curd, moru and paneer\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Curd, moru and paneer</h3>\r\n                  <span class=\"portion portion-good\">1 cup plain curd (~150 g) or 1–2 glasses moru · 50 g paneer a few times a week</span>\r\n                  <p>Unsweetened curd and moru add protein and calcium for bones, and good bacteria for digestion. Avoid sweet lassi.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> calcium, protein, probiotics, vitamin B12</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">Curd ~6–8 g protein, ~100 kcal</span><span class=\"tag tag-green\">Moru ~40 kcal</span><span class=\"tag tag-green\">GI ~35</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-soya.webp\" alt=\"Soya chunks, tofu and mushrooms\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Soya chunks, tofu and mushrooms</h3>\r\n                  <span class=\"portion portion-good\">30 g dry soya chunks (1 small cup cooked) or 1 cup mushroom thoran · 1–2 times a week</span>\r\n                  <p>A cheap, easy vegetarian protein to rotate with pulses. Soya chunks are very high in protein; mushrooms add vitamin D and B vitamins with almost no sugar.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> protein, iron, calcium (soya), vitamin D and B vitamins (mushrooms)</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">Soya ~15 g protein, ~100 kcal</span><span class=\"tag tag-green\">Mushroom ~30 kcal</span><span class=\"tag tag-green\">GI below 20</span></div>\r\n                </div>\r\n              </li>\r\n              </ul>\r\n            </div>\r\n            <div class=\"food-group\">\r\n              <div class=\"group-head\">\r\n                <h3>Pulses and legumes</h3>\r\n                <span>Protein + fibre that lowers sugar and LDL · eat daily</span>\r\n              </div>\r\n              <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-pulses.webp\" alt=\"Kadala, cherupayar, vanpayar, dal and sambar\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Kadala, cherupayar, vanpayar, dal and sambar</h3>\r\n                  <span class=\"portion portion-good\">1 cup cooked (~180 g) once or twice a day · sprouted cherupayar is also good</span>\r\n                  <p>Pulses give protein and soluble fibre together. The fibre slows how fast sugar enters the blood and binds cholesterol in the gut so LDL comes down.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> protein, fibre, iron, folate, magnesium, potassium</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">~12–15 g protein</span><span class=\"tag tag-green\">~210–250 kcal</span><span class=\"tag tag-green\">GI 28–40</span><span class=\"tag tag-green\">~10 g fibre</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-sprouts.webp\" alt=\"Sprouted cherupayar and kadala\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Sprouted cherupayar and kadala</h3>\r\n                  <span class=\"portion portion-good\">½–1 cup sprouts salad with onion, tomato and lemon · as a breakfast side or 4 pm snack</span>\r\n                  <p>Sprouting makes pulses easier to digest and raises their vitamin C. A filling, low-GI snack in place of tea-shop items.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> protein, fibre, vitamin C, folate, iron</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">~7–9 g protein</span><span class=\"tag tag-green\">~100–130 kcal</span><span class=\"tag tag-green\">GI ~25</span></div>\r\n                </div>\r\n              </li>\r\n              </ul>\r\n            </div>\r\n            <div class=\"food-group\">\r\n              <div class=\"group-head\">\r\n                <h3>Vegetables and leafy greens</h3>\r\n                <span>Vitamins, minerals and fibre · half your plate</span>\r\n              </div>\r\n              <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-greens.webp\" alt=\"Leafy greens: cheera, muringa ila, chakkara cheera\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Leafy greens: cheera, muringa ila, chakkara cheera</h3>\r\n                  <span class=\"portion portion-good\">1 cup thoran every day · cook with 1 tsp oil and a little coconut</span>\r\n                  <p>Leafy greens are the richest source of iron, calcium and folate on a Kerala plate, with almost no sugar.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> iron, calcium, folate, vitamin A, vitamin C, vitamin K, fibre</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">~50–80 kcal / cup</span><span class=\"tag tag-green\">GI below 15</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-veg.webp\" alt=\"Other vegetables: pavakka, vendakka, beans, cabbage, padavalanga, carrot, beetroot\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Other vegetables: pavakka, vendakka, beans, cabbage, padavalanga, carrot, beetroot</h3>\r\n                  <span class=\"portion portion-good\">1–2 cups thoran, avial or salad at lunch and dinner · pavakka 2 times a week</span>\r\n                  <p>High fibre fills the stomach on few calories and slows down sugar from rice or chapathi. Pavakka (bitter gourd) can help lower blood sugar.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> fibre, vitamin C, potassium, magnesium, antioxidants</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">~40–70 kcal / cup</span><span class=\"tag tag-green\">GI below 35</span></div>\r\n                </div>\r\n              </li>\r\n              </ul>\r\n            </div>\r\n            <div class=\"food-group\">\r\n              <div class=\"group-head\">\r\n                <h3>Fruits</h3>\r\n                <span>Vitamins and fibre · 1–2 whole fruits a day</span>\r\n              </div>\r\n              <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-fruits2.webp\" alt=\"Guava, orange, apple, papaya, amla\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Guava, orange, apple, papaya, amla</h3>\r\n                  <span class=\"portion portion-good\">1 medium guava, orange or apple, or 1 small slice papaya · eat whole, never as juice</span>\r\n                  <p>Whole fruit keeps its fibre, so the sugar enters the blood slowly. Guava and amla are very high in vitamin C.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> vitamin C, potassium, fibre, antioxidants</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">Guava ~70 kcal, GI ~30</span><span class=\"tag tag-green\">Orange ~60 kcal, GI ~40</span><span class=\"tag tag-amber\">Papaya GI ~60, small slice</span></div>\r\n                </div>\r\n              </li>\r\n              </ul>\r\n            </div>\r\n            <div class=\"food-group\">\r\n              <div class=\"group-head\">\r\n                <h3>Nuts and seeds</h3>\r\n                <span>Healthy fats, magnesium and protein · small handful</span>\r\n              </div>\r\n              <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-nuts.webp\" alt=\"Almonds, walnuts, roasted chana, flax seeds\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Almonds, walnuts, roasted chana, flax seeds</h3>\r\n                  <span class=\"portion portion-good\">8–10 almonds (~70 kcal), 2–3 walnuts, 30 g roasted chana (~110 kcal) or 1 tbsp flax seeds</span>\r\n                  <p>A good evening snack in place of fried items. Healthy fats help LDL, and magnesium helps insulin work better.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> magnesium, vitamin E, healthy fats, protein, fibre</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">~60–110 kcal</span><span class=\"tag tag-green\">GI below 30</span><span class=\"tag tag-green\">3–6 g protein</span></div>\r\n                </div>\r\n              </li>\r\n              </ul>\r\n            </div>\r\n            <div class=\"food-group\">\r\n              <div class=\"group-head\">\r\n                <h3>Smarter carbs (small portion only)</h3>\r\n                <span>Better rice and grains · quarter of the plate</span>\r\n              </div>\r\n              <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-carbs.webp\" alt=\"Matta rice, chapathi, ragi, oats\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Matta rice, chapathi, ragi, oats</h3>\r\n                  <span class=\"portion portion-good\">½ to 1 small cup matta rice (~110–180 kcal), or 1–2 whole-wheat chapathi (~160–200 kcal), or ragi puttu / ragi dosa / oats upma</span>\r\n                  <p>These digest more slowly than white rice or maida. Always eat them with vegetables and protein, and keep the portion small.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> energy, some fibre, B vitamins (ragi also gives calcium)</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-amber\">GI 50–65, medium</span><span class=\"tag tag-amber\">Watch the portion</span></div>\r\n                </div>\r\n              </li>\r\n              </ul>\r\n            </div>\r\n            <div class=\"food-group\">\r\n              <div class=\"group-head\">\r\n                <h3>Kitchen helpers</h3>\r\n                <span>Small daily habits that help a little</span>\r\n              </div>\r\n              <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/eat-spices.webp\" alt=\"Uluva (fenugreek), cinnamon, turmeric, garlic\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Uluva (fenugreek), cinnamon, turmeric, garlic</h3>\r\n                  <span class=\"portion portion-good\">1 tsp uluva soaked overnight or added to sambar and dosa batter · a pinch of cinnamon in tea · turmeric and garlic in daily cooking</span>\r\n                  <p>Uluva is very high in fibre and can slightly lower sugar after meals. Cinnamon and turmeric may help a little. They are helpers, not a replacement for good meals and exercise.</p>\r\n                  <p class=\"nutri\"><b>Gives you:</b> fibre, antioxidants</p>\r\n                  <div class=\"item-tags\"><span class=\"tag tag-green\">Almost 0 kcal</span><span class=\"tag tag-green\">High fibre (uluva)</span></div>\r\n                </div>\r\n              </li>\r\n              </ul>\r\n            </div>\r\n            <div class=\"callout-box\">\r\n              <h3>Rotate these through the week</h3>\r\n              <p>Fish 3–4 days, eggs most days, chicken 2–3 days, kadala or cherupayar daily, cheera or muringa ila daily, pavakka twice, ragi 2–3 times, soya or mushrooms and sprouts once or twice. Eating a variety covers protein, iron, calcium, vitamin B12, vitamin D and fibre.</p>\r\n            </div>\r\n          </div>\r\n        </details>\r\n        <details class=\"section-card food-card\">\r\n          <summary>\r\n            <span class=\"summary-text\">\r\n              <span class=\"summary-title\">What to avoid</span>\r\n              <span class=\"summary-sub\">Refined carbs, fried food, sweets &amp; what to reduce</span>\r\n            </span>\r\n            <span class=\"summary-right\">\r\n              <span class=\"count-pill pill-limit\">Limit</span>\r\n              <span class=\"chev\" aria-hidden=\"true\"><svg viewBox=\"0 0 16 16\" width=\"16\" height=\"16\" fill=\"none\"><path d=\"M4 6l4 4 4-4\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></span>\r\n            </span>\r\n          </summary>\r\n          <div class=\"card-body\">\r\n            <p class=\"section-intro\">These foods raise blood sugar fast, add a lot of calories, or raise LDL cholesterol and blood pressure. Avoid them, or keep them for rare occasions.</p>\r\n            <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-drinks.webp\" alt=\"Sugar in tea and sweet drinks\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Sugar in tea and sweet drinks</h3>\r\n                  <span class=\"portion portion-limit\">Chaya or coffee with sugar, sweet sulaimani, lime juice with sugar, fruit juice (even fresh), packaged juice, cola, Horlicks or Boost, milkshake, falooda</span>\r\n                  <p>Liquid sugar has no fibre, so it reaches the blood within minutes and gives the sharpest sugar spike. 2–3 sweet teas a day add 6–9 spoons of sugar. Juice removes the fibre that makes whole fruit safe.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">GI 70+</span><span class=\"tag tag-red\">~100–250 kcal a glass</span><span class=\"tag tag-red\">20–40 g sugar</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-snacks.webp\" alt=\"Tea-shop fried snacks\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Tea-shop fried snacks</h3>\r\n                  <span class=\"portion portion-limit\">Pazham pori, parippu vada, uzhunnu vada, ulli vada, bonda, samosa, cutlet, egg puffs, unnakkaya, banana chips, mixture, achappam, kuzhalappam</span>\r\n                  <p>Even when they are not sweet, they are made from maida, rice flour or ripe banana, so they spike sugar. Deep-frying in reused oil adds trans fats that raise LDL.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">GI 70+</span><span class=\"tag tag-red\">~200–320 kcal a piece</span><span class=\"tag tag-red\">High LDL and trans fat</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-maida.webp\" alt=\"Maida and bakery items\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Maida and bakery items</h3>\r\n                  <span class=\"portion portion-limit\">Parotta, kuboos, white bread, bun, cream bun, puffs, cake, rusk, naan, instant noodles, packaged namkeen and chips</span>\r\n                  <p>Maida is wheat with the fibre removed. It digests almost like sugar and keeps blood sugar high for hours. Bakery items also use palm oil and margarine.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">GI 75+</span><span class=\"tag tag-red\">Parotta ~280 kcal each</span><span class=\"tag tag-red\">Saturated and trans fat</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-sweets.webp\" alt=\"Kerala sweets\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Kerala sweets</h3>\r\n                  <span class=\"portion portion-limit\">Payasam, ada pradhaman, halwa, unniyappam, neyyappam, laddu, jalebi, mysore pak, chakka varatti</span>\r\n                  <p>Sugar or jaggery plus rice flour, ghee and coconut milk. A small bowl of payasam can push blood sugar very high for hours.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">GI 70+</span><span class=\"tag tag-red\">~250–400 kcal a serving</span><span class=\"tag tag-red\">Very high sugar and ghee</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-honey.webp\" alt=\"Honey, jaggery, brown sugar and dates\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Honey, jaggery, brown sugar and dates</h3>\r\n                  <span class=\"portion portion-limit\">Honey in tea or with lemon, sharkara (jaggery), \"natural\" brown sugar, dates (eethapazham), raisins and other dried fruit</span>\r\n                  <p>These are often thought to be healthier than sugar, but the body treats them almost exactly like sugar. If eating dates, keep to 1–2 after a meal.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">GI 55–75</span><span class=\"tag tag-red\">1 tbsp honey ~65 kcal</span><span class=\"tag tag-red\">Same as sugar</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-mandhi.webp\" alt=\"Ghee rice, biryani, mandhi and fried rice\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Ghee rice, biryani, mandhi and fried rice</h3>\r\n                  <span class=\"portion portion-limit\">Neychoru, Kasaragod and Thalassery biryani, kuzhi mandhi, fried rice</span>\r\n                  <p>A large plate of refined white rice cooked in ghee or oil. It gives a big sugar rise and a heavy load of calories and saturated fat in one sitting.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">GI 70+</span><span class=\"tag tag-red\">~650–900 kcal a plate</span><span class=\"tag tag-red\">High saturated fat</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-fried-meat.webp\" alt=\"Fried meat and heavy gravies\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Fried meat and heavy gravies</h3>\r\n                  <span class=\"portion portion-limit\">Beef fry, broasted or fried chicken, deep-fried fish, shawarma with mayonnaise, ghee roast, thick coconut-milk curries</span>\r\n                  <p>Very high in saturated fat and cholesterol. This raises LDL and makes the body resist insulin, so sugar stays high longer.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">~450–700 kcal</span><span class=\"tag tag-red\">High cholesterol and LDL</span><span class=\"tag tag-red\">Very high saturated fat</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-pickle.webp\" alt=\"Pickles and pappadam\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Pickles and pappadam</h3>\r\n                  <span class=\"portion portion-limit\">Achar (mango, lime, fish pickle), fried pappadam, salted chips</span>\r\n                  <p>Very high in salt, which raises blood pressure. Diabetes already strains the heart and kidneys, so extra salt adds to the risk. Pappadam is also fried.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">Very high salt</span><span class=\"tag tag-red\">Raises BP</span><span class=\"tag tag-amber\">Fried</span></div>\r\n                </div>\r\n              </li>\r\n            </ul>\r\n            <div class=\"reduce-head\">\r\n              <h3>Reduce: if eating, a small portion just for taste</h3>\r\n              <p>These are everyday Kerala foods. You do not need to stop them fully, but keep the portion small.</p>\r\n            </div>\r\n            <ul class=\"servings\">\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-white-breakfast.webp\" alt=\"White rice, puttu, appam, idiyappam, pathiri, idli, dosa\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>White rice, puttu, appam, idiyappam, pathiri, idli, dosa</h3>\r\n                  <span class=\"portion portion-limit\">If eating: ½ cup rice, or 1 small piece of puttu, 1 appam, 2 idli or 1 dosa, always with kadala, egg or sambar</span>\r\n                  <p>These are made from refined white rice, so they are high GI even though they are not sweet. Keep the portion small and fill the rest of the plate with vegetables and protein. Ragi or wheat versions are better.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">GI 70+</span><span class=\"tag tag-amber\">~100–150 kcal a small portion</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-tubers.webp\" alt=\"Kappa, chena, chembu, potato and sweet potato\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Kappa, chena, chembu, potato and sweet potato</h3>\r\n                  <span class=\"portion portion-limit\">If eating: ½ cup boiled kappa or chena with fish curry, in place of rice, not on top of it</span>\r\n                  <p>These are starchy roots, so they act like rice in the blood. Kappa with fish curry is fine as a small portion that replaces the rice for that meal.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-red\">Kappa GI ~70+</span><span class=\"tag tag-amber\">~80–160 kcal a small portion</span></div>\r\n                </div>\r\n              </li>\r\n              <li>\r\n                \r\n                <div>\r\n                  <h3>Coconut oil, coconut milk and grated coconut</h3>\r\n                  <span class=\"portion portion-limit\">If using: 1–2 tsp oil per meal, a little grated coconut in thoran, thin coconut milk only</span>\r\n                  <p>Coconut oil and coconut milk are very high in saturated fat, which raises LDL. Small amounts for taste are fine.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-amber\">1 tbsp oil ~120 kcal</span><span class=\"tag tag-red\">High saturated fat</span></div>\r\n                </div>\r\n              </li>\r\n              <li class=\"has-thumb\">\r\n                <img class=\"food-thumb\" src=\"assets/avoid-gravy.webp\" alt=\"Red meat: beef and mutton\" width=\"64\" height=\"64\" loading=\"lazy\">\r\n                <div>\r\n                  <h3>Red meat: beef and mutton</h3>\r\n                  <span class=\"portion portion-limit\">If eating: once a week, a small portion (~75 g) in curry, not fried</span>\r\n                  <p>Red meat has more saturated fat than fish or chicken. Choosing fish or chicken most days protects the heart.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-amber\">~250 kcal per 100 g</span><span class=\"tag tag-red\">Saturated fat</span></div>\r\n                </div>\r\n              </li>\r\n              <li>\r\n                \r\n                <div>\r\n                  <h3>Sweet fruits, tender coconut and lemon tea with sugar</h3>\r\n                  <span class=\"portion portion-limit\">If eating: a few slices of mango or jackfruit, half a nendran banana, ½ glass tender coconut water, tea without sugar</span>\r\n                  <p>These carry a lot of natural sugar in one go. A small amount for taste is fine; a full plate or large glass raises sugar fast.</p>\r\n                  \r\n                  <div class=\"item-tags\"><span class=\"tag tag-amber\">GI 55–70</span><span class=\"tag tag-amber\">~60–120 kcal a small portion</span></div>\r\n                </div>\r\n              </li>\r\n            </ul>\r\n            <div class=\"callout-box\">\r\n              <h3>Two things to check on any packet</h3>\r\n              <p><strong>Blood sugar:</strong> check <em>Total Carbohydrate</em>, not just \"sugar-free\". Maida and starch still raise sugar.</p>\r\n              <p><strong>Heart:</strong> check <em>Saturated Fat</em>, <em>Trans Fat</em>, <em>Sodium</em> and <em>Palm oil</em>.</p>\r\n            </div>\r\n          </div>\r\n        </details>\r\n        \r\n      </div>";

let activeSimMode = 'balanced';
const SIM_MODES = {
  balanced: {
    pill: 'Steady zone',
    pillTone: 'green',
    stroke: '#185a44',
    fill: 'rgba(24, 90, 68, 0.13)',
    peakLabel: 'Gentle rise',
    insulinLabel: 'Good rest between meals',
    points: [
      [18, 108], [46, 104], [74, 78], [104, 96], [134, 104],
      [164, 74], [194, 92], [224, 102], [254, 78], [286, 98], [322, 108], [344, 110]
    ],
    insulin: [
      [18, 114], [46, 112], [86, 86], [116, 104], [142, 112],
      [176, 82], [206, 100], [234, 110], [266, 86], [298, 106], [330, 114], [344, 115]
    ],
    caption: 'Vegetables and protein before carbs with 4–5 hours between meals keep blood sugar in the green zone and let insulin drop back to baseline so the body can burn stored fat.'
  },
  snacking: {
    pill: 'Insulin locked high',
    pillTone: 'amber',
    stroke: '#b45309',
    fill: 'rgba(180, 83, 9, 0.14)',
    peakLabel: 'Repeated bumps',
    insulinLabel: 'No rest all day',
    points: [
      [18, 108], [46, 100], [74, 70], [104, 76], [130, 56],
      [164, 62], [194, 74], [224, 52], [254, 66], [286, 78], [322, 92], [344, 98]
    ],
    insulin: [
      [18, 112], [46, 106], [84, 74], [114, 68], [144, 58],
      [176, 56], [206, 60], [236, 52], [268, 58], [298, 68], [330, 82], [344, 88]
    ],
    caption: 'Nibbling biscuits, snacks, or sweet tea between meals keeps pushing insulin back up before it ever settles. While insulin stays high, fat burning stays switched off.'
  },
  walk: {
    pill: 'Lower spike',
    pillTone: 'green',
    stroke: '#0c6b82',
    fill: 'rgba(12, 107, 130, 0.13)',
    peakLabel: '~30% smaller rise',
    insulinLabel: 'Needs less insulin',
    points: [
      [18, 108], [46, 104], [74, 84], [104, 100], [134, 106],
      [164, 82], [194, 98], [224, 106], [254, 84], [286, 102], [322, 110], [344, 112]
    ],
    insulin: [
      [18, 114], [46, 112], [86, 94], [116, 108], [142, 114],
      [176, 92], [206, 106], [234, 112], [266, 94], [298, 110], [330, 115], [344, 116]
    ],
    caption: 'A gentle 10–15 minute walk after lunch and dinner makes your leg muscles pull sugar straight out of the blood — flattening the spike with much less insulin.'
  },
  refined: {
    pill: 'Sharp spikes',
    pillTone: 'red',
    stroke: '#b91c1c',
    fill: 'rgba(185, 28, 28, 0.14)',
    peakLabel: 'High spike + crash',
    insulinLabel: 'Heavy surge',
    points: [
      [18, 108], [46, 102], [74, 34], [104, 112], [134, 92],
      [164, 24], [194, 104], [224, 42], [254, 58], [286, 86], [322, 98], [344, 102]
    ],
    insulin: [
      [18, 114], [46, 108], [86, 36], [116, 82], [144, 90],
      [176, 28], [206, 78], [236, 44], [268, 56], [298, 78], [330, 92], [344, 98]
    ],
    caption: 'White rice alone, maida parotta, or fried evening snacks shoot blood sugar into the red zone, forcing a heavy insulin surge followed by tiredness and cravings.'
  },
  sweet: {
    pill: 'Fastest spike',
    pillTone: 'red',
    stroke: '#b91c1c',
    fill: 'rgba(185, 28, 28, 0.15)',
    peakLabel: 'Instant liquid spike',
    insulinLabel: 'Sudden flood',
    points: [
      [18, 108], [46, 30], [74, 96], [104, 40], [134, 98],
      [164, 66], [194, 88], [224, 26], [254, 92], [286, 74], [322, 94], [344, 100]
    ],
    insulin: [
      [18, 114], [58, 34], [86, 76], [116, 42], [144, 80],
      [176, 62], [206, 76], [236, 30], [266, 74], [298, 70], [330, 88], [344, 96]
    ],
    caption: 'Sweet tea, fruit juice, honey, or jaggery have no fibre brake — sugar hits the blood in 10 minutes, causing the sharpest spike of all. Switch to unsweetened tea and whole fruit.'
  },
  late: {
    pill: 'High all night',
    pillTone: 'amber',
    stroke: '#b45309',
    fill: 'rgba(180, 83, 9, 0.15)',
    peakLabel: 'Overnight elevation',
    insulinLabel: 'Sluggish at night',
    points: [
      [18, 108], [46, 104], [74, 80], [104, 94], [134, 100],
      [164, 74], [194, 92], [224, 96], [254, 94], [286, 38], [322, 46], [344, 60]
    ],
    insulin: [
      [18, 114], [46, 110], [86, 88], [116, 102], [142, 108],
      [176, 82], [206, 98], [234, 104], [266, 98], [298, 46], [330, 50], [344, 62]
    ],
    caption: 'After 8:30 pm, sleep hormones naturally slow insulin down. A 10 pm dinner leaves both blood sugar and insulin high through the night, raising next-morning fasting glucose.'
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

function renderGlucoseSim(mode = 'balanced') {
  activeSimMode = mode;
  const wrap = document.getElementById('sim-svg');
  const cap = document.getElementById('sim-caption');
  const peak = document.getElementById('sim-peak');
  const metrics = document.getElementById('sim-metrics');
  if (!wrap || !cap || !peak) return;
  const cfg = SIM_MODES[mode] || SIM_MODES.balanced;

  document.querySelectorAll('[data-sim]').forEach(btn => {
    btn.setAttribute('aria-selected', String(btn.dataset.sim === mode));
  });
  peak.textContent = cfg.pill;
  peak.className = `sim-peak-pill tone-${cfg.pillTone}`;
  cap.textContent = cfg.caption;
  if (metrics) {
    metrics.innerHTML = `
      <div class="sim-metric"><span>Blood sugar</span><strong>${cfg.peakLabel}</strong></div>
      <div class="sim-metric"><span>Insulin</span><strong>${cfg.insulinLabel}</strong></div>`;
  }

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

  wrap.innerHTML = `<svg viewBox="0 0 360 152" width="360" height="152" role="img" aria-label="24-hour glucose and insulin curve for ${mode}">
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

document.querySelectorAll('[data-sim]').forEach(btn => {
  btn.addEventListener('click', () => renderGlucoseSim(btn.dataset.sim));
});



function renderEatNow(root) {
  const card = root.querySelector('#eat-now-card');
  if (!card) return;
  const now = new Date();
  const hh = now.getHours();
  const mm = now.getMinutes();
  const mins = hh * 60 + mm;

  const clockStr = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  let state = 'amber';
  let badge = 'Let insulin settle';
  let title = 'Plain water or unsweetened tea only';
  let body = 'Give your body space between meals so insulin drops back to baseline.';

  if (mins >= 20 * 60 || mins < 6 * 60) {
    state = 'red';
    badge = 'Avoid eating now';
    title = 'Night fasting window';
    body = 'Insulin slows down at night. Eating now keeps blood sugar high overnight and raises morning fasting glucose. Plain water only until morning.';
  } else if (mins < 7 * 60 + 30) {
    state = 'amber';
    badge = 'Hydrate first';
    title = 'Water or unsweetened tea';
    body = 'Good time for plain water, jeera water, or black tea without sugar. Start breakfast after 7:30 am with protein first.';
  } else if (mins <= 9 * 60 + 30) {
    state = 'green';
    badge = 'Good time to eat';
    title = 'Breakfast window (protein + fibre first)';
    body = 'Insulin sensitivity is strong in the morning. Have 2 eggs or 1 cup kadala / cherupayar with 1–2 chapathi or a small ragi serving.';
  } else if (mins < 12 * 60 + 30) {
    state = 'amber';
    badge = 'Wait for lunch';
    title = 'Avoid mid-morning snacking';
    body = 'Letting 4–5 hours pass between breakfast and lunch lets insulin settle back down. Stick to plain water or unsweetened tea.';
  } else if (mins <= 14 * 60 + 30) {
    state = 'green';
    badge = 'Best time for main meal';
    title = 'Lunch window (balanced plate)';
    body = 'Your body handles carbs best at midday. Eat vegetables and protein (fish, chicken, dal) first, then ½–1 cup matta rice. Walk 10–15 min after.';
  } else if (mins < 16 * 60) {
    state = 'amber';
    badge = 'Digest & rest';
    title = 'Skip fried snacks';
    body = 'Give lunch time to digest so insulin stays steady. Plain water only until 4:00 pm.';
  } else if (mins <= 17 * 60) {
    state = 'green';
    badge = 'Optional light snack';
    title = 'Only if hungry: protein + crunch';
    body = 'Unsweetened tea with 30 g roasted chana, 8–10 almonds, or 1 small guava. Skip fried snacks and biscuits.';
  } else if (mins < 18 * 60 + 45) {
    state = 'amber';
    badge = 'Hold for early dinner';
    title = 'Wait for dinner around 7:00 pm';
    body = 'Avoid snacking now so dinner does not stack on top of an insulin spike.';
  } else {
    state = 'green';
    badge = 'Good time for early dinner';
    title = 'Light, early dinner (finish by 8:00 pm)';
    body = 'Vegetables + fish, eggs, chicken, or dal + 1–2 chapathi or ½ cup rice. Finishing 2–3 hours before sleep lowers morning fasting sugar. Walk 10–15 min after.';
  }

  card.className = `eat-now-card state-${state}`;
  root.querySelector('#eat-now-badge').textContent = badge;
  root.querySelector('#eat-now-clock').textContent = clockStr;
  root.querySelector('#eat-now-title').textContent = title;
  root.querySelector('#eat-now-body').textContent = body;
  renderGlucoseSim(activeSimMode);
}

export function mountDiet(root) {
  root.innerHTML = DIET_HTML;

  root.querySelectorAll('.sim-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      renderGlucoseSim(btn.dataset.sim);
    });
  });

  const refreshBtn = root.querySelector('[data-refresh]');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      const span = refreshBtn.querySelector('span');
      if (span) span.textContent = 'Refreshing…';
      renderEatNow(root);
      setTimeout(() => {
        if (span) span.textContent = 'Refresh for latest diet recommendation';
      }, 450);
    });
  }

  renderEatNow(root);
  const timer = setInterval(() => renderEatNow(root), 60000);
  return () => {
    clearInterval(timer);
    root.replaceChildren();
  };
}
