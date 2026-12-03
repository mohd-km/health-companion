// Open-source Health Companion — Weekly Strength & Cardio Tracker + Health Stats Dashboard (local-first)

const TRACKER_KEY = 'hc-tracker-v1';

function localDateStr(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isoToUtc(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 6, 0, 0));
}

function addDays(iso, n) {
  return new Date(isoToUtc(iso).getTime() + n * 86400000).toISOString().slice(0, 10);
}

function isSun(iso) {
  return isoToUtc(iso).getUTCDay() === 0;
}

function prevWorkDay(iso) {
  let d = addDays(iso, -1);
  while (isSun(d)) d = addDays(d, -1);
  return d;
}

function formatReadableDate(iso) {
  return isoToUtc(iso).toLocaleDateString(undefined, {
    weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC'
  });
}

function dayMeta(iso) {
  const dt = isoToUtc(iso);
  return {
    wk: dt.toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' }).slice(0, 2),
    num: dt.getUTCDate()
  };
}

function getMonToSatThisWeek() {
  const todayIso = localDateStr(0);
  const todayUtc = isoToUtc(todayIso);
  const dow = todayUtc.getUTCDay();
  const offsetToMon = dow === 0 ? -6 : 1 - dow;
  return Array.from({ length: 6 }, (_, i) =>
    new Date(todayUtc.getTime() + (offsetToMon + i) * 86400000).toISOString().slice(0, 10)
  );
}

function runEndingAt(set, iso, skipSundays) {
  let n = 0;
  let cur = iso;
  while (set.has(cur)) {
    n += 1;
    cur = skipSundays ? prevWorkDay(cur) : addDays(cur, -1);
  }
  return n;
}

function computeStreak(set, skipSundays = true) {
  const today = localDateStr(0);
  const prev = skipSundays ? prevWorkDay(today) : addDays(today, -1);
  const anchor = set.has(today) ? today : prev;
  const current = runEndingAt(set, anchor, skipSundays);
  let best = 0;
  let run = 0;
  let last = null;
  [...set].filter(d => !skipSundays || !isSun(d)).sort().forEach(d => {
    const expectedPrev = skipSundays ? prevWorkDay(d) : addDays(d, -1);
    run = last && expectedPrev === last ? run + 1 : 1;
    best = Math.max(best, run);
    last = d;
  });
  return { current, best };
}

function buildSeedState() {
  // Seed a realistic 3-week demo history on first visit so streaks, 6-week chart, and calendar are immediately interactive
  const days = [];
  const stepsDays = [];
  const today = localDateStr(0);
  for (let offset = 1; offset <= 24; offset++) {
    const iso = addDays(today, -offset);
    if (!isSun(iso) && (offset <= 4 || offset % 4 !== 0)) days.push(iso);
    if (offset <= 5 || offset % 3 !== 0) stepsDays.push(iso);
  }
  return { days: days.sort(), stepsDays: stepsDays.sort() };
}

