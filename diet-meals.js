// Adapted from Meals Preparation Guide in Notion and its illustrated Drive edition.
export const mealSources = {
  notion: 'https://www.nin.res.in/dietaryguidelines/index.html',
  pdf: 'https://www.fssai.gov.in/'
};

export const mealGroups = [
  {
    title: 'Kitchen basics and curry base',
    photo: 'cooking-oil',
    recipes: [
      {
        title: 'Measure, prep and control heat',
        steps: [
          'Use flat magnetic cookware on induction and choose manual watts. Set out a lidded kadai, tawa, saucepan, cooker, measuring spoons and separate boards for produce and raw poultry or fish.',
          'Measure before turning on the stove. A teaspoon is 5 mL, a tablespoon is 15 mL and a cup is 240 mL.',
          'Start with 200–500 W for small simmer bubbles, 600–900 W for a soft sizzle and tempering, 1,000–1,300 W for a steady sizzle and masala, 1,400–1,600 W for searing, and 1,800–2,000 W to boil. On gas, use the same cooking cues from lowest to high flame.',
          'Add whole seeds and curry leaves to oil. Stir turmeric, chili and coriander powder into the tomatoes. Add garam masala, crushed kasuri methi, fresh coriander or lemon at the end.'
        ]
      },
      {
        title: 'Universal onion and tomato curry base',
        time: 'About 15 minutes · Serves 2',
        steps: [
          'Heat 1½–2 tbsp sunflower oil at 1,200 W. Lower to 700 W and let ½ tsp cumin or mustard seeds crackle for 15–20 seconds. Add an optional bay leaf.',
          'Add 2 chopped onions and ¼ tsp salt at 1,000–1,200 W. Cook until translucent for a light curry or golden for a richer one. Stir in 1 tbsp ginger-garlic paste and cook for a minute at 800 W.',
          'Add 2 chopped tomatoes, ¼ tsp turmeric, 1 tsp each chili and coriander powder, and ½ tsp salt. Mash and stir at 1,000 W until glossy and oil shows at the edges, about 5–6 minutes.',
          'For a dry dish, toss vegetables for 2 minutes and cover at 600 W. For gravy, sear the main ingredient briefly, add ½–1 cup warm water and simmer covered at 400–600 W until cooked. Finish off heat with garam masala, herbs or lemon.'
        ],
        video: { id: 'uKUvtyjw8R0', title: 'Onion and tomato masala in chole' }
      },
      {
        title: 'Use a pressure cooker',
        steps: [
          'Find your cooker’s minimum liquid and fill marks. Use its lower fill mark for rice, dal and beans, which expand and foam.',
          'Start the cooking time once the cooker reaches pressure and use the release method specified in the manual. Open only when pressure is fully released.'
        ]
      }
    ]
  },
  {
    title: 'Rice, roti and Kerala staples',
    photo: 'chapati',
    recipes: [
      {
        title: 'Sona Masoori and basmati rice',
        steps: [
          'Rinse 1 cup rice. Use 2 cups water for Sona Masoori, or 2¼ cups if unsoaked. For basmati, soak for 20 minutes and use 1½–1¾ cups water.',
          'Bring to a boil uncovered, then cover and cook at 300–400 W for 10–12 minutes. Switch off and leave covered for 5 minutes before fluffing.'
        ]
      },
      {
        title: 'Matta and brown rice',
        steps: [
          'For matta, rinse 1 cup and add it to 6–8 cups boiling water. Cook uncovered at a steady boil for 30–40 minutes, until soft all the way through, then drain.',
          'For brown rice, soak 1 cup for 30 minutes. Bring to a boil with 2½ cups water, cover and cook at 300–400 W for 35–40 minutes, then rest covered for 10 minutes.'
        ]
      },
      {
        title: 'Roti, packaged roti and frozen paratha',
        time: '4–5 fresh rotis',
        steps: [
          'Knead 1 cup atta, a pinch of salt and about ½ cup lukewarm water for 5–6 minutes. Add the water gradually. Rub with ½ tsp oil, cover for 15–20 minutes and roll into 6-inch rounds.',
          'Cook on a hot tawa at 1,400–1,600 W, 20–30 seconds on the first side and 30–40 on the second. Flip again, press the edges to help it puff, then wrap in a cloth.',
          'Heat packaged rotis on a dry tawa at about 1,200 W for 20 seconds per side. Cook frozen paratha straight from the freezer at 1,000–1,200 W for about a minute per side.'
        ],
        video: { id: 'VQlm0QjUyl4', title: 'Making and puffing roti' }
      },
      {
        title: 'Idli, coconut chutney and dosa',
        steps: [
          'For idli, stir ready batter gently and fill greased moulds three-quarters full. Steam over boiling water for 10–12 minutes until a toothpick comes out clean. Rest for 2 minutes before lifting.',
          'For chutney, blend ½ cup coconut, 1 tbsp roasted chana dal, green chili, ginger, salt and 3–4 tbsp water. Temper with ½ tsp mustard seeds and curry leaves in 1 tsp oil.',
          'For dosa, heat the tawa around 1,400 W until a few water drops sizzle away. Wipe dry, reduce to 1,000–1,100 W, and spread about ⅓ cup batter in a spiral. Drizzle ½ tsp oil at the edge and fold when the underside turns golden.'
        ]
      },
      {
        title: 'Appam and puttu',
        steps: [
          'For appam, swirl a ladle of ready batter around a lightly oiled appachatti. Cover at about 800 W for 1½–2 minutes until the centre is spongy and the edges are crisp. Lift without flipping.',
          'For puttu, rub ⅓–½ cup water into 1 cup roasted puttu flour and ¼ tsp salt until the flour holds together when squeezed. Rest 10 minutes, layer with grated coconut and steam 5–7 minutes from when steam emerges.',
          'Serve with kadala curry, chicken stew or fish curry.'
        ]
      }
    ]
  },
  {
    title: 'Dal, beans and sambar',
    photo: 'dal',
    recipes: [
      {
        title: 'Yellow dal tadka',
        time: '20–25 minutes with a cooker · Serves 2',
        steps: [
          'Rinse ½ cup dal. Add 1½–2 cups water, ¼ tsp turmeric, ½ tsp salt and ½ tsp oil. Cook until soft. In a covered pot, moong or masoor takes about 15–20 minutes at 600–800 W and toor about 30–35 minutes.',
          'Heat 1 tbsp oil at 700 W, then add ½ tsp cumin, 2 chopped garlic cloves, a green chili and a pinch of hing. Switch off, stir in ¼ tsp chili powder and pour over the dal.'
        ],
        video: { id: 'XzVxjs3PTm4', title: 'Finishing dal with tadka' }
      },
      {
        title: 'Chole and rajma',
        steps: [
          'For chole, soak 1 cup dried chickpeas 6–8 hours, drain and cook in fresh water until easy to crush. Add to the curry base with 1½ tbsp chole masala and 1 cup cooking liquid. Mash a few beans and simmer 10 minutes.',
          'For rajma, soak 1 cup dried beans overnight. Discard that water and boil briskly in fresh water for at least 30 minutes before simmering until fully tender. Fully cooked canned beans also work. Never use a slow cooker for dried rajma.',
          'Fold the rajma into a curry base with browned onions, ½ tsp garam masala and about 1½ cups cooking liquid. Mash a spoonful of beans, simmer 10–15 minutes and finish with crushed kasuri methi.'
        ]
      },
      {
        title: 'Sambar and Kerala kadala curry',
        steps: [
          'For sambar, cook and mash ½ cup toor dal. Boil 1½–2 cups chopped vegetables in tamarind water until just tender. Add the dal and 1½–2 tbsp sambar powder, thin to a pouring consistency, and simmer 5 minutes. Finish with mustard seeds, dried chili, curry leaves and hing tempered in 1 tsp oil.',
          'For kadala, soak 1 cup black chickpeas for 8 hours and cook in fresh water until soft. Temper mustard and curry leaves, soften onion and ginger-garlic, then add tomato.',
          'Add the black chickpeas, 1 cup cooking water, coriander powder, Kashmiri chili and fennel or garam masala. For the roasted version, brown 3 tbsp coconut before grinding it with the spices and a little water. Simmer 10 minutes.'
        ]
      }
    ]
  },
  {
    title: 'Vegetables, paneer and tofu',
    photo: 'sabzi',
    recipes: [
      {
        title: 'Aloo, bhindi and mixed sabzi',
        steps: [
          'For aloo gravy, toss 2 cubed potatoes in the curry base, add 1 cup warm water and cover at 600–800 W for 12–15 minutes or until fork-tender. For dry jeera aloo, cook the cubes covered with cumin, turmeric and salt, then finish with chili, coriander and lemon.',
          'For bhindi, wash and thoroughly dry 250 g before slicing. Soften onion with cumin and chili, add okra and turmeric, then cook uncovered for 5 minutes. Add chili powder, coriander, salt and lemon and cook at 600–700 W for another 6–8 minutes.',
          'For dry mixed sabzi, temper cumin or mustard seeds and soften an onion. Add 250–300 g chopped vegetables, turmeric, chili and salt. Cover at 600 W for 10–14 minutes. For gravy, use the curry base and simmer with 1 cup water until tender.'
        ]
      },
      {
        title: 'Palak, thoran and avial',
        steps: [
          'For palak dal, wash the spinach in several changes of water and stir 2 packed cups into the dal for the last 3 minutes. For palak sabzi, wilt 250 g with cumin, garlic, chili and sautéed onion. Finish with lemon.',
          'For thoran, pulse 3 tbsp coconut with green chili, shallot or garlic, cumin and turmeric. Temper mustard, dried chili and curry leaves. Toss in 300 g finely chopped cabbage, cover at 600 W until just tender, then toss with the coconut mixture until dry. Beans take a little longer and need a splash of water.',
          'For avial, cover and cook 350 g vegetable batons in ½ cup water, turmeric and salt for 8–10 minutes. Add a coarse paste of ⅓ cup coconut, chili, cumin and shallots with 1 tsp tamarind paste. Cook 3 minutes at low heat and finish with curry leaves and 1 tsp coconut oil.'
        ],
        video: { id: 'c4mA2R4gevY', title: 'Kerala cabbage thoran technique' }
      },
      {
        title: 'Paneer bhurji, tofu bhurji and paneer masala',
        steps: [
          'For bhurji, soften onion and green chili with cumin in 1 tbsp oil. Stir in ginger-garlic, tomato, turmeric, chili powder and garam masala. Crumble in 150–200 g paneer and toss on low for 2–3 minutes.',
          'For tofu bhurji, press 200 g firm tofu for 10 minutes, crumble into the same masala, then cook 3–4 minutes at medium heat until dry. Add a pinch of kala namak if desired.',
          'For paneer masala, sear 200 g diced paneer briefly and hold it in warm water. Add ½ cup water, garam masala and kasuri methi to the curry base, then simmer the paneer in it for 2–3 minutes.'
        ]
      }
    ]
  },
  {
    title: 'Chicken and Kerala stew',
    photo: 'chicken-breast',
    note: 'For every method, check for 74°C in the thickest part, away from bone.',
    recipes: [
      {
        title: 'Pan-seared and poached breast',
        steps: [
          'For searing, pat 250 g breast dry and flatten it to an even thickness. Refrigerate for 15–30 minutes with oil, lemon juice, ginger-garlic, turmeric, chili, pepper, cumin and salt.',
          'Heat 1 tsp oil at 1,400–1,600 W. Sear in a single layer for about 4 minutes, then flip and cook another 3–4 minutes, checking the temperature. Rest before slicing.',
          'To poach, cover 250 g breast with water by 2 cm and add ½ tsp salt, ¼ tsp turmeric and a few peppercorns. Bring to a simmer, cover at 400–500 W and check after 10–12 minutes. Rest briefly before shredding or mincing.'
        ],
        video: { id: 'aBFg7s6Oe4U', title: 'Pan-searing chicken breast' }
      },
      {
        title: 'Masala curry, coconut-pepper curry and dry fry',
        steps: [
          'For masala curry, marinate 500 g curry-cut chicken with turmeric, chili, lemon and salt. Sear in the curry base for 4–5 minutes, then add 1 cup warm water and simmer covered about 18–20 minutes. Boneless breast cooks faster. Finish with garam masala.',
          'For coconut-pepper curry, temper mustard seeds, curry leaves and green chili. Season with crushed pepper and fennel. At the end, warm ½ cup thin coconut milk over low heat for 2 minutes.',
          'For dry pepper-garlic fry, sauté marinated chicken with crushed garlic, curry leaves, black pepper and chili. Cook covered at 1,000–1,200 W for about 10 minutes, then uncovered for 4–5 minutes. Check the temperature before serving.'
        ]
      },
      {
        title: 'Kerala chicken stew (ishtu)',
        time: '35 minutes · Serves 3',
        steps: [
          'Temper cloves, cinnamon, cardamom and peppercorns. Soften sliced onion, ginger, green chili and curry leaves for 4–5 minutes.',
          'Stir in 500 g chicken, a cubed potato and carrot, and ¾ tsp salt. Add 1½ cups thin coconut milk, cover and simmer at 400–500 W until the potato is tender and the chicken reaches 74°C.',
          'Finish with ¼ cup thick coconut milk and ½ tsp crushed pepper. Warm for 2 minutes at about 300 W. Serve with appam.'
        ]
      }
    ]
  },
  {
    title: 'Sardines and mackerel',
    photo: 'oily-fish',
    note: 'Fish is done at 63°C, or when the flesh is opaque and flakes easily.',
    recipes: [
      {
        title: 'Buy, prep and pan-fry fish',
        steps: [
          'Look for firm fish with clear eyes, red gills and a clean smell. Ask the seller to scale and gut it. Keep chilled, pat dry and clean utensils and surfaces after handling.',
          'Score about 400 g fish. Rub with 1½ tsp Kashmiri chili, ¼ tsp turmeric, ½ tsp pepper, 1 tsp ginger-garlic paste, ½ tsp salt, 1 tsp lemon and a little water. Marinate in the fridge for 15–30 minutes.',
          'Heat 1–1½ tbsp oil at 1,400 W and arrange the fish in one layer. Cook sardines about 3 minutes per side or mackerel pieces 4–5 minutes per side at 1,200–1,400 W. Flip when the first side crisps and releases.'
        ]
      },
      {
        title: 'Kerala fish curry with kudampuli',
        time: '30 minutes · Serves 3',
        steps: [
          'Soak 3–4 kudampuli pieces in ½ cup warm water for 15 minutes. Mix 2 tsp Kashmiri chili, 1 tsp coriander powder and ¼ tsp turmeric with 3–4 tbsp water.',
          'Temper ½ tsp mustard and ¼ tsp fenugreek seeds in 1 tbsp oil at 700 W. Add curry leaves, sliced onion, ginger-garlic and green chilies. After 4–5 minutes, add the spice paste and cook for 2 minutes.',
          'Add the kudampuli and soaking liquid, 1 cup water and ¾ tsp salt. Boil for 5 minutes, slide in 500 g fish and simmer at 500–600 W for 8–10 minutes. Swirl the pot gently to keep fish pieces whole.'
        ],
        video: { id: 'l90OV4o8H7k', title: 'Kerala mackerel curry with kudampuli' }
      }
    ]
  },
  {
    title: 'Oats, chia, flax and ragi',
    photo: 'oats',
    recipes: [
      {
        title: 'Milk oats, masala oats and overnight oats',
        steps: [
          'For milk oats, stir 40 g rolled oats into 250 mL skim milk and simmer for 3–4 minutes until creamy. Finish with chopped fruit and soaked chia or ground flax.',
          'For masala oats, temper mustard or cumin in 1 tsp oil, soften ½ onion and a green chili, then add ½ cup vegetables, turmeric and salt. Stir in 40 g rolled oats and 1 cup hot water and cook 2–3 minutes at 600 W.',
          'For overnight oats, mix 40 g rolled oats, 1 tbsp chia, 200 mL skim milk and chopped fruit. Cover, refrigerate for 6–8 hours and eat within 24 hours.'
        ],
        video: { id: 'D7ZROiv1818', title: 'Mixing overnight oats in a jar' }
      },
      {
        title: 'Soak chia, grind flax and cook ragi',
        steps: [
          'Stir 1 tbsp chia into 3–4 tbsp water or milk and let it gel for at least 15 minutes. Stir again after 2 minutes to prevent clumps.',
          'Grind a small batch of flaxseed in a dry mixer and refrigerate it in a closed jar for up to 1–2 weeks. Add a spoonful to oats, dal or salad.',
          'Whisk 25 g ragi flour into ½ cup cold water. Stir into 1 cup boiling water or half water and half skim milk. Cook for 4–6 minutes at 600–700 W until glossy. Season with cumin and lemon, or sweeten with fruit.'
        ]
      }
    ]
  },
  {
    title: 'Sandwiches, salads and dressings',
    photo: 'greens',
    recipes: [
      {
        title: 'Three jar dressings',
        steps: [
          'For lemon-mustard vinaigrette, shake 3 tbsp oil, 1½ tbsp lemon juice, 1 tsp mustard, ½ tsp honey or sugar, ¼ tsp each salt and pepper, and optional minced garlic.',
          'For garlic mayo, mix 3 tbsp mayonnaise, 1 tsp lemon, ½ tsp mustard, ½ tsp pepper and ¼ tsp garlic powder. Thin with a little water for a salad.',
          'For chili mayo, combine 3 tbsp mayonnaise, 1 tsp chili sauce or ½ tsp chili flakes, ½ tsp oregano, 1 tsp lemon and a pinch of salt.'
        ],
        video: { id: 'BFbNB9X7BQY', title: 'Shaking a basic vinaigrette' }
      },
      {
        title: 'Crisp sandwich, chopped salad and chicken salad',
        steps: [
          'Toast bread about a minute per side and spread a thin layer of chutney or mayo on the inside faces. Layer dry lettuce, sliced tomato, cucumber and onion, then chicken, egg or paneer.',
          'Mix dried lettuce, deseeded cucumber, firm tomato, capsicum, cooked corn and onion. Add 2–3 tbsp vinaigrette just before eating to keep the vegetables crisp.',
          'For creamy chicken filling, mix 250 g poached shredded chicken with 3 tbsp garlic mayo dressing, diced cucumber and a little onion or capsicum. For a salad bowl, add sliced seared chicken to the chopped salad and dress at the last minute.'
        ]
      }
    ]
  },
  {
    title: 'Pasta and eggs',
    photo: 'pasta',
    recipes: [
      {
        title: 'Pasta with tomato sauce or garlic-chili oil',
        steps: [
          'Boil 80–100 g dry pasta per serving in salted water until just firm, usually 8–10 minutes. Save ½ cup cooking water before draining.',
          'For tomato sauce, soften garlic and onion in oil. Add 2 chopped tomatoes, chili flakes, oregano and salt. Simmer 5 minutes, then toss with pasta and 2–3 tbsp pasta water.',
          'For garlic-chili oil, gently warm 4–5 sliced garlic cloves and ½ tsp chili flakes in 2 tbsp oil. Toss with pasta, ¼ cup pasta water, salt and pepper.'
        ],
        video: { id: 'etfQ2p9Nuzo', title: 'Boiling and draining pasta' }
      },
      {
        title: 'Boiled eggs, bhurji and omelette',
        steps: [
          'For hard-boiled eggs, simmer until whites and yolks are firm. Start checking at about 10–11 minutes, then cool in cold water.',
          'For bhurji, sauté onion and chili, then add chopped tomato, turmeric and chili powder. Stir in 3 eggs and a little salt at 700 W until set.',
          'For an omelette, beat 2 eggs with 1 tbsp water or milk, salt and pepper. Add a spoonful each of chopped onion, tomato and coriander. Pour into 1 tsp oil at 1,000 W. When the edges set, lower to 500 W, cover until the top sets, then fold.'
        ]
      }
    ]
  }
];

