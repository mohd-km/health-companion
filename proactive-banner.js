import { mealWindowAt, nutritionProfile, profileTime } from './nutrition-config.js';

import { activityBand, withoutStepCounts } from './health-guidance.js';

const BANNER_STORAGE_KEY = 'hc-proactive-banner-demo-v1';

export const PROACTIVE_STATES = Object.freeze(['auto', 'info', 'action', 'rest']);
export const PROACTIVE_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;

export function shouldEmitProactiveNudge({ lastSentAt = null, now = new Date(), cooldownMs = PROACTIVE_COOLDOWN_MS } = {}) {
  if (!lastSentAt) return true;
  const lastMs = typeof lastSentAt === 'number' ? lastSentAt : Date.parse(lastSentAt);
  const nowMs = now instanceof Date ? now.getTime() : Date.parse(now);
  if (!Number.isFinite(lastMs) || !Number.isFinite(nowMs)) return true;
  return (nowMs - lastMs) >= cooldownMs;
}

/**
 * Compute a normalized Proactive Health Banner state.
 * Works identically on the Node server (/api/proactive-banner) and in the browser.
 */
function computeProactiveBannerState({
  state = 'auto',
  now = new Date(),
  workoutLogged = false,
  activity = null,
  sleep = null,
  profile = nutritionProfile,
  medical = null,
  lastNudgeAt = null,
} = {}) {
  const normalizedState = PROACTIVE_STATES.includes(state) ? state : 'auto';
  const parts = profileTime(profile, now);
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    .indexOf(parts.find(part => part.type === 'weekday').value);
  const hour = Number(parts.find(part => part.type === 'hour').value);
  const planned = profile.workoutDays[day];
  const window = mealWindowAt(profile, now);
  const meal = window ? { label: window.label, advice: window.note || '' }
    : { label: 'Nutrition notes', advice: profile.guidance };
  const band = activityBand(activity?.steps);
  const activityText = band === 'unavailable' ? 'Activity data is still syncing.' : `Activity level is ${band}.`;
  const sleepScore = Number.isFinite(sleep?.score) ? Math.round(sleep.score) : null;
  const sleepText = sleepScore !== null ? ` Sleep score ${sleepScore}.` : '';
  const nudgeReady = shouldEmitProactiveNudge({ lastSentAt: lastNudgeAt, now });
  const channel = 'health';
  const guidance = [
    {
      topic: 'Exercise',
      title: workoutLogged ? 'Workout logged' : normalizedState === 'rest' ? 'Recovery day' : planned || 'Daily movement',
      detail: `${activityText}${sleepText}`,
      target: 'exercise',
    },
    { topic: 'Diet', title: meal.label, detail: meal.advice || 'Open Diet to review your nutrition and hydration notes.', target: 'diet' },
  ];
  if (medical?.open === true && typeof medical.detail === 'string' && medical.detail.trim()) {
    guidance.push({ topic: 'Medical', title: medical.title || 'Open follow-up', detail: medical.detail });
  }
  for (const row of guidance) {
    row.title = withoutStepCounts(row.title);
    row.detail = withoutStepCounts(row.detail);
  }
  const updatedAt = now.toISOString();

  if (normalizedState === 'rest') {
    return {
      mode: 'info',
      state: 'rest',
      tone: 'good',
      channel,
      cooldownMs: PROACTIVE_COOLDOWN_MS,
      nudgeReady,
      snapshot: { activityBand: band, sleepScore },
      kicker: 'Proactive check-in · Info',
      title: 'Recovery day · light walking and mobility',
      detail: `${meal.label}: ${meal.advice} ${activityText}${sleepText}`,
      action: { label: 'Diet guide', type: 'guide', target: 'diet' },
      updatedAt, guidance,
    };
  }

  if (normalizedState === 'action') {
    return {
      mode: 'action',
      state: 'action',
      tone: 'caution',
      channel,
      cooldownMs: PROACTIVE_COOLDOWN_MS,
      nudgeReady,
      snapshot: { activityBand: band, sleepScore },
      kicker: 'Proactive check-in · Action',
      title: `${planned || 'Strength session'} pending today`,
      detail: `Log a workout when you are ready. ${meal.label}: ${meal.advice}${sleepText}`,
      action: { label: 'Start workout', type: 'tab', target: 'exercise' },
      secondaryAction: { label: 'Open Diet', type: 'tab', target: 'diet' },
      updatedAt, guidance,
    };
  }

  if (normalizedState === 'info') {
    return {
      mode: 'info',
      state: 'info',
      tone: 'info',
      channel,
      cooldownMs: PROACTIVE_COOLDOWN_MS,
      nudgeReady,
      snapshot: { activityBand: band, sleepScore },
      kicker: 'Proactive check-in · Info',
      title: `On track · ${planned || 'Active recovery'} and ${meal.label.toLowerCase()}`,
      detail: `${meal.advice} ${activityText}${sleepText}`,
      action: { label: 'Exercise guide', type: 'guide', target: 'exercise' },
      updatedAt, guidance,
    };
  }

  // Auto mode: switches between 'action' and 'info' based on time of day & workout check-in.
  if (planned && !workoutLogged && Number.isInteger(profile.workoutReminderHour) && hour >= profile.workoutReminderHour) {
    return {
      mode: 'action',
      state: 'auto',
      tone: 'caution',
      channel,
      cooldownMs: PROACTIVE_COOLDOWN_MS,
      nudgeReady,
      snapshot: { activityBand: band, sleepScore },
      kicker: 'Proactive check-in · Action',
      title: `${planned} still open today`,
      detail: `Open Exercise to record your session. ${meal.label}: ${meal.advice}${sleepText}`,
      action: { label: 'Start workout', type: 'tab', target: 'exercise' },
      secondaryAction: { label: 'Diet guide', type: 'guide', target: 'diet' },
      updatedAt, guidance,
    };
  }

  return {
    mode: 'info',
    state: 'auto',
    tone: workoutLogged ? 'good' : 'info',
    channel,
    cooldownMs: PROACTIVE_COOLDOWN_MS,
    nudgeReady,
    snapshot: { activityBand: band, sleepScore },
    kicker: workoutLogged ? 'Proactive check-in · Done' : 'Proactive check-in · Info',
    title: workoutLogged
      ? `${planned || 'Workout'} logged · ${meal.label}`
      : `Today: ${planned ? planned + ' · ' : ''}${meal.label}`,
    detail: `${meal.advice} ${activityText}${sleepText}`,
    action: { label: workoutLogged ? 'Diet guide' : 'Start workout', type: workoutLogged ? 'guide' : 'tab', target: workoutLogged ? 'diet' : 'exercise' },
    updatedAt, guidance,
  };
}

