import { cards, workouts } from './exercise-data.js?v=2';
import { demos } from './exercise-demos.js?v=2';
import { mountTracker } from './tracker.js?v=20';
import { mountSleepCard } from './sleep.js?v=1';
import { mountActivityCard } from './activity-card.js?v=1';

const photoBase = new URL('./assets/exercise/', import.meta.url).href;

// 3 general-audience training splits
export const splits = [
  { title: 'Push / Pull / Legs', short: 'PPL', sessions: ['pull', 'push', 'legs'] },
  { title: 'Upper / Lower', short: 'Upper / Lower', sessions: ['upper', 'lower'] },
  { title: 'Basic', short: 'Basic', sessions: ['basic-upper', 'basic-lower'] },
];

const pplWeekdaySessions = {
  1: 'pull',
  2: 'push',
  3: 'legs',
  4: 'pull',
  5: 'push',
  6: 'legs',
};

/** Return the default Push/Pull/Legs session for the given local date (Mon/Thu pull, Tue/Fri push, Wed/Sat legs). */
export function defaultPplSession(date = new Date()) {
  return pplWeekdaySessions[date.getDay()] || splits[0].sessions[0];
}

const lowerWarmUp = 'Spend 5–10 minutes warming up before lower-body loading using light movement, mobility, and unloaded rehearsals of your squat, hinge, or calf raise.';
const gymRest = 'Rest 90–120 seconds between heavy compound sets and 60–90 seconds between smaller isolation moves.';
const homeRest = 'Start with 1–2 sets per move where the card lists reps only. Leave 2–3 smooth reps in reserve. Rest 90–120 seconds after harder work and 60–90 seconds after smaller moves.';

export const sessions = {
  push: {
    tab: 'Push',
    title: 'Push day',
    sub: 'Chest · Shoulders · Side delts · Triceps',
    guidance: 'Keep one chest press and one shoulder press as your main choices. Pick one lateral-delt option and one triceps option.',
  },
  pull: {
    tab: 'Pull',
    title: 'Pull day',
    sub: 'Lats · Rows · Rear delts · Biceps',
    guidance: 'Pick one vertical pull and one horizontal row, then one rear-delt or shoulder-blade exercise and one curl.',
  },
  legs: {
    tab: 'Legs',
    title: 'Leg day',
    sub: 'Quads · Hamstrings · Single-leg · Calves',
    guidance: 'Pick one quad option and one single-leg option, then rotate your hinge and hamstring curl across sessions.',
  },
  upper: {
    tab: 'Upper',
    title: 'Upper body',
    sub: 'Chest · Rows · Lats · Shoulders · Arms',
    guidance: 'Keep one chest press and one row as your main choices. Pick one vertical pull and one shoulder press, then one or two arm or shoulder moves.',
  },
  lower: {
    tab: 'Lower',
    title: 'Lower body',
    sub: 'Quads · Hinge · Hamstrings · Calves',
    guidance: 'Pick a quad, hinge, and hamstring choice. Add a single-leg option and a calf exercise to round out the session.',
  },
  'basic-upper': {
    tab: 'Upper',
    title: 'Basic Upper',
    label: 'Basic Upper · Push, Back & Posture',
    sub: 'Push-up · Upper back · Arms & shoulders · Posture',
    guidance: 'Keep one upper push and one back exercise as your main choices, then pick one or two arm or shoulder moves. Use the counter-supported dumbbell row with a light dumbbell, or prone W-to-Y reach or prone pull-down with bodyweight.',
    includeCardio: false,
    warmUpIntro: 'Start with easy movement, then pick the neck, upper-back, and shoulder-blade posture drills that suit your session.',
    warmUpCards: [
      'easy-march',
      'shoulder-rolls',
      'easy-arm-reaches',
      'chin-tuck',
      'neck-turns',
      'side-neck-tilt',
      'standing-upper-back-rotation',
      'standing-upper-back-extension',
      'wall-slide',
      'standing-w',
      'shoulder-blade-glide',
    ],
    coolDownCards: [
      'level-walking',
      'wall-chest-stretch',
      'wall-lat-reach',
      'open-book',
      'standing-chest-opener',
    ],
    slots: [
      ['Upper push', 'Wall push-up'],
      ['Back and shoulder blades', 'Counter-supported dumbbell row'],
      ['Arms and shoulders', 'Self-resisted biceps curl'],
    ],
  },
  'basic-lower': {
    tab: 'Lower',
    title: 'Basic Lower',
    label: 'Basic Lower · Quads, Hips & Core',
    sub: 'Quads · Hinge · Single-leg · Calves · Core',
    guidance: 'Pick one quad option, one hinge or hamstring curl, one single-leg option, one calf raise, and one core move. Repeat your main choices across Basic Lower days to progress steadily.',
    includeCardio: true,
    warmUpIntro: 'Walk on level ground for 4 minutes and march lightly for 2 minutes. Spend 1 minute each on forward toe taps, heel digs, supported calf raises, and shallow squat rehearsals.',
    warmUpCards: [
      'easy-march',
      'forward-toe-taps',
      'pelvic-tilt',
      'supine-heel-slide',
      'band-terminal-knee-extension-tke',
      'standing-weight-shift',
    ],
    coolDownCards: [
      'level-walking',
      'standing-hip-flexor-stretch',
    ],
    slots: [
      ['Knee-dominant and quads', 'Shallow squat'],
      ['Hip hinge and hamstrings', 'Two-leg glute bridge'],
      ['Single-leg and hip choices', 'Supported low step-up'],
      ['Calves and ankles', 'Wall-supported calf raise'],
      ['Core', 'Dead bug'],
    ],
  },
};

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (symbol) => htmlEntities[symbol]);

