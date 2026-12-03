import { balance, cards, workouts } from './exercise-data.js?v=1';
import { demos } from './exercise-demos.js?v=2';

const photoBase = new URL('./assets/exercise/', import.meta.url).href;

// Exactly 3 training splits (Push/Pull removed; Daily Balance integrated into Legs, Lower, and Home)
const splits = [
  { title: 'Push / Pull / Legs', short: 'PPL', sessions: ['push', 'pull', 'legs'] },
  { title: 'Upper / Lower', short: 'Upper / Lower', sessions: ['upper', 'lower'] },
  { title: 'Home workout', short: 'Home', sessions: ['home-a', 'home-b'] },
];

const kneeFeedback = 'Stop for knee pain above 3/10, swelling, locking or giving way. Check again that evening and the next morning. If worse than baseline, let it settle and reduce load, depth or reps.';
const sportRule = 'Basketball, badminton, cutting, jumping and pivoting await sports physio clearance.';
const lowerWarmUp = 'Complete all 10 minutes before leg loading. Use low-impact movement, approved knee range and unloaded rehearsals of your planned squat, hinge or calf raise.';
const gymRest = 'Rest 90–120 seconds between gym resistance sets. The dose on each card reflects the integrated gym & ACL recovery manuals.';
const homeRest = 'Start with 1–2 sets per move where the card lists reps only. Leave 2–3 smooth reps in reserve. Rest 90–120 seconds after harder work and 60–90 seconds after smaller moves.';

