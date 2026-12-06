import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UNIFIED_SCHEMA_VERSION,
  buildDemoPayloads,
  computeSleepScore,
  deduplicateSleepRecords,
  normalizeAppleHealthKit,
  normalizeGoogleHealth,
  normalizeHealthConnect,
  normalizeStagePercentages,
  normalizeWearablePayload,
  scoreBand
} from '../adapters/wearable-sleep-adapter.js';
import { createServer } from '../server.mjs';

test('scoreBand classifies green (>=80), amber (65-79), low (<65), and empty', () => {
  assert.equal(scoreBand(92), 'good');
  assert.equal(scoreBand(80), 'good');
  assert.equal(scoreBand(79), 'fair');
  assert.equal(scoreBand(65), 'fair');
  assert.equal(scoreBand(64), 'low');
  assert.equal(scoreBand(0), 'low');
  assert.equal(scoreBand(null), 'empty');
  assert.equal(scoreBand(undefined), 'empty');
});

test('normalizeStagePercentages returns whole integers summing to 100', () => {
  const pct = normalizeStagePercentages({ deep: 97, rem: 103, light: 233, awake: 27 });
  assert.equal(pct.deep + pct.rem + pct.light + pct.awake, 100);
  for (const val of Object.values(pct)) {
    assert.equal(Number.isInteger(val), true);
  }
  assert.equal(normalizeStagePercentages({ deep: 0, rem: 0, light: 0, awake: 0 }), null);
});

test('normalizes Android Health Connect, Google Health API, and Apple HealthKit demo payloads across all score bands', () => {
  const demos = buildDemoPayloads();

  const hc = normalizeHealthConnect(demos['health-connect']);
  assert.equal(hc.length, 7);
  assert.equal(hc[0].schemaVersion, UNIFIED_SCHEMA_VERSION);
  assert.equal(hc[0].provider, 'health-connect');
  assert.equal(hc[0].band, 'good');
  assert.ok(hc[0].score >= 80);
  assert.equal(hc[0].vitals.restingHrBpm, 56);
  assert.equal(hc[0].vitals.spo2Pct, 98);
  assert.equal(hc[0].stagesPct.deep + hc[0].stagesPct.rem + hc[0].stagesPct.light + hc[0].stagesPct.awake, 100);

  const gh = normalizeGoogleHealth(demos['google-health']);
  assert.equal(gh.length, 7);
  assert.equal(gh[0].provider, 'google-health');
  assert.equal(gh[0].band, 'fair');
  assert.ok(gh[0].score >= 65 && gh[0].score <= 79);

  const hk = normalizeAppleHealthKit(demos['apple-healthkit']);
  assert.equal(hk.length, 7);
  assert.equal(hk[0].provider, 'apple-healthkit');
  assert.equal(hk[0].band, 'low');
  assert.ok(hk[0].score < 65);
  assert.equal(hk[0].vitals.spo2Pct, 95);
});

test('provider-agnostic normalizeWearablePayload auto-detects provider and handles invalid input safely', () => {
  const demos = buildDemoPayloads();
  assert.equal(normalizeWearablePayload(demos['health-connect'])[0].provider, 'health-connect');
  assert.equal(normalizeWearablePayload(demos['google-health'])[0].provider, 'google-health');
  assert.equal(normalizeWearablePayload(demos['apple-healthkit'])[0].provider, 'apple-healthkit');
  assert.deepEqual(normalizeWearablePayload(null), []);
  assert.deepEqual(normalizeWearablePayload({}), []);
  assert.equal(computeSleepScore({ durationMin: 0 }), null);
});

test('deduplicateSleepRecords is idempotent and prefers stage-enriched or newer updates', () => {
  const coarse = normalizeHealthConnect({
    sleepSession: {
      metadata: { id: 'dup-1', lastModifiedTime: '2026-12-06T06:00:00Z' },
      date: '2026-12-06',
      startTime: '2026-12-05T23:00:00Z',
      endTime: '2026-12-06T06:30:00Z'
    }
  });
  const staged = normalizeHealthConnect({
    sleepSession: {
      metadata: { id: 'dup-1', lastModifiedTime: '2026-12-06T06:05:00Z' },
      date: '2026-12-06',
      startTime: '2026-12-05T23:00:00Z',
      endTime: '2026-12-06T06:30:00Z',
      stages: [
        { stage: 'STAGE_TYPE_DEEP', durationMin: 90 },
        { stage: 'STAGE_TYPE_REM', durationMin: 95 },
        { stage: 'STAGE_TYPE_LIGHT', durationMin: 240 },
        { stage: 'STAGE_TYPE_AWAKE', durationMin: 25 }
      ]
    }
  });

  const merged = deduplicateSleepRecords(coarse, staged);
  assert.equal(merged.length, 1);
  assert.ok(merged[0].stagesPct);

  const reingested = deduplicateSleepRecords(merged, coarse);
  assert.equal(reingested.length, 1);
  assert.ok(reingested[0].stagesPct, 'must not overwrite staged record with coarse duplicate');
});

test('static server serves sleep UI and wearable adapter assets cleanly', async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    for (const urlPath of ['/sleep.js', '/sleep.css', '/adapters/wearable-sleep-adapter.js']) {
      const res = await fetch(`http://127.0.0.1:${port}${urlPath}`);
      assert.equal(res.status, 200, `expected 200 for ${urlPath}`);
    }
    const traversal = await fetch(`http://127.0.0.1:${port}/adapters/../package.json`);
    assert.equal(traversal.status, 404);
  } finally {
    server.close();
  }
});