const chevSvg = `<span class="chev" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

function tagPurpose(tag) {
  const t = tag.toUpperCase();
  if (t.includes('ACL')) return 'acl';
  if (t.includes('BALANCE')) return 'balance';
  return 'posture';
}

const badges = (tags = []) => tags.map((tag) =>
  `<span class="exercise-badge" data-purpose="${tagPurpose(tag)}">${escape(tag)}</span>`
).join('');

const guidelines = `
  <details class="section-card guide-card">
    <summary>
      <span class="summary-text">
        <span class="summary-title">Guidelines</span>
        <span class="summary-sub">Splits, warm-up &amp; form rules</span>
      </span>
      <span class="summary-right">
        <span class="count-pill">Guide</span>
        ${chevSvg}
      </span>
    </summary>
    <div class="card-body">
      <div class="dual-why-grid">
        <div class="why-pill-card tone-green">
          <span class="why-badge">Strength &amp; Form</span>
          <strong>Consistent progression</strong>
          <span>Repeat your chosen main moves to build reps and load cleanly. Keep every rep smooth and controlled.</span>
        </div>
        <div class="why-pill-card tone-amber">
          <span class="why-badge">Joint Comfort</span>
          <strong>Train pain-free</strong>
          <span>Warm up thoroughly before loading. Stop any move that causes sharp joint pain, swelling, or instability.</span>
        </div>
      </div>

      <ul class="guide-list">
        <li>
          <strong>1. Choose your split</strong>
          <span><strong>Push / Pull / Legs:</strong> 6 days/week (Mon–Sat: Pull / Push / Legs × 2, Sunday rest), automatically pre-selected by weekday. <strong>Upper / Lower:</strong> 4–5 sessions/week. <strong>Basic:</strong> 6-day alternating no-gym fallback (Basic Upper / Basic Lower) or a 1-for-1 substitute whenever you miss a gym day.</span>
        </li>
        <li>
          <strong>2. Follow the 3-phase flow</strong>
          <span>Every workout moves cleanly through <strong>Warm-up</strong>, <strong>Resistance</strong>, and <strong>Cool-down</strong> with start/finish photos and video demos.</span>
        </li>
        <li>
          <strong>3. Warm up before leg loading</strong>
          <span>${lowerWarmUp}</span>
        </li>
        <li>
          <strong>4. Rest and track consistency</strong>
          <span>${gymRest} Tick off Strength and Cardio in the Weekly tracker to build steady momentum.</span>
        </li>
      </ul>
    </div>
  </details>`;

function exerciseCard(card, extraTags = []) {
  const demo = demos[card.name];
  const allTags = [...new Set([...(card.tags || []), ...extraTags])];
  const photo = (suffix, caption) => {
    const start = suffix === 'start';
    const description = (caption || '')
      .replace(/^START POSITION$/i, '')
      .replace(/^FINISH \/ /i, '');
    return `
      <figure>
        <img src="${photoBase}${card.photo}-${suffix}.webp" loading="lazy" decoding="async"
          alt="${escape(card.name)} · ${suffix} position">
        <figcaption><strong>${start ? 'Start' : 'Finish'}</strong>${description ? ` · ${escape(description)}` : ''}</figcaption>
      </figure>`;
  };
  return `
    <article class="exercise-card"${demo ? ` data-video="${demo}"` : ''}>
      <div class="exercise-head">
        <h4 class="exercise-card-title">${escape(card.name)}</h4>
        <span class="dose-pill">${escape(card.dose)}</span>
      </div>
      ${allTags.length ? `<div class="exercise-badges">${badges(allTags)}</div>` : ''}
      <div class="exercise-photos">${photo('start', card.captions?.[0])}${photo('finish', card.captions?.[1])}</div>
      <p class="exercise-steps">${escape(card.form)}</p>
      ${card.cue ? `<p class="exercise-meta"><strong>Key cue:</strong> ${escape(card.cue)}</p>` : ''}
      ${card.avoid ? `<p class="exercise-meta is-avoid"><strong>Avoid:</strong> ${escape(card.avoid)}</p>` : ''}
      ${card.note ? `<p class="exercise-meta"><strong>Note:</strong> ${escape(card.note)}</p>` : ''}
      ${demo ? '<div class="exercise-demo"></div>' : ''}
    </article>`;
}

const groupTitles = {
  'Chest press': 'Chest',
  'Shoulder press': 'Shoulders',
  'Lateral delts': 'Side delts',
  'Vertical pull': 'Lats',
  'Horizontal row': 'Rows',
  'Rear delts and scapulae': 'Rear delts & shoulder blades',
  'Optional core and hinge': 'Core & hinge',
  'Upper push': 'Chest & shoulders',
  'Cardio and conditioning': 'Optional conditioning',
  'Low-impact conditioning': 'Optional conditioning'
};

function groupMarkup(group, primary) {
  if (!group) return '';
  const options = group.cards.map(id => cards[id]).filter(Boolean);
  if (primary) {
    const chosen = options.findIndex(card => card.name === primary);
    if (chosen > 0) options.unshift(...options.splice(chosen, 1));
  }
  const intro = group.intro.startsWith('Pick one approved option')
    ? 'Pick one exercise unless your plan says otherwise.'
    : group.intro;
  const content = `<p class="group-intro">${escape(intro)}</p><div class="exercise-list">${options.map(c => exerciseCard(c)).join('')}</div>`;
  if (group.phase === 'WARM-UP' || group.phase === 'COOL-DOWN') {
    return `<div class="exercise-slot">${content}</div>`;
  }
  return `<details class="nested-card exercise-group">
    <summary class="nested-summary">
      <span class="nested-title">${escape(groupTitles[group.title] ?? group.title)}</span>
      <span class="summary-right">
        <span class="flow-sub">${options.length} ${options.length === 1 ? 'move' : 'options'}</span>
        ${chevSvg}
      </span>
    </summary>
    <div class="nested-body">${content}</div>
  </details>`;
}

function workoutPhase(pillText, pillClass, flowClass, title, sub, content) {
  return `<details class="flow-block ${flowClass} exercise-phase">
    <summary class="flow-summary">
      <span class="flow-head">
        <span class="step-pill ${pillClass}">${pillText}</span>
        <h2>${title}</h2>
      </span>
      <span class="summary-right">
        <span class="flow-sub">${sub}</span>
        ${chevSvg}
      </span>
    </summary>
    <div class="flow-body">${content}</div>
  </details>`;
}

function filterGroupCards(group, allowed) {
  if (!group || !allowed) return group;
  return { ...group, cards: group.cards.filter(cardId => allowed.includes(cardId)) };
}

function sessionMarkup(id) {
  const session = sessions[id];
  const basic = id.startsWith('basic-');
  const groups = workouts[basic ? 'home' : id];
  const byPhase = (phase) => groups.filter((group) => group.phase === phase);
  const resistance = basic
    ? session.slots.map(([title, primary]) => groupMarkup(groups.find(group => group.title === title), primary))
    : byPhase('RESISTANCE').map(group => groupMarkup(group));
  const conditioning = (!basic || session.includeCardio)
    ? byPhase('CARDIO').map(group => groupMarkup(group))
    : [];

  const warmGroups = byPhase('WARM-UP').map(group => filterGroupCards(group, session.warmUpCards));
  const warmBody = `
    ${session.warmUpIntro ? `<p class="group-intro">${escape(session.warmUpIntro)}</p>` : ''}
    ${warmGroups.map(group => groupMarkup(group)).join('')}`;

  const resBody = `
    <p class="group-intro">${session.guidance}</p>
    <p class="group-rest">${basic ? homeRest : gymRest}</p>
    <div class="nested-stack">${[...resistance, ...conditioning].join('')}</div>`;

  const coolGroups = byPhase('COOL-DOWN').map(group => filterGroupCards(group, session.coolDownCards));
  const coolBody = coolGroups.map(group => groupMarkup(group)).join('');

  return [
    workoutPhase(id === 'legs' || id === 'lower' || id === 'basic-lower' ? '10 min' : '5–8 min', 'pill-warm', 'flow-warm', 'Warm-up', 'Mobility & prep', warmBody),
    workoutPhase('Main', 'pill-g1', 'flow-g1', 'Resistance', `${resistance.length} groups`, resBody),
    workoutPhase('5 min', 'pill-cool', 'flow-cool', 'Cool-down', 'Stretches & breath', coolBody),
  ].join('');
}

export function mountExercise(root, { onActivityChange = () => {} } = {}) {
  root.innerHTML = `${guidelines}
    <div id="tracker-slot"></div>
    <div id="activity-slot"></div>
    <div id="sleep-slot"></div>
    <div class="selector-card">
      <div class="split-tabs" role="group" aria-label="Choose training split"></div>
      <div class="session-tabs" role="tablist" aria-label="Choose workout session"></div>
      <div class="session-summary" id="session-banner">
        <div>
          <h1 id="session-title"></h1>
          <p id="session-sub"></p>
        </div>
      </div>
    </div>
    <div class="today-flow exercise-workout" role="tabpanel" id="exercise-session-panel"></div>`;

  mountTracker(root.querySelector('#tracker-slot'));
  mountActivityCard(root.querySelector('#activity-slot'), { onActivityChange });
  mountSleepCard(root.querySelector('#sleep-slot'));

  const splitControls = root.querySelector('.split-tabs');
  const sessionControls = root.querySelector('.session-tabs');
  const outlet = root.querySelector('.exercise-workout');
  const titleEl = root.querySelector('#session-title');
  const subEl = root.querySelector('#session-sub');

  let splitIndex = 0;
  let sessionId = defaultPplSession();

  splitControls.innerHTML = splits.map(({ title }, index) =>
    `<button type="button" class="split-btn" aria-pressed="${index === splitIndex}">${title}</button>`
  ).join('');

  function showSession() {
    const session = sessions[sessionId];
    for (const button of sessionControls.children) {
      const selected = button.dataset.session === sessionId;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    titleEl.textContent = session.label || session.title;
    subEl.textContent = session.sub || '';
    outlet.setAttribute('aria-labelledby', `session-${sessionId}`);
    outlet.innerHTML = sessionMarkup(sessionId);
    refreshDemos(outlet);
  }

  function showSplit() {
    [...splitControls.children].forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === splitIndex));
    });
    sessionControls.innerHTML = splits[splitIndex].sessions.map(session =>
      `<button type="button" class="day-tab" role="tab" id="session-${session}" aria-controls="exercise-session-panel" data-session="${session}">${sessions[session].tab || sessions[session].title}</button>`
    ).join('');
    showSession();
  }

  function stopDemos() {
    outlet.querySelectorAll('.exercise-demo iframe').forEach(frame => frame.remove());
  }

  function refreshDemos(scope) {
    for (const host of scope.querySelectorAll('.exercise-demo')) {
      if (host.closest('details:not([open])') || root.hidden) {
        host.replaceChildren();
        continue;
      }
      if (host.firstChild) continue;
      const card = host.closest('.exercise-card');
      const frame = document.createElement('iframe');
      frame.title = `${card.querySelector('.exercise-card-title').textContent} demonstration`;
      frame.loading = 'lazy';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.allowFullscreen = true;
      frame.src = `https://www.youtube.com/embed/${card.dataset.video}?playsinline=1&rel=0&modestbranding=1&controls=1`;
      host.append(frame);
    }
  }

  const controller = new AbortController();
  const options = { signal: controller.signal };
  splitControls.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const next = [...splitControls.children].indexOf(button);
    if (next === splitIndex) return;
    splitIndex = next;
    sessionId = next === 0 ? defaultPplSession() : splits[next].sessions[0];
    showSplit();
  }, options);

  sessionControls.addEventListener('click', (event) => {
    const next = event.target.closest('button')?.dataset.session;
    if (!next || next === sessionId) return;
    sessionId = next;
    showSession();
  }, options);

  outlet.addEventListener('toggle', event => {
    if (event.target.matches('.exercise-phase, .exercise-group')) refreshDemos(event.target);
  }, { ...options, capture: true });
  root.addEventListener('health:activate', () => refreshDemos(outlet), options);
  root.addEventListener('health:deactivate', stopDemos, options);
  showSplit();

  return () => {
    stopDemos();
    controller.abort();
    root.replaceChildren();
  };
}
