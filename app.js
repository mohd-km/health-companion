import { mountExercise } from './exercise.js?v=23';
import { mountInputEngine } from './composer.js?v=2';

mountInputEngine(document.getElementById('input-engine'));

const tabs = Array.from(document.querySelectorAll('[data-tab]'));
const exercise = document.getElementById('exercise');
const diet = document.getElementById('diet');

if ('serviceWorker' in navigator && window.self === window.top) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js?v=25').catch(() => {});
  });
}

let dietReady;
let dietAttempt = 0;
function loadDiet() {
  if (dietReady) return dietReady;
  const status = document.createElement('p');
  status.className = 'loading-note';
  status.setAttribute('role', 'status');
  status.textContent = 'Loading Diet…';
  diet.replaceChildren(status);
  const attempt = dietAttempt++;
  const content = attempt ? import(`./diet.js?v=20&retry=${attempt}`) : import('./diet.js?v=20');
  dietReady = content
    .then(({ mountDiet }) => {
      mountDiet(diet);
      mountGuidelines(diet, 'Diet');
    })
    .catch(() => {
      dietReady = null;
      status.textContent = 'Could not load Diet. ';
      const retry = document.createElement('button');
      retry.className = 'refresh-btn';
      retry.type = 'button';
      retry.textContent = 'Retry';
      retry.addEventListener('click', loadDiet, { once: true });
      status.append(retry);
    });
  return dietReady;
}

function resolveTab(value = '') {
  const name = value.replace(/^#?\/*/, '').split('?')[0].trim().toLowerCase();
  return tabs.find(tab => tab.dataset.tab === name)?.dataset.tab;
}

const search = new URLSearchParams(location.search);
let activeTab = resolveTab(search.get('tab') ?? '') || resolveTab(search.get('sub_tag') ?? '')
  || resolveTab(location.hash) || 'exercise';

function selectTab(nextName, scrollTop = false, updateAddress = false) {
  if (activeTab !== nextName) closeGuidelines();
  activeTab = nextName === 'diet' ? 'diet' : 'exercise';
  const showDiet = activeTab === 'diet';
  for (const tab of tabs) {
    const isSelected = tab.dataset.tab === activeTab;
    const pane = document.getElementById(tab.getAttribute('aria-controls'));
    if (!isSelected && !pane.hidden) pane.dispatchEvent(new Event('health:deactivate'));
    tab.setAttribute('aria-selected', String(isSelected));
    if (isSelected) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
    tab.tabIndex = isSelected ? 0 : -1;
    pane.hidden = !isSelected;
    if (isSelected) pane.dispatchEvent(new Event('health:activate'));
  }
  if (updateAddress && window.self === window.top) {
    const url = new URL(location.href);
    url.searchParams.delete('tab');
    url.searchParams.delete('sub_tag');
    url.hash = activeTab;
    history.replaceState(null, '', url);
  }
  if (showDiet) loadDiet();
  if (scrollTop) window.scrollTo({ top: 0, behavior: 'instant' });
}

mountExercise(exercise);
mountGuidelines(exercise, 'Exercise');
document.getElementById('diet-tab').addEventListener('pointerdown', loadDiet);
// Quietly warm Diet tab in background once idle so switching to Diet is 0ms instant
if ('requestIdleCallback' in window) requestIdleCallback(() => loadDiet());
else setTimeout(() => loadDiet(), 1200);

for (const tab of tabs) {
  tab.addEventListener('click', e => {
    e.preventDefault();
    selectTab(tab.dataset.tab, true, true);
  });
}

selectTab(activeTab, false);

window.addEventListener('hashchange', () => {
  const next = resolveTab(location.hash);
  if (next && next !== activeTab) selectTab(next);
});

function mountGuidelines(pane, label) {
  const card = pane.querySelector('.guide-card');
  const summary = card.querySelector('summary');
  const content = card.querySelector('.card-body');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'section-card guide-card';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.append(...summary.childNodes);
  trigger.querySelector('.count-pill')?.remove();

  const dialog = document.createElement('dialog');
  dialog.className = 'guidelines-dialog';
  const headingId = `${label.toLowerCase()}-guidelines-title`;
  dialog.setAttribute('aria-labelledby', headingId);
  dialog.innerHTML = `<form method="dialog">
    <h2 id="${headingId}">${label} guidelines</h2>
    <button type="submit" class="refresh-btn" autofocus>Close</button>
  </form>`;
  dialog.append(content);
  trigger.addEventListener('click', () => dialog.showModal());
  card.replaceWith(trigger, dialog);
}

function closeGuidelines() {
  document.querySelector('.guidelines-dialog[open]')?.close();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) closeGuidelines();
});
window.addEventListener('pageshow', closeGuidelines);

// Opening a card closes other cards in the same tab, except independent trackers.
document.addEventListener('toggle', e => {
  const el = e.target;
  if (!(el instanceof HTMLDetailsElement) || !el.open) return;
  if (el.id === 'daily-tracker' || el.id === 'sleep-score-card') return;
  const tab = el.closest('section');
  if (!tab) return;
  tab.querySelectorAll('details[open]').forEach(other => {
    if (other !== el && other.id !== 'daily-tracker' && other.id !== 'sleep-score-card' && !other.contains(el) && !el.contains(other)) {
      other.open = false;
    }
  });
}, true);