export function mountTracker(slotEl) {
  if (!slotEl) return () => {};

  let completedDays = new Set();
  let stepsDays = new Set();

  try {
    const raw = localStorage.getItem(TRACKER_KEY);
    const saved = raw ? JSON.parse(raw) : buildSeedState();
    if (Array.isArray(saved.days)) saved.days.forEach(d => completedDays.add(d));
    if (Array.isArray(saved.stepsDays)) saved.stepsDays.forEach(d => stepsDays.add(d));
    if (!raw) {
      localStorage.setItem(TRACKER_KEY, JSON.stringify({
        days: [...completedDays].sort(),
        stepsDays: [...stepsDays].sort()
      }));
    }
  } catch {
    const seed = buildSeedState();
    seed.days.forEach(d => completedDays.add(d));
    seed.stepsDays.forEach(d => stepsDays.add(d));
  }

  function saveLocal() {
    try {
      localStorage.setItem(TRACKER_KEY, JSON.stringify({
        days: [...completedDays].sort(),
        stepsDays: [...stepsDays].sort()
      }));
    } catch {}
  }

  slotEl.innerHTML = `
    <details class="section-card tracker-card" id="daily-tracker" open>
      <summary>
        <span class="summary-text">
          <span class="summary-title">Weekly tracker</span>
          <span class="summary-sub" id="tracker-sub">Strength &amp; Cardio</span>
        </span>
        <span class="summary-right">
          <span class="count-pill" id="tracker-pill">0 / 2 today</span>
          <span class="chev" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </span>
      </summary>
      <div class="card-body tracker-body">
        <button type="button" class="refresh-btn refresh-inline refresh-in-tracker" id="exercise-refresh">
          <svg class="refresh-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
          <span>Refresh for latest exercises</span>
        </button>

        <div class="dual-ticks">
          <button type="button" class="tick-btn" id="strength-toggle" aria-pressed="false">
            <span class="today-check" aria-hidden="true">
              <svg viewBox="0 0 18 18" width="17" height="17" fill="none"><path d="M4 9.5l3.5 3.5L14 5.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
            <span class="today-copy">
              <strong id="strength-label">Strength</strong>
              <small id="strength-sub">Workout / 20 min</small>
            </span>
          </button>

          <button type="button" class="tick-btn tick-steps" id="steps-toggle" aria-pressed="false">
            <span class="today-check" aria-hidden="true">
              <svg viewBox="0 0 18 18" width="17" height="17" fill="none"><path d="M4 9.5l3.5 3.5L14 5.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
            <span class="today-copy">
              <strong id="steps-label">Cardio</strong>
              <small id="steps-sub">10k steps / 20 min</small>
            </span>
          </button>
        </div>

        <div class="kpi-strip">
          <div class="kpi-box"><strong id="kpi-streak">0d</strong><span>Days in a row</span></div>
          <div class="kpi-box"><strong id="kpi-total">0</strong><span>Total strength</span></div>
          <div class="kpi-box"><strong id="kpi-steps-total">0</strong><span>Total cardio</span></div>
        </div>

        <div class="week-strip" id="week-strip" aria-label="Monday to Saturday this week"></div>

        <div class="tracker-legend">
          <span><i class="dot-s"></i>Strength</span>
          <span><i class="dot-c"></i>Cardio</span>
          <span class="sync-note" id="sync-status">Saved locally</span>
        </div>

        <button type="button" class="month-btn" id="stats-open">Health stats</button>
      </div>
    </details>
  `;

  // Ensure modals exist once on document.body
  let congratsModal = document.getElementById('congrats-modal');
  if (!congratsModal) {
    congratsModal = document.createElement('div');
    congratsModal.className = 'streak-modal';
    congratsModal.id = 'congrats-modal';
    congratsModal.setAttribute('role', 'dialog');
    congratsModal.setAttribute('aria-modal', 'true');
    congratsModal.setAttribute('aria-labelledby', 'congrats-title');
    congratsModal.hidden = true;
    congratsModal.innerHTML = `
      <div class="streak-modal-card">
        <div class="congrats-icon" aria-hidden="true">✓</div>
        <h2 id="congrats-title">Well done!</h2>
        <p id="congrats-text"></p>
        <button type="button" class="streak-modal-btn" id="congrats-ok">Keep going</button>
      </div>
    `;
    document.body.append(congratsModal);
  }

  let statsModal = document.getElementById('stats-modal');
  if (!statsModal) {
    statsModal = document.createElement('div');
    statsModal.className = 'streak-modal stats-overlay';
    statsModal.id = 'stats-modal';
    statsModal.setAttribute('role', 'dialog');
    statsModal.setAttribute('aria-modal', 'true');
    statsModal.setAttribute('aria-labelledby', 'stats-modal-title');
    statsModal.hidden = true;
    statsModal.innerHTML = `
      <div class="stats-sheet">
        <div class="stats-sheet-head">
          <h2 id="stats-modal-title">Health stats</h2>
          <button type="button" class="stats-close" id="stats-close" aria-label="Close">&times;</button>
        </div>
        <div class="stats-kpis" id="stats-kpis"></div>
        <div class="stats-chart-box">
          <h3>Last 6 weeks (Strength vs Cardio)</h3>
          <div id="stats-chart"></div>
        </div>
        <div class="month-panel" id="month-panel">
          <div class="month-head">
            <button type="button" class="month-nav" id="month-prev" aria-label="Previous month">&lsaquo;</button>
            <div class="month-title"><strong id="month-name"></strong><span id="month-count"></span></div>
            <button type="button" class="month-nav" id="month-next" aria-label="Next month">&rsaquo;</button>
          </div>
          <div class="month-grid month-dow" aria-hidden="true"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div>
          <div class="month-grid" id="month-grid"></div>
          <p class="month-note">Green = strength done · Teal ring = cardio done · Tap a past Mon–Sat day to toggle Strength.</p>
        </div>
      </div>
    `;
    document.body.append(statsModal);
  }

  const strengthBtn = slotEl.querySelector('#strength-toggle');
  const strengthLabel = slotEl.querySelector('#strength-label');
  const strengthSub = slotEl.querySelector('#strength-sub');
  const stepsBtn = slotEl.querySelector('#steps-toggle');
  const stepsLabel = slotEl.querySelector('#steps-label');
  const stepsSub = slotEl.querySelector('#steps-sub');
  const weekStrip = slotEl.querySelector('#week-strip');
  const trackerPill = slotEl.querySelector('#tracker-pill');
  const trackerSub = slotEl.querySelector('#tracker-sub');
  const kpiStreak = slotEl.querySelector('#kpi-streak');
  const kpiTotal = slotEl.querySelector('#kpi-total');
  const kpiStepsTotal = slotEl.querySelector('#kpi-steps-total');
  const syncStatus = slotEl.querySelector('#sync-status');
  const statsOpen = slotEl.querySelector('#stats-open');
  const refreshBtn = slotEl.querySelector('#exercise-refresh');

  const statsClose = statsModal.querySelector('#stats-close');
  const statsKpis = statsModal.querySelector('#stats-kpis');
  const statsChart = statsModal.querySelector('#stats-chart');
  const monthGrid = statsModal.querySelector('#month-grid');
  const monthName = statsModal.querySelector('#month-name');
  const monthCount = statsModal.querySelector('#month-count');
  const monthPrev = statsModal.querySelector('#month-prev');
  const monthNext = statsModal.querySelector('#month-next');
  let monthOffset = 0;

  function renderChart() {
    const monToSat = getMonToSatThisWeek();
    const thisMon = monToSat[0];
    const weeks = [];
    for (let w = 5; w >= 0; w -= 1) {
      const start = addDays(thisMon, -w * 7);
      let s = 0;
      let c = 0;
      for (let i = 0; i < 7; i += 1) {
        const d = addDays(start, i);
        if (i < 6 && completedDays.has(d)) s += 1;
        if (stepsDays.has(d)) c += 1;
      }
      const dt = isoToUtc(start);
      const label = dt.toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
      weeks.push({ label, s, c });
    }

    const W = 320;
    const H = 122;
    const bars = weeks.map((wk, idx) => {
      const x = 14 + idx * 50;
      const sh = Math.round((wk.s / 6) * 76);
      const ch = Math.round((wk.c / 7) * 76);
      return `
        <rect x="${x}" y="${92 - sh}" width="15" height="${Math.max(2, sh)}" rx="4" fill="#185a44"/>
        <rect x="${x + 17}" y="${92 - ch}" width="15" height="${Math.max(2, ch)}" rx="4" fill="#0e7490"/>
        <text x="${x + 16}" y="110" text-anchor="middle" font-size="9.5" fill="#51625a">${wk.label}</text>`;
    }).join('');

    statsChart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Last 6 weeks strength and cardio chart">
      <line x1="10" y1="92" x2="310" y2="92" stroke="rgba(20,33,27,0.14)"/>
      ${bars}
    </svg>`;
  }

  function renderMonth() {
    const today = localDateStr(0);
    const [ty, tm] = today.split('-').map(Number);
    const base = new Date(Date.UTC(ty, tm - 1 + monthOffset, 1, 6, 0, 0));
    const y = base.getUTCFullYear();
    const m = base.getUTCMonth();
    const daysIn = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const lead = (base.getUTCDay() + 6) % 7;
    monthName.textContent = base.toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
    monthNext.disabled = monthOffset >= 0;

    let done = 0;
    let possible = 0;
    let stepsDone = 0;
    const allDates = [...completedDays, ...stepsDays].sort();
    const firstDone = allDates[0] || today;
    monthGrid.innerHTML = '';

    for (let i = 0; i < lead; i += 1) {
      const b = document.createElement('span');
      b.className = 'mday is-blank';
      monthGrid.append(b);
    }
    for (let d = 1; d <= daysIn; d += 1) {
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const sun = isSun(iso);
      const future = iso > today;
      const isDone = completedDays.has(iso);
      const hasSteps = stepsDays.has(iso);
      if (!future && hasSteps) stepsDone += 1;
      if (!sun && !future && iso >= firstDone) { possible += 1; if (isDone) done += 1; }

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.textContent = isDone ? '✓' : String(d);
      let cls = 'mday';
      if (sun) cls += ' is-sun';
      else if (future) cls += ' is-future';
      else if (isDone) cls += ' is-done';
      else if (iso < today && iso >= firstDone) cls += ' is-missed';
      if (hasSteps) cls += ' has-steps';
      if (iso === today) cls += ' is-today';
      cell.className = cls;
      cell.disabled = sun || future;
      cell.setAttribute('aria-label', `${formatReadableDate(iso)}: strength ${isDone ? 'done' : 'not done'}, cardio ${hasSteps ? 'done' : 'not done'}`);
      if (!sun && !future) cell.addEventListener('click', () => toggleDay(iso, 'strength', false));
      monthGrid.append(cell);
    }
    monthCount.textContent = `Strength ${done}/${possible} · Cardio ${stepsDone}d`;
  }

  function renderStatsModal() {
    const s = computeStreak(completedDays, true);
    const c = computeStreak(stepsDays, false);
    const today = localDateStr(0);
    const first = [...completedDays, ...stepsDays].sort()[0] || today;
    const span = Math.max(1, Math.round((isoToUtc(today) - isoToUtc(first)) / 86400000) + 1);

    statsKpis.innerHTML = `
      <div class="kpi-box"><strong>${s.current}d</strong><span>Strength streak</span></div>
      <div class="kpi-box"><strong>${s.best}d</strong><span>Best streak</span></div>
      <div class="kpi-box"><strong>${completedDays.size}</strong><span>Total strength</span></div>
      <div class="kpi-box"><strong>${c.current}d</strong><span>Cardio streak</span></div>
      <div class="kpi-box"><strong>${stepsDays.size}</strong><span>Total cardio</span></div>
      <div class="kpi-box"><strong>${span}d</strong><span>Since start</span></div>`;
    renderChart();
    renderMonth();
  }

  function showCongrats(kind) {
    const today = localDateStr(0);
    const sDone = completedDays.has(today);
    const cDone = stepsDays.has(today);
    const sStreak = computeStreak(completedDays, true);
    const cStreak = computeStreak(stepsDays, false);
    const both = sDone && cDone;

    congratsModal.querySelector('#congrats-title').textContent = both
      ? 'Both done today!'
      : (kind === 'steps' ? 'Cardio done!' : 'Strength workout done!');

    const activeStreak = kind === 'steps' ? cStreak.current : sStreak.current;
    const label = kind === 'steps' ? 'cardio' : 'strength';
    congratsModal.querySelector('#congrats-text').innerHTML =
      `You have completed <strong>${activeStreak} ${activeStreak === 1 ? 'day' : 'days'} in a row</strong> (${label}), and <strong>${completedDays.size}</strong> total strength / <strong>${stepsDays.size}</strong> total cardio days so far.` +
      (both ? ' Both strength and cardio are ticked for today — great consistency.' : ' Keep the momentum going!');

    congratsModal.hidden = false;
    congratsModal.querySelector('#congrats-ok').onclick = () => { congratsModal.hidden = true; };
  }

  function renderTracker() {
    const today = localDateStr(0);
    const sun = isSun(today);
    const monToSat = getMonToSatThisWeek();
    const sDone = completedDays.has(today);
    const cDone = stepsDays.has(today);
    const sStreak = computeStreak(completedDays, true);
    const cStreak = computeStreak(stepsDays, false);

    if (sun) {
      strengthBtn.disabled = true;
      strengthBtn.classList.remove('is-done');
      strengthBtn.setAttribute('aria-pressed', 'false');
      strengthLabel.textContent = 'Rest day';
      strengthSub.textContent = 'Sunday · recovery';
    } else {
      strengthBtn.disabled = false;
      strengthBtn.classList.toggle('is-done', sDone);
      strengthBtn.setAttribute('aria-pressed', String(sDone));
      strengthLabel.textContent = sDone ? 'Strength done' : 'Strength';
      strengthSub.textContent = sDone ? 'Completed today' : 'Workout / 20 min';
    }

    stepsBtn.classList.toggle('is-done', cDone);
    stepsBtn.setAttribute('aria-pressed', String(cDone));
    stepsLabel.textContent = cDone ? 'Cardio done' : 'Cardio';
    stepsSub.textContent = cDone ? 'Completed today' : '10k steps / 20 min';

    const todayCount = (sun ? 0 : (sDone ? 1 : 0)) + (cDone ? 1 : 0);
    const todayMax = sun ? 1 : 2;
    trackerPill.textContent = `${todayCount} / ${todayMax} today`;
    trackerPill.classList.toggle('pill-good', todayCount === todayMax);
    trackerSub.textContent = `Strength ${sStreak.current}d streak · Cardio ${cStreak.current}d streak`;

    kpiStreak.textContent = `${sStreak.current}d`;
    kpiTotal.textContent = String(completedDays.size);
    kpiStepsTotal.textContent = String(stepsDays.size);

    weekStrip.innerHTML = '';
    monToSat.forEach(iso => {
      const hasS = completedDays.has(iso);
      const hasC = stepsDays.has(iso);
      const { wk, num } = dayMeta(iso);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `day-cell${hasS ? ' is-done' : ''}${iso === today ? ' is-today' : ''}`;
      btn.setAttribute('aria-pressed', String(hasS));
      btn.setAttribute('aria-label', `${formatReadableDate(iso)}: strength ${hasS ? 'done' : 'not done'}, cardio ${hasC ? 'done' : 'not done'}`);
      btn.innerHTML = `<span>${wk}</span><span class="day-dot">${hasS ? '✓' : num}</span><span class="day-dots"><i class="dot-s${hasS ? ' on' : ''}"></i><i class="dot-c${hasC ? ' on' : ''}"></i></span>`;
      btn.addEventListener('click', () => toggleDay(iso, 'strength', false));
      weekStrip.append(btn);
    });

    if (!statsModal.hidden) renderStatsModal();
  }

  function toggleDay(iso, kind = 'strength', celebrate = true) {
    const set = kind === 'steps' ? stepsDays : completedDays;
    const nextDone = !set.has(iso);
    if (nextDone) set.add(iso);
    else set.delete(iso);
    saveLocal();
    renderTracker();
    syncStatus.textContent = 'Saved locally';
    if (nextDone && celebrate && iso === localDateStr(0)) showCongrats(kind);
  }

  strengthBtn.addEventListener('click', () => toggleDay(localDateStr(0), 'strength', true));
  stepsBtn.addEventListener('click', () => toggleDay(localDateStr(0), 'steps', true));
  statsOpen.addEventListener('click', () => {
    monthOffset = 0;
    statsModal.hidden = false;
    renderStatsModal();
  });
  statsClose.onclick = () => { statsModal.hidden = true; };
  statsModal.onclick = e => { if (e.target === statsModal) statsModal.hidden = true; };
  monthPrev.onclick = () => { monthOffset -= 1; renderMonth(); };
  monthNext.onclick = () => { if (monthOffset < 0) { monthOffset += 1; renderMonth(); } };

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      const span = refreshBtn.querySelector('span');
      if (span) span.textContent = 'Refreshing…';
      renderTracker();
      setTimeout(() => {
        if (span) span.textContent = 'Refresh for latest exercises';
      }, 450);
    });
  }

  renderTracker();
  return () => {};
}
