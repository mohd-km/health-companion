import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { createPushService } from '../push-scaffold.mjs';
import { createServer } from '../server.mjs';
import { REASONING_MODES } from '../composer.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('createPushService runs cleanly in optional demo mode when VAPID keys are unset', () => {
  const demoPush = createPushService({});
  assert.deepEqual(demoPush.getStatus(), {
    configured: false,
    mode: 'demo',
    publicKey: null,
    subject: null,
    subscriptionCount: 0,
  });

  const badSub = demoPush.subscribe({ endpoint: 'not-a-url' });
  assert.equal(badSub.ok, false);
  assert.equal(badSub.status, 400);

  const sub = demoPush.subscribe({
    endpoint: 'https://push.example.invalid/sub/123',
    keys: { p256dh: 'abc', auth: 'def' },
  });
  assert.equal(sub.ok, true);
  assert.equal(sub.mode, 'demo');
  assert.equal(sub.subscriptionCount, 1);

  const preview = demoPush.demoNotify({ title: 'Hydrate', body: 'Drink water', url: '/#diet' });
  assert.equal(preview.ok, true);
  assert.equal(preview.demo, true);
  assert.equal(preview.payload.url, '/#diet');

  const unsub = demoPush.unsubscribe('https://push.example.invalid/sub/123');
  assert.equal(unsub.ok, true);
  assert.equal(unsub.removed, true);
  assert.equal(unsub.subscriptionCount, 0);

  const configuredPush = createPushService({
    VAPID_PUBLIC_KEY: 'BTestPublicKey',
    VAPID_PRIVATE_KEY: 'TestPrivateKey',
    VAPID_SUBJECT: 'mailto:demo@example.com',
  });
  assert.equal(configuredPush.getStatus().configured, true);
  assert.equal(configuredPush.getStatus().mode, 'vapid');
  assert.equal(configuredPush.getStatus().publicKey, 'BTestPublicKey');
});

test('/api/push, Option A reasoning modes, Stop action, and Wave 1A static assets work cleanly', async t => {
  const receivedModes = [];
  const server = createServer({
    provider: {
      mode: 'demo',
      answer(_input, opts) {
        receivedModes.push(opts?.reasoningMode || 'auto');
        return `Reply in ${opts?.reasoningMode || 'auto'} mode.`;
      },
    },
    pushService: createPushService({}),
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;

  // Push API
  const pushStatus = await (await fetch(base + '/api/push')).json();
  assert.equal(pushStatus.configured, false);
  assert.equal(pushStatus.mode, 'demo');

  const demoNotifyRes = await fetch(base + '/api/push', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'demo-notify', title: 'Walk', body: '10 min post-meal walk', url: '/#exercise' }),
  });
  assert.equal(demoNotifyRes.status, 200);
  const demoNotify = await demoNotifyRes.json();
  assert.equal(demoNotify.payload.url, '/#exercise');

  // Option A reasoningMode + Stop action
  assert.deepEqual(REASONING_MODES, ['auto', 'fast', 'think']);
  let cookie;
  for (const reasoningMode of ['auto', 'fast', 'think']) {
    const res = await fetch(base + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify({ message: `Test ${reasoningMode}`, reasoningMode }),
    });
    cookie = res.headers.get('set-cookie')?.split(';')[0] || cookie;
    assert.equal(res.status, 200);
  }
  assert.deepEqual(receivedModes, ['auto', 'fast', 'think']);

  const invalidMode = await fetch(base + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify({ message: 'Bad mode', reasoningMode: 'local-only' }),
  });
  assert.equal(invalidMode.status, 400);

  const stopRes = await fetch(base + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify({ action: 'stop' }),
  });
  assert.equal(stopRes.status, 200);
  assert.equal((await stopRes.json()).stopped, true);

  // Static UI & SW checks
  for (const asset of ['/index.html', '/proactive-banner.js', '/activity-card.js', '/adapters/wearable-activity-adapter.js', '/sw.js']) {
    const res = await fetch(base + asset);
    assert.equal(res.status, 200, `Expected 200 for ${asset}`);
  }
  const swText = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(swText, /addEventListener\('push'/);
  assert.match(swText, /addEventListener\('notificationclick'/);
  const htmlText = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(htmlText, /id="proactive-banner-slot"/);
  assert.match(htmlText, /class="bottom-nav"/);
});
