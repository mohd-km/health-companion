// Unified, provider-agnostic wearable sleep & vitals ingestion adapter.
// Normalizes payloads from:
//   1. Android Health Connect Webhook (JSON POST / Changes API)
//   2. Google Health API (OAuth REST)
//   3. Apple HealthKit (on-device / Shortcuts / companion export)
// Zero external dependencies; runs identically in Node 22+ and modern browsers.

export const UNIFIED_SCHEMA_VERSION = '1.0';

const HEALTH_CONNECT_STAGES = {
  1: 'awake',
  2: 'light', // sleeping (unspecified -> light)
  3: 'awake', // out of bed
  4: 'light',
  5: 'deep',
  6: 'rem',
  STAGE_TYPE_AWAKE: 'awake',
  STAGE_TYPE_SLEEPING: 'light',
  STAGE_TYPE_OUT_OF_BED: 'awake',
  STAGE_TYPE_LIGHT: 'light',
  STAGE_TYPE_DEEP: 'deep',
  STAGE_TYPE_REM: 'rem',
  AWAKE: 'awake',
  LIGHT: 'light',
  DEEP: 'deep',
  REM: 'rem'
};

const GOOGLE_HEALTH_STAGES = {
  AWAKE: 'awake',
  OUT_OF_BED: 'awake',
  LIGHT: 'light',
  SLEEPING: 'light',
  DEEP: 'deep',
  REM: 'rem'
};

const APPLE_HEALTHKIT_STAGES = {
  HKCategoryValueSleepAnalysisAwake: 'awake',
  HKCategoryValueSleepAnalysisInBed: 'awake',
  HKCategoryValueSleepAnalysisAsleepUnspecified: 'light',
  HKCategoryValueSleepAnalysisAsleepCore: 'light',
  HKCategoryValueSleepAnalysisAsleepDeep: 'deep',
  HKCategoryValueSleepAnalysisAsleepREM: 'rem',
  awake: 'awake',
  core: 'light',
  light: 'light',
  deep: 'deep',
  rem: 'rem'
};

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function toIso(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
}

function diffMinutes(startIso, endIso) {
  if (!startIso || !endIso) return 0;
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  return ms > 0 ? Math.round(ms / 60000) : 0;
}

function localDateFromIso(iso) {
  if (!iso) return null;
  return iso.slice(0, 10);
}

/**
 * Color band for Sleep Score (0-100).
 * >= 80: good (green)
 * 65-79: fair (amber)
 * < 65:  low  (coral/red)
 * null:  empty (muted)
 */
export function scoreBand(score) {
  if (score == null || !Number.isFinite(Number(score))) return 'empty';
  const n = Math.round(Number(score));
  if (n >= 80) return 'good';
  if (n >= 65) return 'fair';
  return 'low';
}

/**
 * Convert raw stage minutes into whole percentages summing to 100%.
 */
export function normalizeStagePercentages(stageMinutes) {
  const keys = ['deep', 'rem', 'light', 'awake'];
  const mins = keys.map(k => Math.max(0, Number(stageMinutes?.[k]) || 0));
  const total = mins.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;

  const exact = mins.map(m => (m / total) * 100);
  const floored = exact.map(v => Math.floor(v));
  let remainder = 100 - floored.reduce((a, b) => a + b, 0);

  const order = exact
    .map((v, i) => ({ i, frac: v - floored[i] }))
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < remainder; k += 1) {
    floored[order[k % order.length].i] += 1;
  }

  return {
    deep: floored[0],
    rem: floored[1],
    light: floored[2],
    awake: floored[3]
  };
}

/**
 * Compute a deterministic 0-100 whole-number Sleep Score from duration, stages, and vitals.
 * Weights: Duration (45 pts), Deep + REM restorative ratio (30 pts), Continuity / low awake (15 pts), Vitals (10 pts).
 */
