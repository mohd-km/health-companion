// Read-only Sleep Score card powered by the unified wearable ingestion adapter.
// Supports previewing normalized demo payloads (Android Health Connect, Google Health API,
// Apple HealthKit) as well as the muted '—' empty state when no sleep data is loaded.

import {
  buildDemoPayloads,
  deduplicateSleepRecords,
  normalizeWearablePayload,
  scoreBand
} from './adapters/wearable-sleep-adapter.js?v=1';

const MODE_KEY = 'hc-sleep-preview-mode-v1';

const SOURCES = [
  { id: 'health-connect', label: 'Health Connect' },
  { id: 'google-health', label: 'Google Health' },
  { id: 'apple-healthkit', label: 'Apple HealthKit' },
  { id: 'empty', label: 'No data' }
];

function formatDuration(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return '—';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

function formatClock(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '—';
  const hh = d.getUTCHours();
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 || 12;
  return `${h12}:${mm} ${suffix}`;
}

function shortWeekday(isoDate) {
  const [y, m, day] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, day, 12, 0, 0));
  return dt.toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' }).slice(0, 2);
}

function lastSevenDates() {
  const out = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(Date.now() - i * 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    out.push(`${y}-${m}-${day}`);
  }
  return out;
}

function bandLabel(band) {
  if (band === 'good') return 'Restorative';
  if (band === 'fair') return 'Moderate';
  if (band === 'low') return 'Low recovery';
  return 'Awaiting sync';
}

