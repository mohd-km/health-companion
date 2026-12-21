import { nutritionProfile, mealWindowAt } from './nutrition-config.js';

const DIET_HTML = `<details class="section-card guide-card">
  <summary>Nutrition notes</summary>
  <p id="nutrition-guidance"></p>
</details>
<div class="eat-now-card" id="eat-now-card" aria-live="polite">
  <div class="eat-now-top"><span id="eat-now-badge">Your meal schedule</span><span id="eat-now-clock"></span></div>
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
          <button type="button" class="sim-btn" data-sim="refined" aria-selected="false">Refined starch / fried</button>
          <button type="button" class="sim-btn" data-sim="sweet" aria-selected="false">Sweet tea / juice</button>
          <button type="button" class="sim-btn" data-sim="late" aria-selected="false">Late meal</button>
        </div>
        <div class="sim-legend" aria-hidden="true">
          <span><i class="leg-g"></i>Blood sugar</span>
          <span><i class="leg-i"></i>Insulin level</span>
        </div>
        <div class="sim-svg-wrap" id="sim-svg"></div>
        <div class="sim-metrics" id="sim-metrics"></div>
        <p class="sim-caption" id="sim-caption"></p>
      </div>

      <div class="area-list" aria-label="Diet sections">
`;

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
    ...(nutritionProfile.timeZone ? { timeZone: nutritionProfile.timeZone } : {}),
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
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

function renderEatNow(root) {
  const now = new Date();
  const window = mealWindowAt(nutritionProfile, now);
  root.querySelector('#eat-now-clock').textContent = now.toLocaleTimeString([], {
    ...(nutritionProfile.timeZone ? { timeZone: nutritionProfile.timeZone } : {}),
    hour: 'numeric', minute: '2-digit',
  });
  root.querySelector('#eat-now-title').textContent = window?.label || 'No meal window scheduled';
  root.querySelector('#eat-now-body').textContent = window?.note || '';
  renderGlucoseSim(activeSimMode);
}

export function mountDiet(root) {
  root.innerHTML = DIET_HTML;
  root.querySelector('#nutrition-guidance').textContent = nutritionProfile.guidance;

  root.querySelectorAll('.sim-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      renderGlucoseSim(btn.dataset.sim);
    });
  });

  renderEatNow(root);
  const timer = setInterval(() => renderEatNow(root), 60000);
  return () => {
    clearInterval(timer);
    root.replaceChildren();
  };
}