export const mealReference = [
  {
    title: 'Starter kit and first shop',
    points: [
      'Start with an induction-compatible pressure cooker, lidded kadai and saucepan, tawa, knife, two boards, measuring cups and spoons. Add a thermometer and an idli stand if you plan to steam idlis.',
      'Stock atta, rice, oats, toor or moong dal, chickpeas, rajma, sunflower or groundnut oil, seeds and spices. Buy onions, tomatoes, ginger, garlic, greens, vegetables, eggs and the chicken or fish you plan to cook that week.'
    ]
  },
  {
    title: 'Cook a meal in order',
    points: [
      'Read the recipes, set out equipment and check which beans need soaking and which protein needs thawing in the fridge. Chop salad and vegetables first and raw poultry or fish last on a separate board.',
      'On one burner, cook dal first, then rice, then thoran while the rice rests. With two burners, start the dal and rice together and use the first free burner for thoran and tadka.',
      'Check doneness, adjust salt and lemon, and dress salads at the table. Serve promptly and chill extra portions as each dish finishes.'
    ]
  },
  {
    title: 'Scale and substitute',
    points: [
      'For one or four servings, start by halving or doubling the main ingredients. Keep pieces the same size, start with less salt, chili and souring, and adjust liquids by texture.',
      'Use a wider pan or sear in batches for four. For rice and pressure cooking, follow the grain’s water ratio and the cooker’s minimum liquid and fill marks.',
      'Use paprika with a pinch of hot chili for Kashmiri chili, tamarind for kudampuli, firm tofu for paneer, or drained cooked canned beans for dried beans. Thin thick coconut milk with water as needed.'
    ]
  },
  {
    title: 'Measure oil, batch-cook and store',
    points: [
      'Measure oil with a spoon. Pair one curry with a steamed or dry side, use a lid where the recipe calls for it, and loosen sticking masala with a splash of water.',
      'Cook dal or beans and a batch of curry base first. While they cook, prep vegetables. Keep raw poultry and fish sealed on the lowest shelf.',
      'Label cooked portions and chill them in shallow containers at 4°C or colder within 2 hours, or 1 hour above 32°C. Chill rice within 1 hour and use within 24 hours or freeze promptly.',
      'Thaw in the fridge. Reheat only the portion you will eat to 74°C throughout. Stir microwave portions and check several spots. Reheat rice once, until steaming throughout.'
    ]
  },
  {
    title: 'Fix common problems at the stove',
    points: [
      'Sticking masala: turn down the heat and stir in 1–2 tbsp water. If the spice tempering smells scorched, start it again.',
      'Thin gravy: simmer uncovered or mash a few cooked beans or potatoes into it. If too thick, add hot water a spoonful at a time.',
      'Watery vegetables: take the lid off so steam escapes. Hard roti: rest the dough longer, roll thinner and cook quickly on a hotter tawa.',
      'Fish breaking up: heat the gravy before adding the fish and swirl the pot gently to mix.'
    ]
  },
  {
    title: 'Four weeks of practice',
    points: [
      'Week 1: rice, eggs, dal and an oats breakfast.',
      'Week 2: the curry base, potatoes and rotis.',
      'Week 3: seared, poached and curried chicken, plus pan-fried fish.',
      'Week 4: sabzi and thoran, beans, sambar, idli, dosa and fish curry.'
    ]
  }
];