export function computeSleepScore({
  durationMin,
  stagesPct,
  restingHrBpm = null,
  spo2Pct = null
} = {}) {
  if (!Number.isFinite(durationMin) || durationMin <= 0) return null;

  // Duration: optimal 450-510 min (7.5-8.5h) -> 45 pts
  let durScore;
  if (durationMin >= 450 && durationMin <= 510) durScore = 45;
  else if (durationMin < 450) durScore = clamp((durationMin / 450) * 45, 5, 45);
  else durScore = clamp(45 - ((durationMin - 510) / 180) * 12, 30, 45);

  // Restorative architecture: Deep (target >=18%) + REM (target >=20%) -> 30 pts
  let stageScore = 18;
  let continuityScore = 10;
  if (stagesPct && typeof stagesPct === 'object') {
    const deep = clamp(Number(stagesPct.deep) || 0, 0, 100);
    const rem = clamp(Number(stagesPct.rem) || 0, 0, 100);
    const awake = clamp(Number(stagesPct.awake) || 0, 0, 100);
    const deepPts = clamp((deep / 20) * 15, 0, 15);
    const remPts = clamp((rem / 22) * 15, 0, 15);
    stageScore = deepPts + remPts;
    continuityScore = clamp(15 - Math.max(0, awake - 4) * 1.1, 2, 15);
  }

  // Vitals: resting HR (50-65 ideal) + SpO2 (>=96% ideal) -> 10 pts
  let vitalsScore = 7;
  if (restingHrBpm != null || spo2Pct != null) {
    let hrPts = 5;
    if (Number.isFinite(Number(restingHrBpm))) {
      const hr = Number(restingHrBpm);
      hrPts = hr <= 60 ? 5 : hr <= 68 ? 4 : hr <= 75 ? 3 : 2;
    }
    let spo2Pts = 5;
    if (Number.isFinite(Number(spo2Pct))) {
      const sp = Number(spo2Pct);
      spo2Pts = sp >= 97 ? 5 : sp >= 95 ? 4 : sp >= 93 ? 2 : 1;
    }
    vitalsScore = hrPts + spo2Pts;
  }

  return clamp(Math.round(durScore + stageScore + continuityScore + vitalsScore), 0, 100);
}

function buildRecord({
  provider,
  providerLabel,
  externalId = null,
  startIso,
  endIso,
  date = null,
  stageMinutes = null,
  restingHrBpm = null,
  spo2Pct = null,
  explicitScore = null,
  updatedAt = null
}) {
  const start = toIso(startIso);
  const end = toIso(endIso);
  if (!start || !end) return null;

  const totalWindowMin = diffMinutes(start, end);
  if (totalWindowMin <= 0) return null;

  const stagesPct = stageMinutes ? normalizeStagePercentages(stageMinutes) : null;
  const awakeMin = stageMinutes ? Math.max(0, Number(stageMinutes.awake) || 0) : 0;
  const sleepDurationMin = stageMinutes && totalWindowMin > awakeMin
    ? totalWindowMin - awakeMin
    : totalWindowMin;

  const hr = restingHrBpm != null && Number.isFinite(Number(restingHrBpm))
    ? Math.round(Number(restingHrBpm))
    : null;
  const spo2 = spo2Pct != null && Number.isFinite(Number(spo2Pct))
    ? Math.round(Number(spo2Pct))
    : null;

  const score = explicitScore != null && Number.isFinite(Number(explicitScore))
    ? clamp(Math.round(Number(explicitScore)), 0, 100)
    : computeSleepScore({ durationMin: sleepDurationMin, stagesPct, restingHrBpm: hr, spo2Pct: spo2 });

  const nightDate = date || localDateFromIso(end);
  const idBase = externalId ? String(externalId).trim() : `${nightDate}:${start}`;

  return {
    schemaVersion: UNIFIED_SCHEMA_VERSION,
    recordId: `${provider}:${idBase}`,
    provider,
    providerLabel,
    date: nightDate,
    startTime: start,
    endTime: end,
    durationMin: sleepDurationMin,
    score,
    band: scoreBand(score),
    stagesPct,
    vitals: {
      restingHrBpm: hr,
      spo2Pct: spo2
    },
    updatedAt: toIso(updatedAt) || end
  };
}

