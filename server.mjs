import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createProvider } from './chat-provider.mjs';
import { buildProactiveBannerState } from './proactive-banner.js';
import {
  buildActivityDemoPayloads,
  createActivityCache,
  normalizeWearableActivityPayload,
} from './adapters/wearable-activity-adapter.js';
import { createPushService } from './push-scaffold.mjs';
import {
  buildMedicalDemoRecords,
  createMedicalRecordsStore,
} from './adapters/medical-records-adapter.js';

const REASONING_MODES = new Set(['auto', 'fast', 'think']);

const root = path.dirname(fileURLToPath(import.meta.url));
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.webp': 'image/webp',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json'
};
const sessionCookie = 'hc-chat';
const sessionLifetime = 24 * 60 * 60;
const maxMessages = 100;
const maxAttachments = 3;
const maxAttachmentBytes = 20_000;
const attachTypes = /\.(txt|md|csv|json)$/i;

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req.setEncoding('utf8').iterator({ destroyOnReturn: false })) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 128_000) {
      req.resume();
      return null;
    }
  }
  try { return JSON.parse(raw); } catch { return null; }
}

function parseAttachments(raw) {
  if (raw == null) return [];
  if (!Array.isArray(raw) || raw.length > maxAttachments) return null;
  const parsed = [];
  for (const item of raw) {
    if (!item || typeof item.name !== 'string' || typeof item.text !== 'string') return null;
    const name = item.name.trim().slice(0, 120);
    if (!name || !attachTypes.test(name) || Buffer.byteLength(item.text, 'utf8') > maxAttachmentBytes) return null;
    parsed.push({ name, text: item.text, size: Buffer.byteLength(item.text, 'utf8') });
  }
  return parsed;
}

function formatUserContent(text, target, attachments = []) {
  const parts = [];
  if (target) parts.push(`Replying to this quote: ${JSON.stringify(target.text)}`);
  parts.push(text);
  for (const file of attachments) {
    parts.push(`Attached file ${JSON.stringify(file.name)}:\n${file.text}`);
  }
  return parts.join('\n\n');
}

function lineage(messages, target) {
  const context = [];
  let quoted = target;
  while (quoted && context.length < 12) {
    context.unshift({ role: quoted.role, content: quoted.text });
    quoted = messages.find(message => message.id === quoted.replyTo);
  }
  return context;
}

