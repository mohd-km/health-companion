import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultPplSession, sessions, splits } from '../exercise.js';
import { cards } from '../exercise-data.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Push / Pull / Legs tabs are ordered Pull, Push, Legs and pre-selected by local weekday', () => {
  assert.deepEqual(splits[0].sessions, ['pull', 'push', 'legs']);
  // Local dates in December 2026: 7=Mon, 8=Tue, 9=Wed, 10=Thu, 11=Fri, 12=Sat, 13=Sun
  assert.equal(defaultPplSession(new Date(2026, 11, 7, 10, 0)), 'pull');
  assert.equal(defaultPplSession(new Date(2026, 11, 8, 10, 0)), 'push');
  assert.equal(defaultPplSession(new Date(2026, 11, 9, 10, 0)), 'legs');
  assert.equal(defaultPplSession(new Date(2026, 11, 10, 10, 0)), 'pull');
  assert.equal(defaultPplSession(new Date(2026, 11, 11, 10, 0)), 'push');
  assert.equal(defaultPplSession(new Date(2026, 11, 12, 10, 0)), 'legs');
  assert.equal(defaultPplSession(new Date(2026, 11, 13, 10, 0)), 'pull');
});

test('Basic split provides Basic Upper and Basic Lower with valid warm-up and cool-down cards', async () => {
  const basicSplit = splits[2];
  assert.equal(basicSplit.title, 'Basic');
  assert.equal(basicSplit.short, 'Basic');
  assert.deepEqual(basicSplit.sessions, ['basic-upper', 'basic-lower']);

  const upper = sessions['basic-upper'];
  const lower = sessions['basic-lower'];
  assert.equal(upper.tab, 'Upper');
  assert.equal(upper.title, 'Basic Upper');
  assert.equal(upper.includeCardio, false);
  assert.equal(lower.tab, 'Lower');
  assert.equal(lower.title, 'Basic Lower');
  assert.equal(lower.includeCardio, true);

  for (const session of [upper, lower]) {
    for (const cardId of [...session.warmUpCards, ...session.coolDownCards]) {
      assert.ok(cards[cardId], `expected card ${cardId} to exist in exercise-data.js`);
    }
  }

  const exerciseSrc = await fs.readFile(path.join(ROOT_DIR, 'exercise.js'), 'utf8');
  assert.doesNotMatch(exerciseSrc, /Home workout|Home A|Home B|drive\.google\.com/);
});