/**
 * 1. Android Health Connect Webhook (JSON POST / Changes API)
 * Accepts a single sleepSession object or { changes: [{ recordType: 'SleepSession', ... }] }
 */
export function normalizeHealthConnect(payload) {
  if (!payload || typeof payload !== 'object') return [];
  const sessions = Array.isArray(payload.changes)
    ? payload.changes.filter(c => !c.recordType || c.recordType === 'SleepSession')
    : Array.isArray(payload.sessions)
      ? payload.sessions
      : payload.sleepSession
        ? [payload.sleepSession]
        : payload.startTime && payload.endTime
          ? [payload]
          : [];

  return sessions
    .map(session => {
      const stageMinutes = { deep: 0, rem: 0, light: 0, awake: 0 };
      let hasStages = false;
      for (const st of session.stages || []) {
        const key = HEALTH_CONNECT_STAGES[st.stage] || HEALTH_CONNECT_STAGES[String(st.stage || '').toUpperCase()];
        const mins = st.durationMin != null ? Number(st.durationMin) : diffMinutes(toIso(st.startTime), toIso(st.endTime));
        if (key && mins > 0) {
          stageMinutes[key] += mins;
          hasStages = true;
        }
      }
      return buildRecord({
        provider: 'health-connect',
        providerLabel: 'Android Health Connect',
        externalId: session.metadata?.id || session.id || null,
        startIso: session.startTime,
        endIso: session.endTime,
        date: session.date || null,
        stageMinutes: hasStages ? stageMinutes : null,
        restingHrBpm: session.vitals?.restingHeartRateBpm ?? payload.restingHeartRate?.beatsPerMinute ?? null,
        spo2Pct: session.vitals?.spo2Pct ?? payload.oxygenSaturation?.percentage ?? null,
        explicitScore: session.score ?? null,
        updatedAt: session.metadata?.lastModifiedTime || session.updatedAt || null
      });
    })
    .filter(Boolean);
}

/**
 * 2. Google Health API (OAuth REST)
 * Accepts { sleepSessions: [...] } or a single session with sleepStages[]
 */
export function normalizeGoogleHealth(payload) {
  if (!payload || typeof payload !== 'object') return [];
  const sessions = Array.isArray(payload.sleepSessions)
    ? payload.sleepSessions
    : payload.startTime && payload.endTime
      ? [payload]
      : [];

  return sessions
    .map(session => {
      const stageMinutes = { deep: 0, rem: 0, light: 0, awake: 0 };
      let hasStages = false;
      for (const seg of session.sleepStages || session.segments || []) {
        const key = GOOGLE_HEALTH_STAGES[String(seg.type || seg.stage || '').toUpperCase()];
        const mins = seg.durationMinutes != null
          ? Number(seg.durationMinutes)
          : diffMinutes(toIso(seg.startTime), toIso(seg.endTime));
        if (key && mins > 0) {
          stageMinutes[key] += mins;
          hasStages = true;
        }
      }
      return buildRecord({
        provider: 'google-health',
        providerLabel: 'Google Health API',
        externalId: session.sessionId || session.name || null,
        startIso: session.startTime,
        endIso: session.endTime,
        date: session.date || null,
        stageMinutes: hasStages ? stageMinutes : null,
        restingHrBpm: session.biometrics?.restingHeartRate ?? payload.restingHeartRateBpm ?? null,
        spo2Pct: session.biometrics?.oxygenSaturationPct ?? payload.spo2Pct ?? null,
        explicitScore: session.sleepScore ?? null,
        updatedAt: session.updateTime || null
      });
    })
    .filter(Boolean);
}

/**
 * 3. Apple HealthKit (on-device / Shortcuts / companion JSON export)
 * Accepts { samples: [...], vitals?: { restingHeartRate, oxygenSaturation } } or { nights: [...] }
 */
