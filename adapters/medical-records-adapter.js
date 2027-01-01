// Standalone medical records, lab report, and longevity biomarker tracking adapter.
// Zero package dependencies. Runs identically in Node.js and the browser.

export const DEFAULT_BIOMARKER_SPECS = Object.freeze({
  hba1c: { label: 'HbA1c', unit: '%', lowerIsBetter: true, optimalMax: 5.4, cautionMax: 5.7 },
  fasting_glucose: { label: 'Fasting glucose', unit: 'mg/dL', lowerIsBetter: true, optimalMax: 90, cautionMax: 99 },
  apob: { label: 'ApoB', unit: 'mg/dL', lowerIsBetter: true, optimalMax: 80, cautionMax: 100 },
  ldl: { label: 'LDL cholesterol', unit: 'mg/dL', lowerIsBetter: true, optimalMax: 100, cautionMax: 130 },
  hdl: { label: 'HDL cholesterol', unit: 'mg/dL', lowerIsBetter: false, optimalMin: 50, cautionMin: 40 },
  hs_crp: { label: 'hs-CRP', unit: 'mg/L', lowerIsBetter: true, optimalMax: 1.0, cautionMax: 3.0 },
  vitamin_d: { label: 'Vitamin D', unit: 'ng/mL', lowerIsBetter: false, optimalMin: 30, cautionMin: 20 },
  ferritin: { label: 'Ferritin', unit: 'ng/mL', lowerIsBetter: false, optimalMin: 40, cautionMin: 20 },
  tsh: { label: 'TSH', unit: 'mIU/L', lowerIsBetter: true, optimalMax: 2.5, cautionMax: 4.0 },
  egfr: { label: 'eGFR', unit: 'mL/min', lowerIsBetter: false, optimalMin: 90, cautionMin: 60 },
  biological_age: { label: 'Biological age', unit: 'years', lowerIsBetter: true },
});

const RECORD_TYPES = new Set(['lab_report', 'consultation', 'imaging', 'prescription', 'biomarker_panel', 'note']);

