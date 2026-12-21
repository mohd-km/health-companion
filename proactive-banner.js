// Proactive Health Banner replacing static "What to Do".
// Supports two primary modes ('info' and 'action') plus a compact demo state switcher
// so users can preview live states locally or in the static showcase without a backend.

const BANNER_STORAGE_KEY = 'hc-proactive-banner-demo-v1';

export const PROACTIVE_STATES = Object.freeze(['auto', 'info', 'action', 'rest']);

function plannedLabelForDay(date) {
  const day = date.getDay();
  if (day === 0) return null;
  if (day === 1 || day === 4) return 'Pull day';
  if (day === 2 || day === 5) return 'Push day';
  return 'Leg day';
}

function mealWindowSummary(date) {
  const mins = date.getHours() * 60 + date.getMinutes();
  if (mins < 8 * 60) return { label: 'Pre-breakfast', advice: 'Hydrate first and warm up before training.' };
  if (mins < 10 * 60 + 30) return { label: 'Breakfast window', advice: 'Pair protein with fibre and complex carbs.' };
  if (mins < 13 * 60) return { label: 'Mid-morning', advice: 'Sip water and keep snacks light until lunch.' };
  if (mins < 15 * 60) return { label: 'Lunch window', advice: 'Half vegetables, a quarter protein, a quarter starch.' };
  if (mins < 17 * 60) return { label: 'Post-lunch window', advice: 'A 10-minute walk after lunch steadies energy.' };
  if (mins < 19 * 60) return { label: 'Afternoon window', advice: 'Hydrate and prep for an early balanced dinner.' };
  if (mins < 21 * 60) return { label: 'Dinner window', advice: 'Finish dinner 2 to 3 hours before sleep.' };
  return { label: 'Overnight fast', advice: 'Water if thirsty and skip late snacks until breakfast.' };
}

/**
 * Compute a normalized Proactive Health Banner state.
 * Works identically on the Node server (/api/proactive-banner) and in the browser.
 */
export function buildProactiveBannerState({
  state = 'auto',
  now = new Date(),
  workoutLogged = false,
  activity = null,
} = {}) {
  const normalizedState = PROACTIVE_STATES.includes(state) ? state : 'auto';
  const planned = plannedLabelForDay(now);
  const meal = mealWindowSummary(now);
  const stepsText = activity?.steps != null ? `${activity.steps.toLocaleString('en')} steps` : 'activity syncing';
  const updatedAt = now.toISOString();

  if (normalizedState === 'rest' || (normalizedState === 'auto' && !planned)) {
    return {
      mode: 'info',
      state: 'rest',
      tone: 'good',
      kicker: 'Proactive check-in · Info',
      title: 'Recovery day · light walking and mobility',
      detail: `${meal.label}: ${meal.advice} Current reading: ${stepsText}.`,
      action: { label: 'Diet guide', type: 'guide', target: 'diet' },
      updatedAt,
    };
  }

  if (normalizedState === 'action') {
    return {
      mode: 'action',
      state: 'action',
      tone: 'caution',
      kicker: 'Proactive check-in · Action',
      title: `${planned || 'Strength session'} pending today`,
      detail: `Log your workout or start a 20-minute session now. ${meal.label}: ${meal.advice}`,
      action: { label: 'Start workout', type: 'tab', target: 'exercise' },
      secondaryAction: { label: 'Open Diet', type: 'tab', target: 'diet' },
      updatedAt,
    };
  }

  if (normalizedState === 'info') {
    return {
      mode: 'info',
      state: 'info',
      tone: 'info',
      kicker: 'Proactive check-in · Info',
      title: `On track · ${planned || 'Active recovery'} and ${meal.label.toLowerCase()}`,
      detail: `${meal.advice} Wearable summary: ${stepsText}.`,
      action: { label: 'Exercise guide', type: 'guide', target: 'exercise' },
      updatedAt,
    };
  }

  // Auto mode: switches between 'action' and 'info' based on time of day & workout check-in.
  const hour = now.getHours();
  if (!workoutLogged && hour >= 16) {
    return {
      mode: 'action',
      state: 'auto',
      tone: 'caution',
      kicker: 'Proactive check-in · Action',
      title: `${planned} still open today`,
      detail: `A focused 20-minute session keeps your weekly streak alive. ${meal.label}: ${meal.advice}`,
      action: { label: 'Start workout', type: 'tab', target: 'exercise' },
      secondaryAction: { label: 'Diet guide', type: 'guide', target: 'diet' },
      updatedAt,
    };
  }

  return {
    mode: 'info',
    state: 'auto',
    tone: workoutLogged ? 'good' : 'info',
    kicker: workoutLogged ? 'Proactive check-in · Done' : 'Proactive check-in · Info',
    title: workoutLogged
      ? `${planned} logged · ${meal.label}`
      : `Today: ${planned} · ${meal.label}`,
    detail: `${meal.advice} Wearable summary: ${stepsText}.`,
    action: { label: workoutLogged ? 'Diet guide' : 'Start workout', type: workoutLogged ? 'guide' : 'tab', target: workoutLogged ? 'diet' : 'exercise' },
    updatedAt,
  };
}

