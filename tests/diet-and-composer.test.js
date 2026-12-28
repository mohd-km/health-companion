import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { EAT_GROUPS, NUTRITION_REFERENCE_TABS } from '../diet.js';
import { COMPOSER_MODES, toggleComposerMode } from '../composer.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Nutrition Reference exposes 4 tabs with single-value reference entries', () => {
  assert.deepEqual(
    NUTRITION_REFERENCE_TABS.map(t => t.id),
    ['energy', 'macros', 'vitamins', 'minerals'],
  );
  for (const tab of NUTRITION_REFERENCE_TABS) {
    assert.ok(tab.items.length >= 4, `Expected >=4 items in ${tab.id}`);
    for (const item of tab.items) {
      assert.doesNotMatch(item.value, /\d\s*[–-]\s*\d/, `Found range in ${tab.id}.${item.label}: ${item.value}`);
    }
  }
});

test('What to Eat flattens into 6 groups with single-value targets and visual + gram/mL servings', () => {
  assert.equal(EAT_GROUPS.length, 6);
  assert.deepEqual(
    EAT_GROUPS.map(g => g.title),
    ['Protein', 'Legumes', 'Fruits & veggies', 'Carbs', 'Fats', 'Drinks'],
  );
  for (const group of EAT_GROUPS) {
    assert.doesNotMatch(group.target, /\d\s*[–-]\s*\d/, `Found range in target for ${group.title}: ${group.target}`);
    assert.ok(group.foods.length >= 2, `Expected >=2 foods in ${group.title}`);
    for (const food of group.foods) {
      assert.doesNotMatch(food.serving, /\d\s*[–-]\s*\d/, `Found range in serving for ${food.label}: ${food.serving}`);
      assert.match(food.serving, /\(\d+\s*(g|mL)\)/, `Expected gram/mL measure in serving for ${food.label}: ${food.serving}`);
    }
  }
});

test('Composer exports curved Ask / Modify toggle and resets on hashchange', () => {
  assert.deepEqual(COMPOSER_MODES, ['ask', 'modify']);
  assert.equal(toggleComposerMode('ask'), 'modify');
  assert.equal(toggleComposerMode('modify'), 'ask');
  const composerJs = fs.readFileSync(path.join(root, 'composer.js'), 'utf8');
  assert.match(composerJs, /hc-chat-mode-toggle/);
  assert.match(composerJs, /hashchange/);
});

test('Health Companion showcase uses bumped cache-buster and clean jargon-free copy', () => {
  const html = fs.readFileSync(path.join(root, 'showcase/index.html'), 'utf8');
  assert.match(html, /\?v=20261228/);
  assert.match(html, /\/app\/index\.html\?v=20261228/);
  assert.ok(html.indexOf('>Connected Tools</h2>') < html.indexOf('>Open-Source Repository</h2>'));
  assert.doesNotMatch(html, /Option A|mkm-cloud|mkm-pc|Dual Token Bank|Stage 2|Tier-1|Tier-2|Wispr Flow/);
});
