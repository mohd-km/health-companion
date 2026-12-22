import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { buildProactiveBannerState } from '../proactive-banner.js';
import { routeHealthGuidance } from '../health-guidance.js';
import { createServer } from '../server.mjs';

test('buildProactiveBannerState supports info, action, rest, and time-aware auto modes', () => {
  const tuesdayMorning = new Date('2026-12-22T09:00:00');
  const tuesdayEvening = new Date('2026-12-22T18:30:00');
  const sundayMidday = new Date('2026-12-20T12:00:00');

  const info = buildProactiveBannerState({ state: 'info', now: tuesdayMorning, activity: { steps: 8200 } });
  assert.equal(info.mode, 'info');
  assert.equal(info.tone, 'info');
  assert.match(info.detail, /Activity level is moderate/);
  assert.doesNotMatch(JSON.stringify(info), /8,200|8200/);

  const action = buildProactiveBannerState({ state: 'action', now: tuesdayMorning });
  assert.equal(action.mode, 'action');
  assert.equal(action.tone, 'caution');
  assert.equal(action.action.target, 'exercise');

  const profile = { timeZone: '', workoutDays: { 2: 'Strength' }, workoutReminderHour: 16,
    mealWindows: [], guidance: '' };
  assert.equal(buildProactiveBannerState({ now: tuesdayEvening }).mode, 'info');
  const autoEvening = buildProactiveBannerState({ state: 'auto', now: tuesdayEvening, profile, workoutLogged: false });
  assert.equal(autoEvening.mode, 'action');
  assert.equal(autoEvening.tone, 'caution');

  const autoLogged = buildProactiveBannerState({ state: 'auto', now: tuesdayEvening, profile, workoutLogged: true });
  assert.equal(autoLogged.mode, 'info');
  assert.equal(autoLogged.tone, 'good');

  const sundayRest = buildProactiveBannerState({ state: 'rest', now: sundayMidday });
  assert.equal(sundayRest.mode, 'info');
  assert.equal(sundayRest.state, 'rest');
  assert.equal(sundayRest.tone, 'good');
});

test('GET /api/proactive-banner returns normalized info and action payloads', async t => {
  const server = createServer({ readMedicalFollowUp: () => ({ open: true, detail: 'Review the open follow-up with your clinician.' }) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;

  const infoRes = await fetch(base + '/api/proactive-banner?state=info');
  assert.equal(infoRes.status, 200);
  const infoBody = await infoRes.json();
  assert.equal(infoBody.mode, 'info');
  assert.ok(infoBody.title.length > 0);
  assert.ok(infoBody.updatedAt);
  assert.deepEqual(infoBody.guidance.map(row => row.topic), ['Exercise', 'Diet', 'Medical']);

  const actionRes = await fetch(base + '/api/proactive-banner?state=action');
  assert.equal(actionRes.status, 200);
  const actionBody = await actionRes.json();
  assert.equal(actionBody.mode, 'action');
  assert.equal(actionBody.tone, 'caution');
  assert.equal(actionBody.action.label, 'Start workout');

  const badMethod = await fetch(base + '/api/proactive-banner', { method: 'POST' });
  assert.equal(badMethod.status, 405);
});

test('routes important nudges and clinical conversations without step counts', () => {
  const message = { title: 'Steps: 5,123', detail: 'Walked 5,123 steps', important: true };
  const nudge = routeHealthGuidance(message);
  assert.deepEqual([nudge.banner, nudge.push, nudge.discord], [true, true, null]);
  const checkup = routeHealthGuidance({ ...message, category: 'medical', needsReply: true });
  assert.deepEqual([checkup.banner, checkup.push, checkup.discord], [false, false, '#health']);
  assert.doesNotMatch(JSON.stringify({ nudge, checkup }), /5,123/);
});