export function buildProactiveBannerState(options) {
  const banner = computeProactiveBannerState(options);
  return { ...banner, title: withoutStepCounts(banner.title), detail: withoutStepCounts(banner.detail) };
}

export function mountProactiveBanner(host, {
  apiUrl = '/api/proactive-banner',
  useApi = true,
  onNavigateTab = () => {},
  onOpenGuide = () => {},
  demoMedical = null,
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
          <h2 class="proactive-banner-title" id="proactive-banner-title">What to Do</h2>
          <p class="proactive-banner-detail" id="proactive-banner-detail"></p>
          <div id="proactive-banner-guidance" class="guide-list"></div>
        </div>
        <div class="proactive-banner-actions">
          <button type="button" class="proactive-cta" id="proactive-banner-cta" hidden></button>
          <button type="button" class="proactive-dismiss" id="proactive-banner-dismiss" hidden>Dismiss</button>
        </div>
      </div>
      <dialog class="guidelines-dialog" aria-labelledby="guidance-title">
        <form method="dialog"><button type="submit" aria-label="Close guidance">Close</button></form>
        <h2 id="guidance-title"></h2>
        <p id="guidance-detail"></p>
        <button type="button" class="proactive-cta" id="guidance-link" hidden></button>
      </dialog>
    </section>`;

  const section = host.querySelector('#proactive-banner');
  const kickerEl = host.querySelector('#proactive-banner-kicker');
  const titleEl = host.querySelector('#proactive-banner-title');
  const detailEl = host.querySelector('#proactive-banner-detail');
  const ctaEl = host.querySelector('#proactive-banner-cta');
  const guidanceEl = host.querySelector('#proactive-banner-guidance');
  const dialog = host.querySelector('dialog');
  const guidanceLink = host.querySelector('#guidance-link');
  const dismissEl = host.querySelector('#proactive-banner-dismiss');
  const stateButtons = Array.from(host.querySelectorAll('[data-banner-state]'));
  let currentData = null;

  function applyState(data) {
    currentData = data;
    section.hidden = dismissed;
    section.dataset.mode = data.mode;
    section.dataset.tone = data.tone;
    kickerEl.textContent = data.kicker;
    titleEl.textContent = 'What to Do';
    detailEl.textContent = withoutStepCounts([data.title, data.detail].filter(Boolean).join('. '));
    guidanceEl.replaceChildren(...(data.guidance || []).map(row => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'proactive-cta';
      button.textContent = withoutStepCounts(`${row.topic} · ${row.title}`);
      button.addEventListener('click', () => {
        host.querySelector('#guidance-title').textContent = withoutStepCounts(row.topic);
        host.querySelector('#guidance-detail').textContent = withoutStepCounts(row.detail);
        const target = row.target === 'diet' || row.target === 'exercise' ? row.target : null;
        guidanceLink.hidden = !target;
        guidanceLink.textContent = target ? `Open ${row.topic}` : '';
        guidanceLink.onclick = () => {
          dialog.close();
          if (target) onOpenGuide(target);
        };
        dialog.showModal();
      });
      return button;
    }));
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
      medical: demoState === 'rest' ? demoMedical : null,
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
