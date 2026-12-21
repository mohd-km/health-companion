import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import {
  ACTIVITY_CACHE_TTL_MS,
  ACTIVITY_SCHEMA_VERSION,
  buildActivityDemoPayloads,
  createActivityCache,
  normalizeWearableActivityPayload,
} from '../adapters/wearable-activity-adapter.js';
import { createServer } from '../server.mjs';

test('normalizes Health Connect, Google Health, and Apple HealthKit non-sleep activity & vitals', () => {
  const fixtures = buildActivityDemoPayloads(new Date('2026-12-21T12:00:00.000Z'));

  const hc = normalizeWearableActivityPayload(fixtures['health-connect']);
  assert.equal(hc.schemaVersion, ACTIVITY_SCHEMA_VERSION);
  assert.equal(hc.provider, 'health-connect');
  assert.equal(hc.steps, 10250);
  assert.equal(hc.activeMinutes, 50);
  assert.deepEqual(hc.zoneMinutes, { fatBurn: 24, cardio: 18, peak: 8, total: 50 });
  assert.equal(hc.workouts.length, 2);
  assert.equal(hc.workouts[0].durationMinutes, 40);
  assert.equal(hc.vitals.restingHrBpm, 58);
  assert.equal(hc.vitals.vo2Max, 44);
  assert.equal(hc.activityLevel, 'high');

  const gh = normalizeWearableActivityPayload(fixtures['google-health']);
  assert.equal(gh.provider, 'google-health');
  assert.equal(gh.steps, 7850);
  assert.equal(gh.activeMinutes, 34);
  assert.equal(gh.vitals.restingHrBpm, 61);
  assert.equal(gh.vitals.vo2Max, 42);
  assert.equal(gh.activityLevel, 'medium');

  const hk = normalizeWearableActivityPayload(fixtures['apple-healthkit']);
  assert.equal(hk.provider, 'apple-healthkit');
  assert.equal(hk.steps, 11400);
  assert.equal(hk.activeMinutes, 56);
  assert.equal(hk.zoneMinutes.total, 56);
  assert.equal(hk.workouts[0].durationMinutes, 45);
  assert.equal(hk.vitals.restingHrBpm, 56);
  assert.equal(hk.vitals.vo2Max, 46);
  assert.equal(hk.intensity, 'high');

  assert.equal(normalizeWearableActivityPayload(null), null);
  assert.equal(normalizeWearableActivityPayload({}), null);
});

test('createActivityCache enforces 6-hour TTL and supports forced refresh', async () => {
  assert.equal(ACTIVITY_CACHE_TTL_MS, 6 * 60 * 60 * 1000);
  let clock = 1_700_000_000_000;
  let calls = 0;
  const cache = createActivityCache({ now: () => clock });

  const first = await cache.getOrFetch('hc', () => ({ steps: 5000 + (++calls) }));
  assert.equal(first.cached, false);
  assert.equal(first.data.steps, 5001);
  assert.equal(cache.isFresh('hc'), true);

  // Within 6h -> cache hit
  clock += 5 * 60 * 60 * 1000;
  const second = await cache.getOrFetch('hc', () => ({ steps: 5000 + (++calls) }));
  assert.equal(second.cached, true);
  assert.equal(second.data.steps, 5001);
  assert.equal(calls, 1);

  // Forced refresh bypasses cache
  const forced = await cache.getOrFetch('hc', () => ({ steps: 5000 + (++calls) }), { force: true });
  assert.equal(forced.cached, false);
  assert.equal(forced.data.steps, 5002);
  assert.equal(calls, 2);

  // After 6h -> expired and refetched
  clock += ACTIVITY_CACHE_TTL_MS + 1000;
  assert.equal(cache.isFresh('hc'), false);
  const expired = await cache.getOrFetch('hc', () => ({ steps: 5000 + (++calls) }));
  assert.equal(expired.cached, false);
  assert.equal(expired.data.steps, 5003);
  assert.equal(calls, 3);
});

test('GET /api/wearables/activity serves normalized activity with 6h caching', async t => {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;

  const r1 = await fetch(base + '/api/wearables/activity?provider=google-health');
  assert.equal(r1.status, 200);
  const b1 = await r1.json();
  assert.equal(b1.cached, false);
  assert.equal(b1.ttlMs, ACTIVITY_CACHE_TTL_MS);
  assert.equal(b1.record.provider, 'google-health');
  assert.equal(b1.record.steps, 7850);

  const r2 = await fetch(base + '/api/wearables/activity?provider=google-health');
  const b2 = await r2.json();
  assert.equal(b2.cached, true);

  const r3 = await fetch(base + '/api/wearables/activity?provider=google-health&fresh=1');
  const b3 = await r3.json();
  assert.equal(b3.cached, false);
});
