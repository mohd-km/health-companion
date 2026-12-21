import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createProvider } from '../chat-provider.mjs';
import { deliveryState, MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS, validateAttachment } from '../composer.js';
import { createServer } from '../server.mjs';

async function localChat(t, provider) {
  const server = createServer({ provider });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  return { base, client() {
    let cookie;
    return async (payload, headers = {}) => {
      const response = await fetch(base + '/api/chat', {
        headers: {
          ...(cookie ? { Cookie: cookie } : {}),
          ...(payload == null ? {} : { 'Content-Type': 'application/json' }),
          ...headers
        },
        ...(payload == null ? {} : { method: 'POST', body: JSON.stringify(payload) })
      });
      cookie = response.headers.get('set-cookie')?.split(';')[0] || cookie;
      assert.equal(response.headers.get('cache-control'), 'no-store');
      return { status: response.status, ...(await response.json()) };
    };
  } };
}

test('demo chat explains setup, keeps browser sessions separate and clears history', async t => {
  const { client } = await localChat(t, createProvider({ HEALTH_AGENT_AUTO: '0' }));
  const chat = client();
  assert.deepEqual(await chat(), { status: 200, mode: 'demo', messages: [] });
  const result = await chat({ message: 'How do I warm up?' });
  assert.equal(result.messages.length, 2);
  assert.match(result.messages[1].text, /GEMINI_API_KEY.*OPENAI_API_KEY.*HEALTH_AGENT_CMD/);
  assert.deepEqual((await chat()).messages, result.messages);
  assert.deepEqual((await client()()).messages, []);
  assert.deepEqual((await chat({ action: 'clear' })).messages, []);
  assert.deepEqual((await chat()).messages, []);
});

test('fresh questions have fresh context, and replies follow the quoted branch only', async t => {
  const prompts = [];
  const { client } = await localChat(t, { mode: 'agent', answer(input) {
    prompts.push(input);
    return 'Answer ' + prompts.length;
  } });
  const chat = client();
  await chat();
  const first = (await chat({ message: 'Question one' })).messages;
  const second = (await chat({ message: 'Question two' })).messages;
  assert.notEqual(first[0].threadId, second[2].threadId);
  assert.deepEqual(prompts[1], [{ role: 'user', content: 'Question two' }]);
  await chat({ message: 'A sibling reply', replyTo: first[1].id });
  const followed = (await chat({ message: 'Try a different follow-up', replyTo: first[0].id })).messages;
  assert.equal(followed.at(-1).threadId, first[0].threadId);
  assert.equal(followed.at(-2).quote, 'Question one');
  assert.equal(followed.at(-2).replyTo, first[0].id);
  assert.deepEqual(prompts.at(-1).map(item => item.role), ['user', 'user']);
  assert.doesNotMatch(JSON.stringify(prompts.at(-1)), /sibling|Question two/);
  assert.match(prompts.at(-1).at(-1).content, /Replying to this quote: "Question one"/);
  assert.equal((await chat({ message: 'Unknown', replyTo: 'expired' })).status, 409);
});

test('clear wins against an in-flight reply and parallel sends are rejected', async t => {
  const started = Promise.withResolvers();
  const answer = Promise.withResolvers();
  const { client } = await localChat(t, { mode: 'agent', answer() {
    started.resolve();
    return answer.promise;
  } });
  const chat = client();
  await chat();
  const pending = chat({ message: 'Will be cleared' });
  await started.promise;
  try {
    assert.equal((await chat({ message: 'Parallel request' })).status, 409);
    assert.deepEqual((await chat({ action: 'clear' })).messages, []);
  } finally {
    answer.resolve('An old reply');
  }
  assert.deepEqual((await pending).messages, []);
  assert.deepEqual((await chat()).messages, []);
});

test('rejects invalid requests and keeps provider failures out of history', async t => {
  const { base, client } = await localChat(t, { mode: 'openai', answer() { throw new Error('test secret'); } });
  const chat = client();
  assert.equal((await chat({ message: '   ' })).status, 400);
  assert.equal((await chat({ message: 'x'.repeat(17_000) })).status, 400);
  assert.equal((await chat({ message: 'Hi' }, { Origin: 'https://other.invalid' })).status, 403);
  assert.equal((await chat({ message: 'Hi' }, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await fetch(base + '/.env.example')).status, 404);
  assert.equal((await fetch(base + '/chat-provider.mjs')).status, 404);
  const failure = await chat({ message: 'Valid request' });
  assert.equal(failure.status, 502);
  assert.doesNotMatch(failure.error, /test secret/);
  assert.deepEqual((await chat()).messages, []);
});

test('API providers forward only supplied turns and parse their text responses', async () => {
  const turns = [{ role: 'user', content: 'A warm-up' }];
  const gemini = createProvider({ GEMINI_API_KEY: 'test-key' }, async (url, options) => {
    assert.match(url, /generativelanguage\.googleapis\.com/);
    assert.equal(options.headers['x-goog-api-key'], 'test-key');
    const body = JSON.parse(options.body);
    assert.match(body.systemInstruction.parts[0].text, /Nutrition context supplied by the workspace/);
    assert.deepEqual(body.contents, [{ role: 'user', parts: [{ text: 'A warm-up' }] }]);
    return Response.json({ candidates: [{ content: { parts: [{ text: 'Warm up.' }] } }] });
  });
  const openai = createProvider({ OPENAI_API_KEY: 'test-key' }, async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization, 'Bearer test-key');
    const body = JSON.parse(options.body);
    assert.match(body.instructions, /Warm-up/i);
    assert.equal(body.store, false);
    assert.deepEqual(body.input, turns);
    return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text', text: 'Warm up.' }] }] });
  });
  assert.equal(await gemini.answer(turns), 'Warm up.');
  assert.equal(await openai.answer(turns), 'Warm up.');
});

