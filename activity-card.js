// Read-only Non-Sleep Wearable Activity & Vitals card.
// Displays steps, active/zone minutes, workouts, resting HR, and VO2 max
// with a 6-hour cache and provider demo switcher.

import {
  buildActivityDemoPayloads,
  createActivityCache,
  normalizeWearableActivityPayload,
} from './adapters/wearable-activity-adapter.js?v=1';

const MODE_KEY = 'hc-activity-preview-mode-v1';
const SOURCES = [
  { id: 'health-connect', label: 'Health Connect' },
  { id: 'google-health', label: 'Google Health' },
  { id: 'apple-healthkit', label: 'Apple HealthKit' },
  { id: 'empty', label: 'No data' },
];

export function mountActivityCard(slotEl, { onActivityChange = () => {} } = {}) {
  if (!slotEl) return () => {};

  const cache = createActivityCache();
  let activeSource = 'health-connect';
  try {
    const saved = localStorage.getItem(MODE_KEY);
    if (saved && SOURCES.some(s => s.id === saved)) activeSource = saved;
  } catch {}

  slotEl.innerHTML = `
    <details class="section-card activity-vitals-card" id="activity-vitals-card">
      <summary>
        <span class="summary-text">
          <span class="summary-title">Activity &amp; vitals</span>
          <span class="summary-sub" id="act-sub">Wearable activity · 6h cache</span>
        </span>
        <span class="summary-right">
          <span class="count-pill" id="act-pill">—</span>
          <span class="chev" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </span>
      </summary>
      <div class="card-body sleep-body">
        <div class="sleep-source-bar" role="group" aria-label="Preview wearable activity source">
          ${SOURCES.map(s => `<button type="button" class="sleep-src-btn" data-act-source="${s.id}" aria-pressed="${s.id === activeSource}">${s.label}</button>`).join('')}
        </div>

        <div class="act-metrics-grid">
          <div class="act-stat"><span class="act-stat-label">Steps</span><strong id="act-steps">—</strong></div>
          <div class="act-stat"><span class="act-stat-label">Active min</span><strong id="act-active">—</strong></div>
          <div class="act-stat"><span class="act-stat-label">Resting HR</span><strong id="act-rhr">—</strong></div>
          <div class="act-stat"><span class="act-stat-label">VO2 max</span><strong id="act-vo2">—</strong></div>
        </div>

        <div class="act-zones" id="act-zones">
          <span class="act-zone-chip">Fat burn: <strong id="act-z-fat">—</strong></span>
          <span class="act-zone-chip">Cardio: <strong id="act-z-cardio">—</strong></span>
          <span class="act-zone-chip">Peak: <strong id="act-z-peak">—</strong></span>
        </div>

        <ul class="act-workouts" id="act-workouts" aria-label="Logged workouts"></ul>
        <p class="act-cache-note" id="act-cache-note">6-hour wearable cache ready.</p>
      </div>
    </details>`;

  const subEl = slotEl.querySelector('#act-sub');
  const pillEl = slotEl.querySelector('#act-pill');
  const stepsEl = slotEl.querySelector('#act-steps');
  const activeEl = slotEl.querySelector('#act-active');
  const rhrEl = slotEl.querySelector('#act-rhr');
  const vo2El = slotEl.querySelector('#act-vo2');
  const zFatEl = slotEl.querySelector('#act-z-fat');
  const zCardioEl = slotEl.querySelector('#act-z-cardio');
  const zPeakEl = slotEl.querySelector('#act-z-peak');
  const workoutsEl = slotEl.querySelector('#act-workouts');
  const cacheNoteEl = slotEl.querySelector('#act-cache-note');
  const buttons = Array.from(slotEl.querySelectorAll('[data-act-source]'));

  async function renderSource(sourceId, force = false) {
    activeSource = sourceId;
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.actSource === activeSource));
    }

    const result = await cache.getOrFetch(
      `demo:${activeSource}`,
      () => {
        const payloads = buildActivityDemoPayloads();
        return normalizeWearableActivityPayload(payloads[activeSource]);
      },
      { force }
    );
    const rec = result.data;

    if (!rec) {
      subEl.textContent = 'No wearable activity synced';
      pillEl.textContent = '—';
      pillEl.className = 'count-pill';
      stepsEl.textContent = '—';
      activeEl.textContent = '—';
      rhrEl.textContent = '—';
      vo2El.textContent = '—';
      zFatEl.textContent = '—';
      zCardioEl.textContent = '—';
      zPeakEl.textContent = '—';
      workoutsEl.innerHTML = '<li class="act-workout-empty">No workouts recorded for this source.</li>';
      cacheNoteEl.textContent = 'Empty state preview · connect any wearable adapter to populate.';
      onActivityChange(null);
      return;
    }

    const sourceLabel = SOURCES.find(s => s.id === activeSource)?.label || rec.provider;
    subEl.textContent = `${sourceLabel} · ${rec.activityLevel} level`;
    pillEl.textContent = rec.steps != null ? `${rec.steps.toLocaleString('en')} steps` : 'Synced';
    pillEl.className = `count-pill ${rec.activityLevel === 'high' ? 'pill-good' : rec.activityLevel === 'medium' ? 'pill-info' : 'pill-warm-soft'}`;

    stepsEl.textContent = rec.steps != null ? rec.steps.toLocaleString('en') : '—';
    activeEl.textContent = rec.activeMinutes != null ? `${rec.activeMinutes} min` : '—';
    rhrEl.textContent = rec.vitals.restingHrBpm != null ? `${rec.vitals.restingHrBpm} bpm` : '—';
    vo2El.textContent = rec.vitals.vo2Max != null ? `${rec.vitals.vo2Max}` : '—';
    zFatEl.textContent = `${rec.zoneMinutes.fatBurn}m`;
    zCardioEl.textContent = `${rec.zoneMinutes.cardio}m`;
    zPeakEl.textContent = `${rec.zoneMinutes.peak}m`;

    if (rec.workouts.length) {
      workoutsEl.innerHTML = rec.workouts.map(w => `
        <li class="act-workout-item">
          <strong>${w.title}</strong>
          <span>${w.durationMinutes != null ? `${w.durationMinutes} min` : '—'}${w.avgHr != null ? ` · ${w.avgHr} bpm avg` : ''}${w.calories != null ? ` · ${w.calories} kcal` : ''}</span>
        </li>`).join('');
    } else {
      workoutsEl.innerHTML = '<li class="act-workout-empty">No workouts logged today.</li>';
    }

    cacheNoteEl.textContent = result.cached
      ? 'Served from 6-hour local cache.'
      : 'Freshly normalized · cached for 6 hours.';
    onActivityChange(rec);
  }

  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const next = btn.dataset.actSource;
      try { localStorage.setItem(MODE_KEY, next); } catch {}
      renderSource(next);
    });
  }

  renderSource(activeSource);
  return () => { slotEl.replaceChildren(); };
}