export function mountProactiveBanner(host, {
  apiUrl = '/api/proactive-banner',
  useApi = true,
  onNavigateTab = () => {},
  onOpenGuide = () => {},
} = {}) {
  if (!host) return { setActivity() {}, refresh() {} };

  let demoState = 'auto';
  try {
    const saved = localStorage.getItem(BANNER_STORAGE_KEY);
    if (saved && PROACTIVE_STATES.includes(saved)) demoState = saved;
  } catch {}

  let latestActivity = null;
  let dismissed = false;

  host.innerHTML = `
    <section class="section-card proactive-banner" id="proactive-banner" data-mode="info" data-tone="info" aria-labelledby="proactive-banner-title">
      <div class="proactive-banner-top">
        <div class="proactive-banner-meta">
          <span class="proactive-dot" aria-hidden="true"></span>
          <span class="proactive-kicker" id="proactive-banner-kicker">Proactive check-in</span>
        </div>
        <div class="proactive-switcher" role="group" aria-label="Proactive banner preview state">
          ${PROACTIVE_STATES.map(s => `<button type="button" class="proactive-state-btn" data-banner-state="${s}" aria-pressed="${s === demoState}">${s.charAt(0).toUpperCase() + s.slice(1)}</button>`).join('')}
        </div>
      </div>
      <div class="proactive-banner-body">
        <div class="proactive-banner-copy">
          <h2 class="proactive-banner-title" id="proactive-banner-title">Loading daily check-in…</h2>
          <p class="proactive-banner-detail" id="proactive-banner-detail"></p>
        </div>
        <div class="proactive-banner-actions">
          <button type="button" class="proactive-cta" id="proactive-banner-cta" hidden></button>
          <button type="button" class="proactive-dismiss" id="proactive-banner-dismiss" hidden>Dismiss</button>
        </div>
      </div>
    </section>`;

  const section = host.querySelector('#proactive-banner');
  const kickerEl = host.querySelector('#proactive-banner-kicker');
  const titleEl = host.querySelector('#proactive-banner-title');
  const detailEl = host.querySelector('#proactive-banner-detail');
  const ctaEl = host.querySelector('#proactive-banner-cta');
  const dismissEl = host.querySelector('#proactive-banner-dismiss');
  const stateButtons = Array.from(host.querySelectorAll('[data-banner-state]'));
  let currentData = null;

  function applyState(data) {
    currentData = data;
    section.hidden = dismissed;
    section.dataset.mode = data.mode;
    section.dataset.tone = data.tone;
    kickerEl.textContent = data.kicker;
    titleEl.textContent = data.title;
    detailEl.textContent = data.detail;
    if (data.action) {
      ctaEl.hidden = false;
      ctaEl.textContent = data.action.label;
    } else {
      ctaEl.hidden = true;
    }
    dismissEl.hidden = data.mode !== 'action';
    for (const btn of stateButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.bannerState === demoState));
    }
  }

  async function refresh() {
    const localFallback = () => buildProactiveBannerState({
      state: demoState,
      now: new Date(),
      activity: latestActivity,
    });

    if (!useApi) {
      applyState(localFallback());
      return;
    }
    try {
      const url = `${apiUrl}?state=${encodeURIComponent(demoState)}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('Banner API unavailable');
      const data = await res.json();
      if (!data || typeof data.title !== 'string') throw new Error('Invalid banner payload');
      applyState(data);
    } catch {
      applyState(localFallback());
    }
  }

  for (const btn of stateButtons) {
    btn.addEventListener('click', () => {
      demoState = btn.dataset.bannerState;
      dismissed = false;
      try { localStorage.setItem(BANNER_STORAGE_KEY, demoState); } catch {}
      refresh();
    });
  }

  ctaEl.addEventListener('click', () => {
    const act = currentData?.action;
    if (!act) return;
    if (act.type === 'guide') onOpenGuide(act.target || 'exercise');
    else if (act.type === 'tab') onNavigateTab(act.target || 'exercise');
  });

  dismissEl.addEventListener('click', () => {
    demoState = 'info';
    try { localStorage.setItem(BANNER_STORAGE_KEY, demoState); } catch {}
    refresh();
  });

  refresh();

  return {
    refresh,
    setActivity(activity) {
      latestActivity = activity;
      refresh();
    },
  };
}