export function normalizeAppleHealthKit(payload) {
  if (!payload || typeof payload !== 'object') return [];
  const nights = Array.isArray(payload.nights)
    ? payload.nights
    : Array.isArray(payload.samples)
      ? [payload]
      : [];

  return nights
    .map(night => {
      const samples = Array.isArray(night.samples) ? night.samples : [];
      if (!samples.length && !(night.startDate && night.endDate)) return null;

      const stageMinutes = { deep: 0, rem: 0, light: 0, awake: 0 };
      let hasStages = false;
      let earliest = night.startDate ? new Date(night.startDate).getTime() : Infinity;
      let latest = night.endDate ? new Date(night.endDate).getTime() : -Infinity;

      for (const s of samples) {
        const sIso = toIso(s.startDate || s.startTime);
        const eIso = toIso(s.endDate || s.endTime);
        if (sIso) earliest = Math.min(earliest, new Date(sIso).getTime());
        if (eIso) latest = Math.max(latest, new Date(eIso).getTime());
        const key = APPLE_HEALTHKIT_STAGES[s.value] || APPLE_HEALTHKIT_STAGES[String(s.value || '').toLowerCase()];
        const mins = s.durationMin != null ? Number(s.durationMin) : diffMinutes(sIso, eIso);
        if (key && mins > 0) {
          stageMinutes[key] += mins;
          hasStages = true;
        }
      }

      if (!Number.isFinite(earliest) || !Number.isFinite(latest) || latest <= earliest) return null;

      // HealthKit oxygenSaturation is often 0-1 fraction (e.g. 0.98) or 0-100 percentage
      const rawSpo2 = night.vitals?.oxygenSaturation ?? night.oxygenSaturation ?? null;
      const spo2Pct = rawSpo2 == null ? null : (Number(rawSpo2) <= 1 ? Number(rawSpo2) * 100 : Number(rawSpo2));

      return buildRecord({
        provider: 'apple-healthkit',
        providerLabel: 'Apple HealthKit',
        externalId: night.uuid || night.id || null,
        startIso: new Date(earliest).toISOString(),
        endIso: new Date(latest).toISOString(),
        date: night.date || null,
        stageMinutes: hasStages ? stageMinutes : null,
        restingHrBpm: night.vitals?.restingHeartRate ?? night.restingHeartRate ?? null,
        spo2Pct,
        explicitScore: night.score ?? null,
        updatedAt: night.exportedAt || new Date(latest).toISOString()
      });
    })
    .filter(Boolean);
}

/**
 * Provider-agnostic entry point: detects provider or uses providerHint.
 */
export function normalizeWearablePayload(payload, providerHint = null) {
  if (!payload || typeof payload !== 'object') return [];
  const hint = String(providerHint || payload.provider || '').toLowerCase();

  if (hint === 'health-connect' || hint === 'android-health-connect' || payload.changes || payload.sleepSession) {
    return normalizeHealthConnect(payload);
  }
  if (hint === 'google-health' || payload.sleepSessions || payload.sleepStages) {
    return normalizeGoogleHealth(payload);
  }
  if (hint === 'apple-healthkit' || hint === 'healthkit' || payload.samples || payload.nights) {
    return normalizeAppleHealthKit(payload);
  }
  return [];
}

/**
 * Idempotent deduplication by recordId (and same provider + night date).
 * Prefers records with stage breakdown, then newer updatedAt. Sorted newest-first.
 */
export function deduplicateSleepRecords(existing = [], incoming = []) {
  const byKey = new Map();

  for (const rec of [...existing, ...incoming]) {
    if (!rec || !rec.recordId || !rec.date) continue;
    const key = `${rec.provider}:${rec.date}`;
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, rec);
      continue;
    }
    const prevHasStages = Boolean(prev.stagesPct);
    const nextHasStages = Boolean(rec.stagesPct);
    const prevTs = new Date(prev.updatedAt || prev.endTime || 0).getTime();
    const nextTs = new Date(rec.updatedAt || rec.endTime || 0).getTime();

    if ((nextHasStages && !prevHasStages) || (nextHasStages === prevHasStages && nextTs >= prevTs)) {
      byKey.set(key, rec);
    }
  }

  return [...byKey.values()].sort((a, b) => b.date.localeCompare(a.date));
}