function normalizeKey(raw) {
  return String(raw || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function classifyReading(key, value, spec) {
  if (!spec || !Number.isFinite(value)) return 'recorded';
  if (spec.lowerIsBetter) {
    if (Number.isFinite(spec.optimalMax) && value <= spec.optimalMax) return 'optimal';
    if (Number.isFinite(spec.cautionMax) && value <= spec.cautionMax) return 'watch';
    return Number.isFinite(spec.optimalMax) ? 'attention' : 'recorded';
  }
  if (Number.isFinite(spec.optimalMin) && value >= spec.optimalMin) return 'optimal';
  if (Number.isFinite(spec.cautionMin) && value >= spec.cautionMin) return 'watch';
  return Number.isFinite(spec.optimalMin) ? 'attention' : 'recorded';
}

export function normalizeMedicalRecord(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('Medical record must be an object.');
  }
  const title = String(input.title || '').trim().slice(0, 140);
  if (!title) throw new Error('Medical record title is required.');

  const type = RECORD_TYPES.has(input.type) ? input.type : 'lab_report';
  const recordedDate = typeof input.recordedAt === 'string' && input.recordedAt.trim()
    ? input.recordedAt.trim()
    : new Date().toISOString().slice(0, 10);
  const parsedTime = Date.parse(recordedDate);
  if (!Number.isFinite(parsedTime)) {
    throw new Error('Medical record recordedAt must be a valid ISO date.');
  }
  const id = String(input.id || `rec_${normalizeKey(type)}_${normalizeKey(title)}_${recordedDate.slice(0, 10)}`).slice(0, 120);

  const biomarkers = [];
  if (Array.isArray(input.biomarkers)) {
    for (const entry of input.biomarkers) {
      if (!entry || typeof entry !== 'object') continue;
      const key = normalizeKey(entry.key || entry.name);
      const value = Number(entry.value);
      if (!key || !Number.isFinite(value)) continue;
      const spec = DEFAULT_BIOMARKER_SPECS[key] || null;
      biomarkers.push({
        key,
        label: String(entry.label || spec?.label || entry.name || key).trim().slice(0, 80),
        value,
        unit: String(entry.unit || spec?.unit || '').trim().slice(0, 24),
        status: classifyReading(key, value, spec),
      });
    }
  }

  const followUps = [];
  if (Array.isArray(input.followUps)) {
    for (const item of input.followUps) {
      if (!item || typeof item !== 'object') continue;
      const fTitle = String(item.title || '').trim().slice(0, 120);
      if (!fTitle) continue;
      followUps.push({
        id: String(item.id || `fu_${id}_${followUps.length + 1}`).slice(0, 120),
        title: fTitle,
        detail: String(item.detail || '').trim().slice(0, 280),
        dueDate: typeof item.dueDate === 'string' ? item.dueDate.trim().slice(0, 32) : '',
        status: item.status === 'closed' ? 'closed' : 'open',
      });
    }
  }

  const chronologicalAge = Number.isFinite(Number(input.chronologicalAge)) ? Number(input.chronologicalAge) : null;
  const biologicalAge = Number.isFinite(Number(input.biologicalAge))
    ? Number(input.biologicalAge)
    : (biomarkers.find(b => b.key === 'biological_age')?.value ?? null);

  return {
    id,
    type,
    title,
    provider: String(input.provider || '').trim().slice(0, 100),
    recordedAt: recordedDate,
    summary: String(input.summary || '').trim().slice(0, 600),
    chronologicalAge,
    biologicalAge,
    biomarkers,
    followUps,
  };
}

export function computeBiomarkerTrends(records = []) {
  const seriesMap = new Map();
  const sorted = [...records].sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt));

  for (const record of sorted) {
    for (const reading of record.biomarkers || []) {
      if (!seriesMap.has(reading.key)) {
        seriesMap.set(reading.key, {
          key: reading.key,
          label: reading.label,
          unit: reading.unit,
          points: [],
        });
      }
      seriesMap.get(reading.key).points.push({
        date: record.recordedAt,
        value: reading.value,
        status: reading.status,
        recordId: record.id,
      });
    }
  }

  const trends = [];
  for (const entry of seriesMap.values()) {
    const spec = DEFAULT_BIOMARKER_SPECS[entry.key] || null;
    const latest = entry.points[entry.points.length - 1];
    const previous = entry.points.length >= 2 ? entry.points[entry.points.length - 2] : null;
    const delta = previous ? Math.round((latest.value - previous.value) * 100) / 100 : null;
    let direction = 'baseline';
    if (delta !== null) {
      if (delta === 0) direction = 'stable';
      else if (spec) {
        const improved = spec.lowerIsBetter ? delta < 0 : delta > 0;
        direction = improved ? 'improving' : 'attention';
      } else {
        direction = delta > 0 ? 'up' : 'down';
      }
    }
    trends.push({
      ...entry,
      latestValue: latest.value,
      latestStatus: latest.status,
      previousValue: previous ? previous.value : null,
      delta,
      direction,
    });
  }
  return trends;
}

export function computeLongevitySummary(records = []) {
  const sorted = [...records].sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt));
  const bioReadings = sorted
    .filter(r => Number.isFinite(r.biologicalAge))
    .map(r => ({
      date: r.recordedAt,
      biologicalAge: r.biologicalAge,
      chronologicalAge: Number.isFinite(r.chronologicalAge) ? r.chronologicalAge : null,
    }));

  const latest = bioReadings.length ? bioReadings[bioReadings.length - 1] : null;
  const previous = bioReadings.length >= 2 ? bioReadings[bioReadings.length - 2] : null;
  const ageGap = latest && latest.chronologicalAge !== null
    ? Math.round((latest.biologicalAge - latest.chronologicalAge) * 10) / 10
    : null;
  const bioDelta = latest && previous
    ? Math.round((latest.biologicalAge - previous.biologicalAge) * 10) / 10
    : null;

  const trends = computeBiomarkerTrends(sorted);
  const statusCounts = { optimal: 0, watch: 0, attention: 0, recorded: 0 };
  for (const trend of trends) {
    statusCounts[trend.latestStatus] = (statusCounts[trend.latestStatus] || 0) + 1;
  }

  return {
    recordCount: sorted.length,
    biomarkerCount: trends.length,
    statusCounts,
    latestBiologicalAge: latest ? latest.biologicalAge : null,
    chronologicalAge: latest ? latest.chronologicalAge : null,
    biologicalAgeGap: ageGap,
    biologicalAgeDelta: bioDelta,
    longevityTrend: bioDelta === null ? 'baseline' : bioDelta < 0 ? 'improving' : bioDelta === 0 ? 'stable' : 'attention',
    trends,
  };
}

