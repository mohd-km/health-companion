import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  buildMedicalDemoRecords,
  computeBiomarkerTrends,
  computeLongevitySummary,
  createMedicalRecordsStore,
  extractOpenMedicalFollowUps,
} from '../adapters/medical-records-adapter.js';
import { createHealthIntegrations } from '../health-hooks.js';
import {
  PROACTIVE_COOLDOWN_MS,
  buildProactiveBannerState,
  shouldEmitProactiveNudge,
} from '../proactive-banner.js';
import { createServer } from '../server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('medical records store computes longitudinal biomarker trends, biological age gap, and open follow-ups', () => {
  let persistedCount = 0;
  const store = createMedicalRecordsStore({
    initialRecords: buildMedicalDemoRecords(),
    persist(rows) { persistedCount = rows.length; },
  });

  const summary = store.getSummary();
  assert.equal(summary.records.length, 2);
  assert.equal(summary.longevity.latestBiologicalAge, 31);
  assert.equal(summary.longevity.chronologicalAge, 34);
  assert.equal(summary.longevity.biologicalAgeGap, -3);
  assert.equal(summary.longevity.biologicalAgeDelta, -2);
  assert.equal(summary.longevity.longevityTrend, 'improving');
  assert.equal(summary.openFollowUps.length, 1);
  assert.equal(summary.bannerFollowUp.open, true);

  const trends = computeBiomarkerTrends(store.list());
  const hba1c = trends.find(t => t.key === 'hba1c');
  assert.equal(hba1c.latestValue, 5.3);
  assert.equal(hba1c.direction, 'improving');
  assert.equal(hba1c.latestStatus, 'optimal');

  const vitD = trends.find(t => t.key === 'vitamin_d');
  assert.equal(vitD.latestValue, 36);
  assert.equal(vitD.direction, 'improving');

  store.add({
    id: 'extra-lab-2027-01',
    title: 'January check-up panel',
    recordedAt: '2027-01-10',
    chronologicalAge: 34,
    biologicalAge: 30,
    biomarkers: [{ key: 'apob', value: 74 }],
    followUps: [{ id: 'fu-jan', title: 'Review lipid panel', detail: 'Check with clinician.', dueDate: '2027-02-01' }],
  });
  assert.equal(persistedCount, 3);
  const longevity = computeLongevitySummary(store.list());
  assert.equal(longevity.latestBiologicalAge, 30);
  assert.equal(extractOpenMedicalFollowUps(store.list()).length, 2);

  store.closeFollowUp('fu-jan');
  assert.equal(extractOpenMedicalFollowUps(store.list()).length, 1);
});

test('GET/POST /api/medical/records persists records locally and surfaces open follow-ups in banner', async t => {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;

  const initial = await (await fetch(base + '/api/medical/records')).json();
  assert.equal(initial.records.length, 2);
  assert.equal(initial.longevity.longevityTrend, 'improving');

  const addRes = await fetch(base + '/api/medical/records', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Follow-up lab upload',
      recordedAt: '2027-01-05',
      biomarkers: [{ key: 'fasting_glucose', value: 86 }],
      followUps: [{ id: 'fu-upload', title: 'Discuss fasting glucose', dueDate: '2027-01-20' }],
    }),
  });
  assert.equal(addRes.status, 201);
  const added = await addRes.json();
  assert.equal(added.records.length, 3);

  const banner = await (await fetch(base + '/api/proactive-banner?state=auto')).json();
  assert.equal(banner.channel, 'health');
  assert.equal(banner.cooldownMs, PROACTIVE_COOLDOWN_MS);
  const medRow = banner.guidance.find(row => row.topic === 'Medical');
  assert.ok(medRow);
  assert.equal(medRow.title, 'Discuss fasting glucose');
});

