import { mountExercise } from './exercise.js?v=22';
import { mountInputEngine } from './composer.js?v=1';

mountInputEngine(document.getElementById('input-engine'));

const tabs = Array.from(document.querySelectorAll('[data-tab]'));
const exercise = document.getElementById('exercise');
const diet = document.getElementById('diet');

if ('serviceWorker' in navigator && window.self === window.top) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js?v=22').catch(() => {});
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
    .then(({ mountDiet }) => mountDiet(diet))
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

let activeTab = location.hash === '#diet' ? 'diet' : 'exercise';

function selectTab(nextName, scrollTop = false) {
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
  if (window.self === window.top) {
    try {
      const targetHash = `#${activeTab}`;
      if (location.hash !== targetHash) history.replaceState(null, '', targetHash);
    } catch {}
  }
  if (showDiet) loadDiet();
  if (scrollTop) window.scrollTo({ top: 0, behavior: 'instant' });
}

mountExercise(exercise);
document.getElementById('diet-tab').addEventListener('pointerdown', loadDiet);
// Quietly warm Diet tab in background once idle so switching to Diet is 0ms instant
if ('requestIdleCallback' in window) requestIdleCallback(() => loadDiet());
else setTimeout(() => loadDiet(), 1200);

for (const tab of tabs) {
  tab.addEventListener('click', e => {
    e.preventDefault();
    selectTab(tab.dataset.tab, true);
  });
}

selectTab(activeTab, false);

// Auto-collapse Guidelines whenever returning to the app
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' || document.visibilityState === 'visible') {
    document.querySelectorAll('.guide-card').forEach(g => { g.open = false; });
  }
});
window.addEventListener('pageshow', () => {
  document.querySelectorAll('.guide-card').forEach(g => { g.open = false; });
});

// Accordion auto-collapse: opening any card (including Guidelines) closes other open cards in the same tab (Weekly tracker and Sleep score stay independent)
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