export function extractOpenMedicalFollowUps(records = []) {
  const open = [];
  for (const record of records) {
    for (const fu of record.followUps || []) {
      if (fu.status !== 'open') continue;
      open.push({
        ...fu,
        recordId: record.id,
        recordTitle: record.title,
        recordedAt: record.recordedAt,
        provider: record.provider || '',
      });
    }
  }
  return open.sort((a, b) => {
    if (a.dueDate && b.dueDate) return Date.parse(a.dueDate) - Date.parse(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return Date.parse(b.recordedAt) - Date.parse(a.recordedAt);
  });
}

export function buildMedicalFollowUpSummary(records = []) {
  const open = extractOpenMedicalFollowUps(records);
  if (!open.length) return null;
  const next = open[0];
  return {
    open: true,
    count: open.length,
    title: next.title,
    detail: next.detail || `Review ${next.recordTitle} at your next appointment.`,
    dueDate: next.dueDate || null,
    recordId: next.recordId,
  };
}

export function buildMedicalDemoRecords() {
  return [
    normalizeMedicalRecord({
      id: 'demo-lab-2026-06',
      type: 'biomarker_panel',
      title: 'Annual wellness blood panel',
      provider: 'Demo Diagnostics',
      recordedAt: '2026-06-15',
      summary: 'Sample baseline panel with fictional values for local preview.',
      chronologicalAge: 34,
      biologicalAge: 33,
      biomarkers: [
        { key: 'hba1c', value: 5.5 },
        { key: 'apob', value: 92 },
        { key: 'vitamin_d', value: 24 },
        { key: 'hs_crp', value: 1.2 },
      ],
    }),
    normalizeMedicalRecord({
      id: 'demo-lab-2026-12',
      type: 'biomarker_panel',
      title: 'Six-month longevity follow-up panel',
      provider: 'Demo Diagnostics',
      recordedAt: '2026-12-10',
      summary: 'Sample repeat panel showing improved HbA1c, ApoB, and vitamin D.',
      chronologicalAge: 34,
      biologicalAge: 31,
      biomarkers: [
        { key: 'hba1c', value: 5.3 },
        { key: 'apob', value: 79 },
        { key: 'vitamin_d', value: 36 },
        { key: 'hs_crp', value: 0.7 },
      ],
      followUps: [
        {
          id: 'demo-fu-1',
          title: 'Schedule next screening panel',
          detail: 'Example follow-up. Bring the sample lab summary and your questions to your next appointment.',
          dueDate: '2027-06-10',
          status: 'open',
        },
      ],
    }),
  ];
}

export function createMedicalRecordsStore({ initialRecords = [], persist = null } = {}) {
  const byId = new Map();
  for (const raw of initialRecords) {
    const rec = normalizeMedicalRecord(raw);
    byId.set(rec.id, rec);
  }

  function snapshot() {
    return [...byId.values()].sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt));
  }

  function flush() {
    if (typeof persist === 'function') persist(snapshot());
  }

  return {
    list() {
      return snapshot();
    },
    add(input) {
      const rec = normalizeMedicalRecord(input);
      byId.set(rec.id, rec);
      flush();
      return rec;
    },
    remove(id) {
      const removed = byId.delete(String(id || ''));
      if (removed) flush();
      return removed;
    },
    closeFollowUp(followUpId) {
      for (const rec of byId.values()) {
        const match = rec.followUps.find(f => f.id === followUpId);
        if (match) {
          match.status = 'closed';
          flush();
          return match;
        }
      }
      return null;
    },
    getSummary() {
      const records = snapshot();
      return {
        records,
        longevity: computeLongevitySummary(records),
        openFollowUps: extractOpenMedicalFollowUps(records),
        bannerFollowUp: buildMedicalFollowUpSummary(records),
      };
    },
  };
}