test('proactive banner enforces 3-day cooldown, sleep snapshot, and isolated health channel', () => {
  const now = new Date('2027-01-10T10:00:00Z');
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const fourDaysAgo = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString();

  assert.equal(shouldEmitProactiveNudge({ lastSentAt: twoDaysAgo, now }), false);
  assert.equal(shouldEmitProactiveNudge({ lastSentAt: fourDaysAgo, now }), true);

  const cooled = buildProactiveBannerState({
    state: 'info',
    now,
    activity: { steps: 7500 },
    sleep: { score: 84 },
    lastNudgeAt: twoDaysAgo,
  });
  assert.equal(cooled.channel, 'health');
  assert.equal(cooled.nudgeReady, false);
  assert.equal(cooled.snapshot.sleepScore, 84);
  assert.match(cooled.detail, /Sleep score 84/);
});

test('health interconnectivity hooks work standalone and with connected endpoints', async () => {
  const standalone = createHealthIntegrations();
  const bookingDry = await standalone.browserBooking.requestAssist({
    kind: 'lab',
    clinic: 'City Diagnostics',
    preferredWindow: 'Saturday morning',
    notes: 'Walked 6,500 steps before fasting.',
  });
  assert.equal(bookingDry.mode, 'standalone');
  assert.equal(bookingDry.delivered, false);
  assert.equal(bookingDry.payload.autoSubmit, false);
  assert.equal(bookingDry.payload.requiresOwnerConfirmation, true);
  assert.doesNotMatch(bookingDry.payload.notes, /6,500/);

  const calls = [];
  const connected = createHealthIntegrations({
    browserBridgeUrl: 'https://browser.example.com/assist',
    inputEngineUrl: 'https://input.example.com/turn',
    memoryHubUrl: 'https://hub.example.com/approvals',
    discordHealthWebhook: 'https://discord.example.com/health',
    async fetchImpl(url, init) {
      calls.push({ url, body: JSON.parse(init.body) });
      return { ok: true, status: 200 };
    },
  });

  const turn = await connected.inputEngine.sendTurn({ message: 'Compare ApoB trend', mode: 'modify', reasoningMode: 'think' });
  assert.equal(turn.delivered, true);
  assert.equal(turn.payload.mode, 'modify');

  const approval = await connected.memoryHub.submitApproval({ title: 'Confirm lab slot', detail: 'Saturday 8 am' });
  assert.equal(approval.delivered, true);
  assert.equal(approval.payload.requiresApproval, true);

  const now = new Date('2027-01-10T10:00:00Z');
  const blockedAlert = await connected.discordAlerts.sendAlert({
    title: 'Weekly check-in',
    detail: 'Walked 8,000 steps',
    important: false,
    lastSentAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    now,
  });
  assert.equal(blockedAlert.delivered, false);
  assert.equal(blockedAlert.reason, 'cooldown_active');

  const sentAlert = await connected.discordAlerts.sendAlert({
    title: 'Open lab follow-up',
    detail: 'Walked 8,000 steps',
    important: true,
    now,
  });
  assert.equal(sentAlert.delivered, true);
  assert.equal(sentAlert.payload.channel, 'health');
  assert.equal(sentAlert.payload.isolatedChannel, true);
  assert.doesNotMatch(sentAlert.payload.detail, /8,000/);
  assert.equal(calls.length, 3);
});

test('README and showcase follow voice signature with zero em-dashes, exclamation marks, or banned terms', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const showcase = fs.readFileSync(path.join(root, 'showcase/index.html'), 'utf8');
  assert.match(readme, /## Quickstart/);
  assert.match(readme, /## Configuration/);
  assert.equal(/\u2014/.test(readme), false);
  assert.equal(/\u2014/.test(showcase), false);
  assert.equal(/markdown files/i.test(readme), false);
  assert.equal(/markdown files/i.test(showcase), false);
  assert.equal(/job search|resume spam|cold-outreach/i.test(readme), false);
  assert.equal(/job search|resume spam|cold-outreach/i.test(showcase), false);
  assert.equal(/!/.test(readme.replace(/!\[[^\]]*\]\([^)]+\)/g, '')), false);
});