const sessions = {
  push: {
    tab: 'Push',
    title: 'Push day',
    sub: 'Chest · Shoulders · Side delts · Triceps',
    guidance: 'Keep one chest press and one shoulder press as your main choices. Pick one lateral-delt option and one triceps option.',
    includeBalance: false,
  },
  pull: {
    tab: 'Pull',
    title: 'Pull day',
    sub: 'Lats · Rows · Rear delts · Biceps',
    guidance: 'Pick one vertical pull and one horizontal row, then one rear-delt or shoulder-blade exercise and one curl.',
    includeBalance: false,
  },
  legs: {
    tab: 'Legs',
    title: 'Leg day',
    sub: 'Quads · Hamstrings · Single-leg · ACL & Balance',
    guidance: 'Pick one approved quad option and one single-leg option if programmed. Across two Leg days, rotate the hinge and curl as your physio plan allows.',
    includeBalance: true,
  },
  upper: {
    tab: 'Upper',
    title: 'Upper body',
    sub: 'Chest · Rows · Lats · Shoulders · Arms',
    guidance: 'Keep one chest press and one row as your main choices. Pick one vertical pull and one shoulder press, then one or two arm or shoulder moves.',
    includeBalance: false,
  },
  lower: {
    tab: 'Lower',
    title: 'Lower body',
    sub: 'Quads · Hinge · Hamstrings · ACL & Balance',
    guidance: 'Repeat an approved quad, hinge and hamstring choice. Add one approved single-leg option and one calf exercise if planned.',
    includeBalance: true,
  },
  'home-a': {
    tab: 'Home A',
    title: 'Home A',
    label: 'Home A · Push, Squat & Balance',
    sub: 'Push-up · Upper back · Quads · Biceps · Core · ACL & Balance',
    guidance: 'Pick a push-up, prone W-to-Y reach, biceps curl, an approved knee-dominant option and dead bug.',
    includeBalance: true,
    slots: [
      ['Upper push', 'Wall push-up'],
      ['Back and shoulder blades', 'Prone W-to-Y reach'],
      ['Knee-dominant and quads', 'Shallow squat'],
      ['Arms and shoulders', 'Self-resisted biceps curl'],
      ['Core', 'Dead bug'],
    ],
  },
  'home-b': {
    tab: 'Home B',
    title: 'Home B',
    label: 'Home B · Back, Hips & Balance',
    sub: 'Push-up · Rows · Glutes/Hinge · Calves · Core · ACL & Balance',
    guidance: 'Pick a push-up, a supported row or prone pull-down, a bridge or hinge, a calf raise and side plank.',
    includeBalance: true,
    slots: [
      ['Upper push', 'Wall push-up'],
      ['Back and shoulder blades', 'Counter-supported dumbbell row'],
      ['Hip hinge and hamstrings', 'Two-leg glute bridge'],
      ['Calves and ankles', 'Wall-supported calf raise'],
      ['Core', 'Side plank'],
      ['Single-leg and hip choices'],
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
        <span class="summary-sub">Splits, ACL knee rules &amp; posture</span>
      </span>
      <span class="summary-right">
        <span class="count-pill">Guide</span>
        ${chevSvg}
      </span>
    </summary>
    <div class="card-body">
      <div class="dual-why-grid">
        <div class="why-pill-card tone-green">
          <span class="why-badge">Strength &amp; Posture</span>
          <strong>Consistent progression</strong>
          <span>Repeat your chosen main moves to build reps and load cleanly. Use Posture drills in warm-up and cool-down.</span>
        </div>
        <div class="why-pill-card tone-amber">
          <span class="why-badge">ACL &amp; Daily Balance</span>
          <strong>24-hour knee check</strong>
          <span>Heel down, knee over 2nd–3rd toe, controlled depth. Stop for pain &gt;3/10, swelling, locking or giving way.</span>
        </div>
      </div>

      <ul class="guide-list">
        <li>
          <strong>1. Choose your split</strong>
          <span><strong>Push / Pull / Legs:</strong> up to 6 sessions/week. <strong>Upper / Lower:</strong> 4–5 sessions/week. <strong>Home workout:</strong> 2–3 nonconsecutive days (Home A / Home B).</span>
        </li>
        <li>
          <strong>2. ACL recovery &amp; Daily Balance built in</strong>
          <span>All ACL recovery and Daily Balance exercises (3–5 min total on both sides near a fixed counter) are incorporated directly into Leg day, Lower body, and Home sessions with clear tags.</span>
        </li>
        <li>
          <strong>3. Protect the recovering knee</strong>
          <span>${lowerWarmUp} ${kneeFeedback}</span>
        </li>
        <li>
          <strong>4. Return to sport</strong>
          <span>${sportRule}</span>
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
  const hasAcl = options.some(c => (c.tags || []).includes('ACL RECOVERY'));
  const intro = group.intro.startsWith('Pick one approved option')
    ? 'Pick one approved exercise unless your plan says otherwise.'
    : group.intro;
  const content = `<p class="group-intro">${escape(intro)}</p><div class="exercise-list">${options.map(c => exerciseCard(c)).join('')}</div>`;
  if (group.phase === 'WARM-UP' || group.phase === 'COOL-DOWN') {
    return `<div class="exercise-slot">${content}</div>`;
  }
  return `<details class="nested-card exercise-group">
    <summary class="nested-summary">
      <span class="nested-title">${escape(groupTitles[group.title] ?? group.title)}</span>
      <span class="summary-right">
        ${hasAcl ? '<span class="mini-acl-pill">ACL</span>' : ''}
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

function balancePhaseMarkup() {
  const body = `
    <p class="group-intro">Practise for <strong>3–5 minutes total</strong> on both sides near a fixed counter. Advance one level at a time with your physio.</p>
    <div class="exercise-list">
      ${balance.map(card => exerciseCard(card, ['DAILY BALANCE', 'ACL RECOVERY'])).join('')}
    </div>
    <div class="callout-inline">
      <strong>24-hour knee check</strong>
      <p>${kneeFeedback} ${sportRule}</p>
    </div>`;
  return workoutPhase('3–5 min', 'pill-g2', 'flow-g2', 'Balance & ACL', '4 progressions', body);
}

function sessionMarkup(id) {
  const session = sessions[id];
  const home = id.startsWith('home-');
  const groups = workouts[home ? 'home' : id];
  const byPhase = (phase) => groups.filter((group) => group.phase === phase);
  const resistance = home
    ? session.slots.map(([title, primary]) => groupMarkup(groups.find(group => group.title === title), primary))
    : byPhase('RESISTANCE').map(group => groupMarkup(group));
  const conditioning = byPhase('CARDIO').map(group => groupMarkup(group));

  const warmBody = `
    ${home ? '<p class="group-intro">Walk on level ground for 4 minutes and march low for 2 minutes. Spend 1 minute each on forward toe taps, heel digs, supported calf raises and shallow squat rehearsals. Add upper-body mobility and approved knee prep.</p>' : ''}
    ${byPhase('WARM-UP').map(group => groupMarkup(group)).join('')}`;

  const resBody = `
    <p class="group-intro">${session.guidance}</p>
    <p class="group-rest">${home ? homeRest : gymRest}</p>
    <div class="nested-stack">${[...resistance, ...conditioning].join('')}</div>`;

  const coolBody = byPhase('COOL-DOWN').map(group => groupMarkup(group)).join('');

  return [
    workoutPhase(home || id === 'legs' || id === 'lower' ? '10 min' : '5–8 min', 'pill-warm', 'flow-warm', 'Warm-up', 'Mobility & prep', warmBody),
    workoutPhase('Main', 'pill-g1', 'flow-g1', 'Resistance', `${resistance.length} groups`, resBody),
    session.includeBalance ? balancePhaseMarkup() : '',
    workoutPhase('5 min', 'pill-cool', 'flow-cool', 'Cool-down', 'Stretches & breath', coolBody),
  ].join('');
}

export function mountExercise(root) {
  root.innerHTML = `${guidelines}
    <div class="selector-card">
      <div class="split-tabs" role="group" aria-label="Choose training split"></div>
      <div class="session-tabs" role="tablist" aria-label="Choose workout session"></div>
      <div class="session-summary" id="session-banner">
        <div>
          <h1 id="session-title"></h1>
          <p id="session-sub"></p>
        </div>
        <span class="time-badge" id="session-badge"></span>
      </div>
    </div>
    <div class="today-flow exercise-workout" role="tabpanel" id="exercise-session-panel"></div>`;

  const splitControls = root.querySelector('.split-tabs');
  const sessionControls = root.querySelector('.session-tabs');
  const outlet = root.querySelector('.exercise-workout');
  const titleEl = root.querySelector('#session-title');
  const subEl = root.querySelector('#session-sub');
  const badgeEl = root.querySelector('#session-badge');

  let splitIndex = 0;
  let sessionId = splits[0].sessions[0];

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
    badgeEl.textContent = session.includeBalance ? 'ACL + Balance' : 'Gym manual';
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
    sessionId = splits[next].sessions[0];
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
