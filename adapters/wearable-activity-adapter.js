// Unified, provider-agnostic wearable non-sleep activity & vitals adapter.
// Normalizes daily activity summaries, active/zone minutes, workouts, resting heart rate,
// and VO2 max from:
//   1. Android Health Connect (JSON POST / Changes API)
//   2. Google Health API (OAuth REST)
//   3. Apple HealthKit (on-device / Shortcuts / companion export)
// Includes a 6-hour in-memory cache helper and anonymized demo fixtures.
// Zero external dependencies; runs identically in Node 22+ and modern browsers.

export const ACTIVITY_SCHEMA_VERSION = '1.0';
export const ACTIVITY_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function toIso(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
}

function toWholeNonNeg(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

function toWholePositive(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

function diffMinutes(startIso, endIso) {
  if (!startIso || !endIso) return null;
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  return ms > 0 ? Math.round(ms / 60000) : null;
}

function classifyActivityLevel(steps, activeMinutes) {
  const s = steps ?? 0;
  const m = activeMinutes ?? 0;
  if (steps == null && activeMinutes == null) return 'unknown';
  if (s >= 10000 || m >= 45) return 'high';
  if (s >= 6000 || m >= 20) return 'medium';
  return 'low';
}

function classifyIntensity(zoneMinutes, activeMinutes) {
  const peak = zoneMinutes?.peak ?? 0;
  const cardio = zoneMinutes?.cardio ?? 0;
  const fatBurn = zoneMinutes?.fatBurn ?? 0;
  const totalZone = peak + cardio + fatBurn;
  if (totalZone === 0 && activeMinutes == null) return 'unknown';
  if (peak >= 10 || cardio >= 25) return 'high';
  if (cardio >= 10 || fatBurn >= 20 || (activeMinutes ?? 0) >= 25) return 'moderate';
  return 'low';
}

function normalizeZoneMinutes(raw) {
  if (!raw || typeof raw !== 'object') {
    return { fatBurn: 0, cardio: 0, peak: 0, total: 0 };
  }
  const fatBurn = toWholeNonNeg(raw.fatBurn ?? raw.fat_burn ?? raw.light ?? 0) ?? 0;
  const cardio = toWholeNonNeg(raw.cardio ?? raw.moderate ?? 0) ?? 0;
  const peak = toWholeNonNeg(raw.peak ?? raw.vigorous ?? 0) ?? 0;
  const explicitTotal = toWholeNonNeg(raw.total);
  const sum = fatBurn + cardio + peak;
  return {
    fatBurn,
    cardio,
    peak,
    total: explicitTotal != null ? Math.max(explicitTotal, sum) : sum,
  };
}

function normalizeWorkout(item, index) {
  if (!item || typeof item !== 'object') return null;
  const startTime = toIso(item.startTime ?? item.start ?? item.startDate);
  const endTime = toIso(item.endTime ?? item.end ?? item.endDate);
  const durationMinutes =
    toWholePositive(item.durationMinutes ?? item.duration_minutes) ??
    (item.durationSeconds != null ? toWholePositive(Number(item.durationSeconds) / 60) : null) ??
    diffMinutes(startTime, endTime);
  const rawType = String(item.type ?? item.exerciseType ?? item.activityType ?? 'workout').trim();
  const type = rawType
    .replace(/^HKWorkoutActivityType/i, '')
    .replace(/^EXERCISE_SESSION_TYPE_/i, '')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase() || 'workout';
  const title = String(item.title ?? item.name ?? (type.charAt(0).toUpperCase() + type.slice(1))).trim().slice(0, 80);
  return {
    id: String(item.id ?? item.metadata?.id ?? `workout-${index + 1}`),
    type,
    title,
    startTime,
    endTime,
    durationMinutes,
    calories: toWholeNonNeg(item.calories ?? item.activeCalories ?? item.totalEnergyBurnedKcal),
    avgHr: toWholePositive(item.avgHr ?? item.averageHeartRateBpm ?? item.avgHeartRate),
  };
}

function buildRecord({ provider, date, steps, activeMinutes, zoneMinutes, workouts, restingHrBpm, vo2Max, syncedAt }) {
  const normalizedZones = normalizeZoneMinutes(zoneMinutes);
  const normalizedWorkouts = Array.isArray(workouts)
    ? workouts.map(normalizeWorkout).filter(Boolean)
    : [];
  const computedActive = activeMinutes ?? (normalizedZones.total > 0 ? normalizedZones.total : null);
  const resolvedDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? date
    : new Date().toISOString().slice(0, 10);

  return {
    schemaVersion: ACTIVITY_SCHEMA_VERSION,
    provider,
    date: resolvedDate,
    steps: toWholeNonNeg(steps),
    activeMinutes: toWholeNonNeg(computedActive),
    zoneMinutes: normalizedZones,
    workouts: normalizedWorkouts,
    vitals: {
      restingHrBpm: toWholePositive(restingHrBpm),
      vo2Max: toWholePositive(vo2Max),
    },
    activityLevel: classifyActivityLevel(toWholeNonNeg(steps), toWholeNonNeg(computedActive)),
    intensity: classifyIntensity(normalizedZones, toWholeNonNeg(computedActive)),
    syncedAt: toIso(syncedAt) || new Date().toISOString(),
  };
}

export function normalizeHealthConnectActivity(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const steps = Array.isArray(payload.stepsRecords)
    ? payload.stepsRecords.reduce((sum, r) => sum + (Number(r?.count) || 0), 0)
    : payload.steps ?? payload.stepsCount;
  const activeMinutes = payload.activeMinutes ?? payload.activeZoneMinutes?.total;
  const workouts = payload.exerciseSessions ?? payload.workouts ?? [];
  const restingHrBpm = payload.restingHeartRate?.beatsPerMinute ?? payload.restingHrBpm;
  const vo2Max = payload.vo2Max?.vo2MillilitersPerMinuteKilogram ?? payload.vo2Max;
  return buildRecord({
    provider: 'health-connect',
    date: payload.date,
    steps,
    activeMinutes,
    zoneMinutes: payload.activeZoneMinutes ?? payload.zoneMinutes,
    workouts,
    restingHrBpm,
    vo2Max,
    syncedAt: payload.syncedAt ?? payload.updatedAt,
  });
}

export function normalizeGoogleHealthActivity(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const summary = payload.dailyActivitySummary || payload.summary || payload;
  const workouts = payload.workouts ?? payload.sessions ?? [];
  return buildRecord({
    provider: 'google-health',
    date: summary.date ?? payload.date,
    steps: summary.steps ?? summary.stepCount,
    activeMinutes: summary.activeMinutes ?? summary.activeZoneMinutes?.total,
    zoneMinutes: summary.activeZoneMinutes ?? summary.zoneMinutes,
    workouts,
    restingHrBpm: summary.restingHeartRateBpm ?? payload.vitals?.restingHeartRateBpm,
    vo2Max: summary.vo2Max ?? payload.vitals?.vo2Max,
    syncedAt: payload.syncedAt ?? payload.lastSyncTime,
  });
}

export function normalizeAppleHealthKitActivity(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const metrics = payload.metrics || payload.quantities || payload;
  const workouts = payload.workouts ?? payload.hkWorkouts ?? [];
  return buildRecord({
    provider: 'apple-healthkit',
    date: payload.date ?? metrics.date,
    steps: metrics.stepCount ?? metrics.HKQuantityTypeIdentifierStepCount ?? metrics.steps,
    activeMinutes: metrics.appleExerciseTimeMinutes ?? metrics.HKQuantityTypeIdentifierAppleExerciseTime ?? metrics.activeMinutes,
    zoneMinutes: payload.heartRateZones ?? payload.zoneMinutes ?? {
      fatBurn: metrics.zone1Minutes ?? metrics.fatBurnMinutes ?? 0,
      cardio: metrics.zone2Minutes ?? metrics.cardioMinutes ?? 0,
      peak: metrics.zone3Minutes ?? metrics.peakMinutes ?? 0,
    },
    workouts,
    restingHrBpm: metrics.restingHeartRateBpm ?? metrics.HKQuantityTypeIdentifierRestingHeartRate,
    vo2Max: metrics.vo2Max ?? metrics.HKQuantityTypeIdentifierVO2Max,
    syncedAt: payload.exportedAt ?? payload.syncedAt,
  });
}

export function normalizeWearableActivityPayload(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const hint = String(raw.provider ?? raw.source ?? '').toLowerCase();
  if (hint === 'health-connect' || Array.isArray(raw.stepsRecords) || Array.isArray(raw.exerciseSessions)) {
    return normalizeHealthConnectActivity(raw);
  }
  if (hint === 'google-health' || raw.dailyActivitySummary) {
    return normalizeGoogleHealthActivity(raw);
  }
  if (hint === 'apple-healthkit' || raw.hkWorkouts || raw.metrics?.HKQuantityTypeIdentifierStepCount != null || raw.metrics?.appleExerciseTimeMinutes != null) {
    return normalizeAppleHealthKitActivity(raw);
  }
  if (raw.steps != null || raw.activeMinutes != null || raw.workouts != null || raw.vitals != null) {
    return buildRecord({
      provider: hint || 'unknown',
      date: raw.date,
      steps: raw.steps,
      activeMinutes: raw.activeMinutes,
      zoneMinutes: raw.zoneMinutes,
      workouts: raw.workouts,
      restingHrBpm: raw.vitals?.restingHrBpm ?? raw.restingHrBpm,
      vo2Max: raw.vitals?.vo2Max ?? raw.vo2Max,
      syncedAt: raw.syncedAt,
    });
  }
  return null;
}

/**
 * 6-hour cache for wearable non-sleep activity & vitals reads.
 */
export function createActivityCache({ ttlMs = ACTIVITY_CACHE_TTL_MS, now = () => Date.now() } = {}) {
  const entries = new Map();

  function getEntry(key) {
    const entry = entries.get(key);
    if (!entry) return null;
    if (now() - entry.cachedAt >= ttlMs) {
      entries.delete(key);
      return null;
    }
    return entry;
  }

  return {
    ttlMs,
    get(key) {
      return getEntry(key)?.value ?? null;
    },
    isFresh(key) {
      return getEntry(key) !== null;
    },
    set(key, value) {
      const cachedAt = now();
      entries.set(key, { value, cachedAt });
      return { value, cachedAt, expiresAt: cachedAt + ttlMs };
    },
    async getOrFetch(key, fetcher, { force = false } = {}) {
      if (!force) {
        const hit = getEntry(key);
        if (hit) {
          return {
            data: hit.value,
            cached: true,
            cachedAt: hit.cachedAt,
            expiresAt: hit.cachedAt + ttlMs,
          };
        }
      }
      const fresh = await fetcher();
      const stored = this.set(key, fresh);
      return {
        data: stored.value,
        cached: false,
        cachedAt: stored.cachedAt,
        expiresAt: stored.expiresAt,
      };
    },
    clear(key) {
      if (key == null) entries.clear();
      else entries.delete(key);
    },
  };
}

/**
 * Anonymized demo payloads across all three wearable providers.
 */
export function buildActivityDemoPayloads(referenceDate = new Date()) {
  const date = referenceDate.toISOString().slice(0, 10);
  const syncedAt = referenceDate.toISOString();

  return {
    'health-connect': {
      provider: 'health-connect',
      date,
      stepsRecords: [
        { count: 4200 },
        { count: 3150 },
        { count: 2900 },
      ],
      activeZoneMinutes: { fatBurn: 24, cardio: 18, peak: 8, total: 50 },
      exerciseSessions: [
        {
          id: 'hc-w1',
          exerciseType: 'EXERCISE_SESSION_TYPE_STRENGTH_TRAINING',
          title: 'Strength training',
          startTime: `${date}T07:15:00.000Z`,
          endTime: `${date}T07:55:00.000Z`,
          totalEnergyBurnedKcal: 265,
          averageHeartRateBpm: 128,
        },
        {
          id: 'hc-w2',
          exerciseType: 'EXERCISE_SESSION_TYPE_WALKING',
          title: 'Post-lunch walk',
          startTime: `${date}T13:20:00.000Z`,
          endTime: `${date}T13:35:00.000Z`,
          totalEnergyBurnedKcal: 68,
          averageHeartRateBpm: 102,
        },
      ],
      restingHeartRate: { beatsPerMinute: 58 },
      vo2Max: { vo2MillilitersPerMinuteKilogram: 44 },
      syncedAt,
    },
    'google-health': {
      provider: 'google-health',
      dailyActivitySummary: {
        date,
        steps: 7850,
        activeMinutes: 34,
        activeZoneMinutes: { fatBurn: 19, cardio: 12, peak: 3, total: 34 },
        restingHeartRateBpm: 61,
        vo2Max: 42,
      },
      workouts: [
        {
          id: 'gh-w1',
          type: 'brisk_walking',
          title: 'Brisk morning walk',
          durationMinutes: 30,
          calories: 145,
          avgHr: 114,
        },
      ],
      lastSyncTime: syncedAt,
    },
    'apple-healthkit': {
      provider: 'apple-healthkit',
      date,
      metrics: {
        HKQuantityTypeIdentifierStepCount: 11400,
        HKQuantityTypeIdentifierAppleExerciseTime: 56,
        HKQuantityTypeIdentifierRestingHeartRate: 56,
        HKQuantityTypeIdentifierVO2Max: 46,
      },
      heartRateZones: { fatBurn: 22, cardio: 24, peak: 10 },
      hkWorkouts: [
        {
          id: 'hk-w1',
          activityType: 'HKWorkoutActivityTypeTraditionalStrengthTraining',
          title: 'Upper body strength',
          durationSeconds: 2700,
          activeCalories: 310,
          avgHeartRate: 132,
        },
      ],
      exportedAt: syncedAt,
    },
    empty: null,
  };
}