export function mountSleepCard(slotEl) {
  if (!slotEl) return () => {};

  const demoPayloads = buildDemoPayloads();
  let activeSource = 'health-connect';
  try {
    const saved = localStorage.getItem(MODE_KEY);
    if (saved && SOURCES.some(s => s.id === saved)) activeSource = saved;
  } catch {}

  slotEl.innerHTML = `
    <details class="section-card sleep-card" id="sleep-score-card" open>
      <summary>
        <span class="summary-text">
          <span class="summary-title">Sleep score</span>
          <span class="summary-sub" id="sleep-sub">Demo wearable data</span>
        </span>
        <span class="summary-right">
          <span class="count-pill" id="sleep-pill">—</span>
          <span class="chev" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </span>
      </summary>
      <div class="card-body sleep-body">
        <div class="sleep-source-bar" role="group" aria-label="Preview wearable sleep source">
          ${SOURCES.map(s => `<button type="button" class="sleep-src-btn" data-source="${s.id}" aria-pressed="${s.id === activeSource}">${s.label}</button>`).join('')}
        </div>

        <div class="sleep-hero" id="sleep-hero">
          <div class="sleep-score-badge band-empty" id="sleep-score-badge">
            <strong id="sleep-score-val">—</strong>
            <span>/ 100</span>
          </div>
          <div class="sleep-meta">
            <div class="sleep-meta-top">
              <strong id="sleep-duration">—</strong>
              <span class="sleep-band-tag band-empty" id="sleep-band-tag">Awaiting sync</span>
            </div>
            <p class="sleep-window" id="sleep-window">Bedtime – Wake: —</p>
            <p class="sleep-provider-line" id="sleep-provider-line">Read-only wearable summary</p>
          </div>
        </div>

        <div class="sleep-stages-block">
          <div class="sleep-stage-bar is-empty" id="sleep-stage-bar" role="img" aria-label="Sleep stage breakdown">
            <span class="stage-seg seg-deep" style="width:0%"></span>
            <span class="stage-seg seg-rem" style="width:0%"></span>
            <span class="stage-seg seg-light" style="width:0%"></span>
            <span class="stage-seg seg-awake" style="width:0%"></span>
          </div>
          <div class="sleep-stage-legend" id="sleep-stage-legend">
            <div class="stage-item"><i class="swatch-deep"></i><span>Deep</span><strong id="stage-deep">—</strong></div>
            <div class="stage-item"><i class="swatch-rem"></i><span>REM</span><strong id="stage-rem">—</strong></div>
            <div class="stage-item"><i class="swatch-light"></i><span>Light</span><strong id="stage-light">—</strong></div>
            <div class="stage-item"><i class="swatch-awake"></i><span>Awake</span><strong id="stage-awake">—</strong></div>
          </div>
        </div>

        <div class="sleep-vitals-grid">
          <div class="kpi-box sleep-kpi"><strong id="sleep-rhr">—</strong><span>Resting HR</span></div>
          <div class="kpi-box sleep-kpi"><strong id="sleep-spo2">—</strong><span>SpO2</span></div>
        </div>

        <div class="sleep-week-wrap">
          <div class="sleep-week-head">
            <span>Last 7 nights</span>
            <span id="sleep-week-avg">Avg: —</span>
          </div>
          <div class="sleep-week-strip" id="sleep-week-strip" aria-label="7-day sleep score strip"></div>
        </div>

        <p class="sleep-foot" id="sleep-foot"></p>
      </div>
    </details>
  `;

  const srcBtns = [...slotEl.querySelectorAll('.sleep-src-btn')];
  const subEl = slotEl.querySelector('#sleep-sub');
  const pillEl = slotEl.querySelector('#sleep-pill');
  const badgeEl = slotEl.querySelector('#sleep-score-badge');
  const scoreValEl = slotEl.querySelector('#sleep-score-val');
  const durationEl = slotEl.querySelector('#sleep-duration');
  const bandTagEl = slotEl.querySelector('#sleep-band-tag');
  const windowEl = slotEl.querySelector('#sleep-window');
  const providerEl = slotEl.querySelector('#sleep-provider-line');
  const stageBarEl = slotEl.querySelector('#sleep-stage-bar');
  const deepEl = slotEl.querySelector('#stage-deep');
  const remEl = slotEl.querySelector('#stage-rem');
  const lightEl = slotEl.querySelector('#stage-light');
  const awakeEl = slotEl.querySelector('#stage-awake');
  const rhrEl = slotEl.querySelector('#sleep-rhr');
  const spo2El = slotEl.querySelector('#sleep-spo2');
  const weekAvgEl = slotEl.querySelector('#sleep-week-avg');
  const weekStripEl = slotEl.querySelector('#sleep-week-strip');
  const footEl = slotEl.querySelector('#sleep-foot');

  function render() {
    for (const btn of srcBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.source === activeSource));
    }

    const records = activeSource === 'empty'
      ? []
      : deduplicateSleepRecords([], normalizeWearablePayload(demoPayloads[activeSource], activeSource));

    const latest = records[0] || null;
    const band = latest ? scoreBand(latest.score) : 'empty';
    const dates = lastSevenDates();
    const byDate = new Map(records.map(r => [r.date, r]));

    // Header pill & subtitle
    pillEl.className = `count-pill${band === 'good' ? ' pill-good' : band === 'fair' ? ' pill-warm-soft' : band === 'low' ? ' pill-limit' : ''}`;
    pillEl.textContent = latest ? `${latest.score} / 100` : '—';
    subEl.textContent = latest
      ? `${formatDuration(latest.durationMin)} · ${latest.providerLabel}`
      : 'No sleep data loaded';

    // Score badge & hero metadata
    badgeEl.className = `sleep-score-badge band-${band}`;
    scoreValEl.textContent = latest ? String(latest.score) : '—';
    durationEl.textContent = latest ? formatDuration(latest.durationMin) : '—';
    durationEl.classList.toggle('is-muted', !latest);

    bandTagEl.className = `sleep-band-tag band-${band}`;
    bandTagEl.textContent = bandLabel(band);

    windowEl.textContent = latest
      ? `${formatClock(latest.startTime)} – ${formatClock(latest.endTime)}`
      : 'Bedtime – Wake: —';
    providerEl.textContent = latest
      ? `Normalized from ${latest.providerLabel} (demo payload)`
      : 'Connect Android Health Connect, Google Health API, or Apple HealthKit';

    // 4-stage breakdown
    const segs = stageBarEl.querySelectorAll('.stage-seg');
    if (latest && latest.stagesPct) {
      const { deep, rem, light, awake } = latest.stagesPct;
      stageBarEl.classList.remove('is-empty');
      stageBarEl.setAttribute('aria-label', `Sleep stages: Deep ${deep}%, REM ${rem}%, Light ${light}%, Awake ${awake}%`);
      segs[0].style.width = `${deep}%`;
      segs[1].style.width = `${rem}%`;
      segs[2].style.width = `${light}%`;
      segs[3].style.width = `${awake}%`;
      deepEl.textContent = `${deep}%`;
      remEl.textContent = `${rem}%`;
      lightEl.textContent = `${light}%`;
      awakeEl.textContent = `${awake}%`;
    } else {
      stageBarEl.classList.add('is-empty');
      stageBarEl.setAttribute('aria-label', 'No sleep stage data loaded');
      segs.forEach(s => { s.style.width = '0%'; });
      deepEl.textContent = '—';
      remEl.textContent = '—';
      lightEl.textContent = '—';
      awakeEl.textContent = '—';
    }

    // Vitals
    rhrEl.textContent = latest?.vitals?.restingHrBpm != null ? `${latest.vitals.restingHrBpm} bpm` : '—';
    spo2El.textContent = latest?.vitals?.spo2Pct != null ? `${latest.vitals.spo2Pct}%` : '—';
    rhrEl.classList.toggle('is-muted', latest?.vitals?.restingHrBpm == null);
    spo2El.classList.toggle('is-muted', latest?.vitals?.spo2Pct == null);

    // 7-day mini strip
    const validScores = dates.map(d => byDate.get(d)?.score).filter(v => Number.isFinite(v));
    weekAvgEl.textContent = validScores.length
      ? `7d avg: ${Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length)}`
      : '7d avg: —';

    weekStripEl.innerHTML = dates.map(iso => {
      const rec = byDate.get(iso);
      const b = rec ? scoreBand(rec.score) : 'empty';
      const h = rec ? Math.max(18, Math.round((rec.score / 100) * 100)) : 18;
      return `
        <div class="sleep-day band-${b}" title="${iso}: ${rec ? `${rec.score}/100` : 'No data'}">
          <div class="sleep-day-bar-wrap"><span class="sleep-day-bar" style="height:${h}%"></span></div>
          <strong class="sleep-day-num">${rec ? rec.score : '—'}</strong>
          <span class="sleep-day-wk">${shortWeekday(iso)}</span>
        </div>`;
    }).join('');

    footEl.textContent = latest
      ? 'Read-only preview using anonymized sample data. Switch sources above to inspect all score bands or empty state.'
      : 'Empty state shown with muted placeholders (—) until a wearable sync delivers sleep sessions.';
  }

  for (const btn of srcBtns) {
    btn.addEventListener('click', () => {
      activeSource = btn.dataset.source;
      try { localStorage.setItem(MODE_KEY, activeSource); } catch {}
      render();
    });
  }

  render();
  return () => {};
}