export function createServer({
  provider = createProvider(),
  pushService = createPushService(),
  activityCache = createActivityCache(),
  medicalStore = createMedicalRecordsStore({ initialRecords: buildMedicalDemoRecords() }),
  readMedicalFollowUp = null,
} = {}) {
  const sessions = new Map();
  const resolveMedicalFollowUp = typeof readMedicalFollowUp === 'function'
    ? readMedicalFollowUp
    : () => medicalStore.getSummary().bannerFollowUp;

  function isLocalOrigin(req) {
    const host = req.headers.host;
    return /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host || '') &&
      (!req.headers.origin || req.headers.origin === 'http://' + host);
  }

  async function chat(req, res) {
    if (!isLocalOrigin(req)) {
      return json(res, 403, { error: 'Open Health Companion on its local address.' });
    }
    if (req.method !== 'GET' && req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return json(res, 405, { error: 'Use GET or POST.' });
    }

    let body;
    let attachments = [];
    let reasoningMode = 'auto';
    if (req.method === 'POST') {
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
        return json(res, 415, { error: 'Send a JSON request.' });
      }
      body = await readJson(req);
      if (!body || typeof body !== 'object') {
        return json(res, 400, { error: 'Enter a question of up to 2,000 characters.' });
      }
      if (body.reasoningMode != null) {
        if (typeof body.reasoningMode !== 'string' || !REASONING_MODES.has(body.reasoningMode)) {
          return json(res, 400, { error: 'Choose auto, fast, or think mode.' });
        }
        reasoningMode = body.reasoningMode;
      }
      if (body.action !== 'clear' && body.action !== 'stop') {
        const validMessage = typeof body.message === 'string' && body.message.trim() && body.message.length <= 2000;
        if (!validMessage) {
          return json(res, 400, { error: 'Enter a question of up to 2,000 characters.' });
        }
        if (body.action === 'edit') {
          if (typeof body.id !== 'string' || !body.id.trim()) {
            return json(res, 400, { error: 'Select a sent message to edit.' });
          }
        } else {
          if (body.replyTo != null && typeof body.replyTo !== 'string') {
            return json(res, 400, { error: 'Enter a question of up to 2,000 characters.' });
          }
          attachments = parseAttachments(body.attachments);
          if (!attachments) {
            return json(res, 400, { error: 'Attach up to 3 plain-text files (.txt, .md, .csv or .json) up to 20 KB each.' });
          }
        }
      }
    }

    const now = Date.now();
    const id = (req.headers.cookie || '').match(/(?:^|;\s*)hc-chat=([\da-f-]{36})(?:;|$)/)?.[1];
    let session = sessions.get(id);
    if (!session || session.expiry <= now) {
      for (const [key, state] of sessions) {
        if (state.expiry <= now) sessions.delete(key);
      }
      if (sessions.size >= 128) return json(res, 503, { error: 'Chat is busy. Try again later.' });
      const newId = randomUUID();
      session = { messages: [], expiry: now + sessionLifetime * 1000, pending: false, version: 0 };
      sessions.set(newId, session);
      res.setHeader('Set-Cookie', `${sessionCookie}=${newId}; Path=/api/chat; HttpOnly; SameSite=Strict; Max-Age=${sessionLifetime}`);
    }

    const history = () => json(res, 200, { messages: session.messages, mode: provider.mode });
    if (req.method === 'GET') return history();
    if (body.action === 'clear') {
      session.version += 1;
      session.pending = false;
      session.messages = [];
      return history();
    }
    if (body.action === 'stop') {
      session.version += 1;
      session.pending = false;
      return json(res, 200, { stopped: true, messages: session.messages, mode: provider.mode });
    }
    if (session.pending) return json(res, 409, { error: 'Wait for the current reply.' });

    if (body.action === 'edit') {
      const existing = session.messages.find(item => item.id === body.id && item.role === 'user');
      if (!existing) {
        return json(res, 409, { error: 'That message is no longer in History.' });
      }
      const parent = existing.replyTo ? session.messages.find(item => item.id === existing.replyTo) : null;
      const trimmed = body.message.trim();
      const input = [
        ...lineage(session.messages, parent),
        { role: 'user', content: formatUserContent(trimmed, parent) }
      ];
      const version = session.version;
      session.pending = true;
      try {
        const answer = (await provider.answer(input, { reasoningMode }))?.trim();
        if (!answer) throw new Error('Empty answer');
        if (version === session.version) {
          existing.text = trimmed;
          existing.edited = true;
          const reply = session.messages.find(item => item.role === 'assistant' && item.replyTo === existing.id);
          if (reply) {
            reply.text = answer.slice(0, 4000);
          } else {
            session.messages.push({
              id: randomUUID(), role: 'assistant', threadId: existing.threadId, text: answer.slice(0, 4000), replyTo: existing.id
            });
            session.messages = session.messages.slice(-maxMessages);
          }
        }
        return history();
      } catch {
        return json(res, 502, { error: 'The configured provider could not answer. Check its key, model or CLI sign-in and try again.' });
      } finally {
        session.pending = false;
      }
    }

    const target = session.messages.find(item => item.id === body.replyTo);
    if (body.replyTo != null && !target) {
      return json(res, 409, { error: 'That reply is no longer in History. Start a fresh question.' });
    }
    const user = {
      id: randomUUID(), threadId: target?.threadId || randomUUID(), role: 'user',
      text: body.message.trim(), replyTo: target?.id || null, quote: target?.text.slice(0, 160) || null,
      ...(attachments.length ? { attachments: attachments.map(({ name, size }) => ({ name, size })) } : {})
    };
    const input = [
      ...lineage(session.messages, target),
      { role: 'user', content: formatUserContent(user.text, target, attachments) }
    ];
    const version = session.version;
    session.pending = true;
    try {
      const answer = (await provider.answer(input, { reasoningMode }))?.trim();
      if (!answer) throw new Error('Empty answer');
      if (version === session.version) {
        session.messages.push(user, {
          id: randomUUID(), role: 'assistant', threadId: user.threadId, text: answer.slice(0, 4000), replyTo: user.id
        });
        session.messages = session.messages.slice(-maxMessages);
      }
      return history();
    } catch {
      return json(res, 502, { error: 'The configured provider could not answer. Check its key, model or CLI sign-in and try again.' });
    } finally {
      session.pending = false;
    }
  }

  async function proactiveBanner(req, res, urlObj) {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return json(res, 405, { error: 'Use GET.' });
    }
    const state = urlObj.searchParams.get('state') || 'auto';
    const workoutLogged = urlObj.searchParams.get('logged') === '1';
    const providerKey = urlObj.searchParams.get('provider') || 'health-connect';
    const cachedActivity = await activityCache.getOrFetch(`demo:${providerKey}`, () => {
      const fixtures = buildActivityDemoPayloads();
      return normalizeWearableActivityPayload(fixtures[providerKey] ?? fixtures['health-connect']);
    });
    return json(res, 200, buildProactiveBannerState({
      state,
      workoutLogged,
      activity: cachedActivity.data,
      medical: await resolveMedicalFollowUp(),
    }));
  }

  async function medicalRecordsEndpoint(req, res) {
    if (!isLocalOrigin(req)) {
      return json(res, 403, { error: 'Open Health Companion on its local address.' });
    }
    if (req.method === 'GET') {
      return json(res, 200, medicalStore.getSummary());
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return json(res, 405, { error: 'Use GET or POST.' });
    }
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
      return json(res, 415, { error: 'Send a JSON request.' });
    }
    const body = await readJson(req);
    if (!body || typeof body !== 'object') {
      return json(res, 400, { error: 'Send a valid medical record payload.' });
    }
    if (body.action === 'close-followup') {
      const closed = medicalStore.closeFollowUp(body.id);
      if (!closed) return json(res, 404, { error: 'Follow-up not found.' });
      return json(res, 200, { closed, ...medicalStore.getSummary() });
    }
    try {
      const record = medicalStore.add(body);
      return json(res, 201, { record, ...medicalStore.getSummary() });
    } catch (err) {
      return json(res, 400, { error: err.message });
    }
  }

  async function wearableActivity(req, res, urlObj) {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return json(res, 405, { error: 'Use GET.' });
    }
    const providerKey = urlObj.searchParams.get('provider') || 'health-connect';
    const force = urlObj.searchParams.get('fresh') === '1';
    const result = await activityCache.getOrFetch(
      `demo:${providerKey}`,
      () => {
        const fixtures = buildActivityDemoPayloads();
        return normalizeWearableActivityPayload(fixtures[providerKey] ?? null);
      },
      { force }
    );
    return json(res, 200, {
      provider: providerKey,
      cached: result.cached,
      cachedAt: new Date(result.cachedAt).toISOString(),
      expiresAt: new Date(result.expiresAt).toISOString(),
      ttlMs: activityCache.ttlMs,
      record: result.data,
    });
  }

  async function pushEndpoint(req, res) {
    if (!isLocalOrigin(req)) {
      return json(res, 403, { error: 'Open Health Companion on its local address.' });
    }
    if (req.method === 'GET') {
      return json(res, 200, pushService.getStatus());
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return json(res, 405, { error: 'Use GET or POST.' });
    }
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
      return json(res, 415, { error: 'Send a JSON request.' });
    }
    const body = await readJson(req);
    if (!body || typeof body !== 'object') {
      return json(res, 400, { error: 'Send a JSON push action.' });
    }
    if (body.action === 'subscribe') {
      const out = pushService.subscribe(body.subscription);
      return json(res, out.status, out);
    }
    if (body.action === 'unsubscribe') {
      const out = pushService.unsubscribe(body.endpoint);
      return json(res, out.status, out);
    }
    if (body.action === 'demo-notify') {
      const out = pushService.demoNotify(body);
      return json(res, out.status, out);
    }
    return json(res, 400, { error: 'Use action: subscribe, unsubscribe, or demo-notify.' });
  }

  return http.createServer((req, res) => {
    const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = urlObj.pathname;
    if (pathname === '/api/chat') {
      chat(req, res).catch(() => json(res, 500, { error: 'Chat could not handle the request.' }));
      return;
    }
    if (pathname === '/api/proactive-banner') {
      proactiveBanner(req, res, urlObj).catch(() => json(res, 500, { error: 'Proactive banner unavailable.' }));
      return;
    }
    if (pathname === '/api/wearables/activity') {
      wearableActivity(req, res, urlObj).catch(() => json(res, 500, { error: 'Wearable activity unavailable.' }));
      return;
    }
    if (pathname === '/api/medical/records') {
      medicalRecordsEndpoint(req, res).catch(() => json(res, 500, { error: 'Medical records unavailable.' }));
      return;
    }
    if (pathname === '/api/push') {
      pushEndpoint(req, res).catch(() => json(res, 500, { error: 'Push endpoint unavailable.' }));
      return;
    }
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const type = MIME[path.extname(relative)];
    const isPublic = !relative.includes('..') && (
      (/^[\w.-]+$/.test(relative) && !relative.startsWith('.')) ||
      /^(assets|docs|adapters)\/[\w/.-]+\.[\w]+$/.test(relative)
    );
    const file = path.join(root, relative);
    if (!isPublic || !type || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': type });
    fs.createReadStream(file).pipe(res);
  });
}

function realpathOrResolve(p) {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}

if (process.argv[1] && realpathOrResolve(process.argv[1]) === realpathOrResolve(fileURLToPath(import.meta.url))) {
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    console.log('Health Companion server\n'
      + 'Usage: node server.mjs [--help]\n'
      + 'Env: PORT (default 4173), GEMINI_API_KEY, OPENAI_API_KEY, HEALTH_AGENT_CMD, HEALTH_AGENT_AUTO,\n'
      + '     VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT,\n'
      + '     BROWSER_BRIDGE_URL, INPUT_ENGINE_URL, MEMORY_HUB_URL, DISCORD_HEALTH_WEBHOOK.');
    process.exit(0);
  }
  const envFile = path.join(root, '.env');
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
  const port = Number(process.env.PORT || 4173);
  const server = createServer();
  server.listen(port, '127.0.0.1', () => {
    console.log('Health Companion running at http://127.0.0.1:' + server.address().port);
  });
}