function isoDateOffset(offsetDays) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Anonymized synthetic demo payloads for all three wearable providers.
 * Used by the public Sleep Score card and tests — zero personal data.
 */
export function buildDemoPayloads() {
  const d = (offset) => isoDateOffset(offset);

  return {
    'health-connect': {
      provider: 'health-connect',
      changes: [
        {
          recordType: 'SleepSession',
          metadata: { id: 'demo-hc-0', lastModifiedTime: `${d(0)}T06:35:00Z` },
          date: d(0),
          startTime: `${d(-1)}T22:42:00Z`,
          endTime: `${d(0)}T06:54:00Z`,
          stages: [
            { stage: 'STAGE_TYPE_LIGHT', durationMin: 229 },
            { stage: 'STAGE_TYPE_DEEP', durationMin: 108 },
            { stage: 'STAGE_TYPE_REM', durationMin: 118 },
            { stage: 'STAGE_TYPE_AWAKE', durationMin: 24 }
          ],
          vitals: { restingHeartRateBpm: 56, spo2Pct: 98 }
        },
        { recordType: 'SleepSession', metadata: { id: 'demo-hc-1' }, date: d(-1), startTime: `${d(-2)}T23:00:00Z`, endTime: `${d(-1)}T06:50:00Z`, stages: [{ stage: 5, durationMin: 98 }, { stage: 6, durationMin: 104 }, { stage: 4, durationMin: 242 }, { stage: 1, durationMin: 26 }], vitals: { restingHeartRateBpm: 58, spo2Pct: 98 } },
        { recordType: 'SleepSession', metadata: { id: 'demo-hc-2' }, date: d(-2), startTime: `${d(-3)}T23:15:00Z`, endTime: `${d(-2)}T06:25:00Z`, stages: [{ stage: 5, durationMin: 74 }, { stage: 6, durationMin: 86 }, { stage: 4, durationMin: 235 }, { stage: 1, durationMin: 35 }], vitals: { restingHeartRateBpm: 61, spo2Pct: 97 } },
        { recordType: 'SleepSession', metadata: { id: 'demo-hc-3' }, date: d(-3), startTime: `${d(-4)}T22:35:00Z`, endTime: `${d(-3)}T06:45:00Z`, stages: [{ stage: 5, durationMin: 110 }, { stage: 6, durationMin: 112 }, { stage: 4, durationMin: 248 }, { stage: 1, durationMin: 20 }], vitals: { restingHeartRateBpm: 55, spo2Pct: 98 } },
        { recordType: 'SleepSession', metadata: { id: 'demo-hc-4' }, date: d(-4), startTime: `${d(-5)}T23:30:00Z`, endTime: `${d(-4)}T06:30:00Z`, stages: [{ stage: 5, durationMin: 72 }, { stage: 6, durationMin: 78 }, { stage: 4, durationMin: 232 }, { stage: 1, durationMin: 38 }], vitals: { restingHeartRateBpm: 62, spo2Pct: 97 } },
        { recordType: 'SleepSession', metadata: { id: 'demo-hc-5' }, date: d(-5), startTime: `${d(-6)}T22:50:00Z`, endTime: `${d(-5)}T06:40:00Z`, stages: [{ stage: 5, durationMin: 102 }, { stage: 6, durationMin: 108 }, { stage: 4, durationMin: 236 }, { stage: 1, durationMin: 24 }], vitals: { restingHeartRateBpm: 57, spo2Pct: 98 } },
        { recordType: 'SleepSession', metadata: { id: 'demo-hc-6' }, date: d(-6), startTime: `${d(-7)}T22:45:00Z`, endTime: `${d(-6)}T06:55:00Z`, stages: [{ stage: 5, durationMin: 106 }, { stage: 6, durationMin: 114 }, { stage: 4, durationMin: 248 }, { stage: 1, durationMin: 22 }], vitals: { restingHeartRateBpm: 56, spo2Pct: 98 } }
      ]
    },
    'google-health': {
      provider: 'google-health',
      sleepSessions: [
        {
          sessionId: 'demo-gh-0',
          date: d(0),
          startTime: `${d(-1)}T23:45:00Z`,
          endTime: `${d(0)}T06:20:00Z`,
          sleepStages: [
            { type: 'DEEP', durationMinutes: 54 },
            { type: 'REM', durationMinutes: 66 },
            { type: 'LIGHT', durationMinutes: 235 },
            { type: 'AWAKE', durationMinutes: 40 }
          ],
          biometrics: { restingHeartRate: 63, oxygenSaturationPct: 97 }
        },
        { sessionId: 'demo-gh-1', date: d(-1), startTime: `${d(-2)}T23:10:00Z`, endTime: `${d(-1)}T06:30:00Z`, sleepStages: [{ type: 'DEEP', durationMinutes: 76 }, { type: 'REM', durationMinutes: 86 }, { type: 'LIGHT', durationMinutes: 244 }, { type: 'AWAKE', durationMinutes: 34 }], biometrics: { restingHeartRate: 61, oxygenSaturationPct: 97 } },
        { sessionId: 'demo-gh-2', date: d(-2), startTime: `${d(-3)}T22:50:00Z`, endTime: `${d(-2)}T06:40:00Z`, sleepStages: [{ type: 'DEEP', durationMinutes: 94 }, { type: 'REM', durationMinutes: 102 }, { type: 'LIGHT', durationMinutes: 246 }, { type: 'AWAKE', durationMinutes: 28 }], biometrics: { restingHeartRate: 58, oxygenSaturationPct: 98 } },
        { sessionId: 'demo-gh-3', date: d(-3), startTime: `${d(-4)}T23:45:00Z`, endTime: `${d(-3)}T06:15:00Z`, sleepStages: [{ type: 'DEEP', durationMinutes: 56 }, { type: 'REM', durationMinutes: 64 }, { type: 'LIGHT', durationMinutes: 226 }, { type: 'AWAKE', durationMinutes: 44 }], biometrics: { restingHeartRate: 64, oxygenSaturationPct: 96 } },
        { sessionId: 'demo-gh-4', date: d(-4), startTime: `${d(-5)}T23:05:00Z`, endTime: `${d(-4)}T06:25:00Z`, sleepStages: [{ type: 'DEEP', durationMinutes: 78 }, { type: 'REM', durationMinutes: 84 }, { type: 'LIGHT', durationMinutes: 242 }, { type: 'AWAKE', durationMinutes: 36 }], biometrics: { restingHeartRate: 60, oxygenSaturationPct: 97 } },
        { sessionId: 'demo-gh-5', date: d(-5), startTime: `${d(-6)}T22:55:00Z`, endTime: `${d(-5)}T06:45:00Z`, sleepStages: [{ type: 'DEEP', durationMinutes: 92 }, { type: 'REM', durationMinutes: 98 }, { type: 'LIGHT', durationMinutes: 252 }, { type: 'AWAKE', durationMinutes: 28 }], biometrics: { restingHeartRate: 59, oxygenSaturationPct: 98 } },
        { sessionId: 'demo-gh-6', date: d(-6), startTime: `${d(-7)}T23:20:00Z`, endTime: `${d(-6)}T06:30:00Z`, sleepStages: [{ type: 'DEEP', durationMinutes: 70 }, { type: 'REM', durationMinutes: 78 }, { type: 'LIGHT', durationMinutes: 244 }, { type: 'AWAKE', durationMinutes: 38 }], biometrics: { restingHeartRate: 62, oxygenSaturationPct: 97 } }
      ]
    },
    'apple-healthkit': {
      provider: 'apple-healthkit',
      nights: [
        {
          uuid: 'demo-hk-0',
          date: d(0),
          startDate: `${d(-1)}T00:36:00Z`,
          endDate: `${d(-1)}T06:50:00Z`,
          samples: [
            { value: 'HKCategoryValueSleepAnalysisAsleepDeep', durationMin: 40 },
            { value: 'HKCategoryValueSleepAnalysisAsleepREM', durationMin: 52 },
            { value: 'HKCategoryValueSleepAnalysisAsleepCore', durationMin: 230 },
            { value: 'HKCategoryValueSleepAnalysisAwake', durationMin: 52 }
          ],
          vitals: { restingHeartRate: 67, oxygenSaturation: 0.95 }
        },
        { uuid: 'demo-hk-1', date: d(-1), startDate: `${d(-2)}T23:55:00Z`, endDate: `${d(-1)}T06:15:00Z`, samples: [{ value: 'HKCategoryValueSleepAnalysisAsleepDeep', durationMin: 48 }, { value: 'HKCategoryValueSleepAnalysisAsleepREM', durationMin: 58 }, { value: 'HKCategoryValueSleepAnalysisAsleepCore', durationMin: 226 }, { value: 'HKCategoryValueSleepAnalysisAwake', durationMin: 48 }], vitals: { restingHeartRate: 65, oxygenSaturation: 0.96 } },
        { uuid: 'demo-hk-2', date: d(-2), startDate: `${d(-3)}T23:10:00Z`, endDate: `${d(-2)}T06:25:00Z`, samples: [{ value: 'HKCategoryValueSleepAnalysisAsleepDeep', durationMin: 74 }, { value: 'HKCategoryValueSleepAnalysisAsleepREM', durationMin: 82 }, { value: 'HKCategoryValueSleepAnalysisAsleepCore', durationMin: 245 }, { value: 'HKCategoryValueSleepAnalysisAwake', durationMin: 34 }], vitals: { restingHeartRate: 60, oxygenSaturation: 0.97 } },
        { uuid: 'demo-hk-3', date: d(-3), startDate: `${d(-4)}T22:50:00Z`, endDate: `${d(-3)}T06:40:00Z`, samples: [{ value: 'HKCategoryValueSleepAnalysisAsleepDeep', durationMin: 96 }, { value: 'HKCategoryValueSleepAnalysisAsleepREM', durationMin: 104 }, { value: 'HKCategoryValueSleepAnalysisAsleepCore', durationMin: 246 }, { value: 'HKCategoryValueSleepAnalysisAwake', durationMin: 24 }], vitals: { restingHeartRate: 57, oxygenSaturation: 0.98 } },
        { uuid: 'demo-hk-4', date: d(-4), startDate: `${d(-5)}T23:40:00Z`, endDate: `${d(-4)}T06:00:00Z`, samples: [{ value: 'HKCategoryValueSleepAnalysisAsleepDeep', durationMin: 50 }, { value: 'HKCategoryValueSleepAnalysisAsleepREM', durationMin: 60 }, { value: 'HKCategoryValueSleepAnalysisAsleepCore', durationMin: 222 }, { value: 'HKCategoryValueSleepAnalysisAwake', durationMin: 48 }], vitals: { restingHeartRate: 66, oxygenSaturation: 0.95 } },
        { uuid: 'demo-hk-5', date: d(-5), startDate: `${d(-6)}T23:15:00Z`, endDate: `${d(-5)}T06:30:00Z`, samples: [{ value: 'HKCategoryValueSleepAnalysisAsleepDeep', durationMin: 72 }, { value: 'HKCategoryValueSleepAnalysisAsleepREM', durationMin: 80 }, { value: 'HKCategoryValueSleepAnalysisAsleepCore', durationMin: 246 }, { value: 'HKCategoryValueSleepAnalysisAwake', durationMin: 37 }], vitals: { restingHeartRate: 61, oxygenSaturation: 0.97 } },
        { uuid: 'demo-hk-6', date: d(-6), startDate: `${d(-7)}T22:55:00Z`, endDate: `${d(-6)}T06:45:00Z`, samples: [{ value: 'HKCategoryValueSleepAnalysisAsleepDeep', durationMin: 98 }, { value: 'HKCategoryValueSleepAnalysisAsleepREM', durationMin: 102 }, { value: 'HKCategoryValueSleepAnalysisAsleepCore', durationMin: 246 }, { value: 'HKCategoryValueSleepAnalysisAwake', durationMin: 24 }], vitals: { restingHeartRate: 58, oxygenSaturation: 0.98 } }
      ]
    }
  };
}