test('an explicit CLI command takes priority and receives literal input on stdin', async () => {
  const provider = createProvider({
    ...process.env, GEMINI_API_KEY: 'placeholder',
    HEALTH_AGENT_CMD: `"${process.execPath}" -e "process.stdin.pipe(process.stdout)"`
  });
  assert.equal(provider.mode, 'agent');
  const message = '$(example) & | "quote"';
  const reply = await provider.answer([{ role: 'user', content: message }]);
  assert.match(reply, /Health Companion/);
  assert.equal(JSON.parse(reply.split('Conversation (JSON):\n')[1])[0].content, message);
});

test('editing a sent message updates text, marks edited, and refreshes its reply', async t => {
  const prompts = [];
  const { client } = await localChat(t, { mode: 'agent', answer(input) {
    prompts.push(input);
    return 'Reply to: ' + input.at(-1).content;
  } });
  const chat = client();
  const initial = (await chat({ message: 'How many warm-up sets?' })).messages;
  const userMsg = initial[0];
  const edited = await chat({ action: 'edit', id: userMsg.id, message: 'How many leg warm-up sets?' });
  assert.equal(edited.status, 200);
  assert.equal(edited.messages.length, 2);
  assert.equal(edited.messages[0].text, 'How many leg warm-up sets?');
  assert.equal(edited.messages[0].edited, true);
  assert.equal(edited.messages[1].text, 'Reply to: How many leg warm-up sets?');
  assert.equal((await chat({ action: 'edit', id: initial[1].id, message: 'Cannot edit assistant' })).status, 409);
  assert.equal((await chat({ action: 'edit', id: 'missing-id', message: 'Missing' })).status, 409);
  assert.equal((await chat({ action: 'edit', id: '', message: 'Empty id' })).status, 400);
});

test('plain-text attachments are validated, forwarded to the provider, and stored as metadata', async t => {
  const prompts = [];
  const { client } = await localChat(t, { mode: 'agent', answer(input) {
    prompts.push(input);
    return 'Reviewed attachment.';
  } });
  const chat = client();
  const ok = await chat({
    message: 'Check my log',
    attachments: [{ name: 'week.csv', text: 'day,strength\nMon,1\nTue,1' }]
  });
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.messages[0].attachments, [{ name: 'week.csv', size: 24 }]);
  assert.match(prompts[0][0].content, /Attached file "week\.csv":\nday,strength/);

  assert.equal((await chat({
    message: 'Bad type',
    attachments: [{ name: 'photo.png', text: 'binary' }]
  })).status, 400);
  assert.equal((await chat({
    message: 'Too many',
    attachments: [1, 2, 3, 4].map(n => ({ name: `f${n}.txt`, text: 'ok' }))
  })).status, 400);
  assert.equal((await chat({
    message: 'Too large',
    attachments: [{ name: 'big.txt', text: 'a'.repeat(MAX_ATTACHMENT_BYTES + 1) }]
  })).status, 400);
});

test('transient provider failure allows retry and composer helpers classify delivery and attachments', async t => {
  let attempt = 0;
  const { client } = await localChat(t, { mode: 'openai', answer() {
    attempt += 1;
    if (attempt === 1) throw new Error('temporary outage');
    return 'Recovered reply';
  } });
  const chat = client();
  assert.equal((await chat({ message: 'Retry me' })).status, 502);
  assert.deepEqual((await chat()).messages, []);
  const retried = await chat({ message: 'Retry me' });
  assert.equal(retried.status, 200);
  assert.equal(retried.messages[1].text, 'Recovered reply');

  assert.equal(validateAttachment({ name: 'notes.md', size: 100 }, 0), '');
  assert.match(validateAttachment({ name: 'notes.md', size: 100 }, MAX_ATTACHMENTS), /Attach up to 3/);
  assert.match(validateAttachment({ name: 'photo.jpg', size: 100 }, 0), /\.txt, \.md, \.csv or \.json/);
  assert.match(validateAttachment({ name: 'big.txt', size: MAX_ATTACHMENT_BYTES + 1 }, 0), /over 20 KB/);

  assert.equal(deliveryState({ role: 'assistant', id: 'a1' }, []), null);
  assert.equal(deliveryState({ role: 'user', id: 'u1', delivery: 'failed' }, []), 'failed');
  assert.equal(deliveryState({ role: 'user', id: 'u1' }, [{ role: 'user', id: 'u1' }]), 'sent');
  assert.equal(deliveryState({ role: 'user', id: 'u1' }, [
    { role: 'user', id: 'u1' }, { role: 'assistant', id: 'a1', replyTo: 'u1' }
  ]), 'answered');
});

test('nutrition schedule starts empty and follows the configured time zone and window', async () => {
  const { nutritionProfile, mealWindowAt } = await import('../nutrition-config.js');
  const midday = new Date('2026-03-01T12:30:00Z');
  assert.equal(mealWindowAt(nutritionProfile, midday), undefined);
  const window = { start: '13:00', end: '14:00', label: 'Lunch' };
  const profile = { timeZone: 'Europe/Berlin', mealWindows: [window] };
  assert.equal(mealWindowAt(profile, midday), window);
  assert.equal(mealWindowAt({ ...profile, timeZone: 'UTC' }, midday), undefined);
});
