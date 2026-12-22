import { mountExercise } from './exercise.js?v=24';
import { mountInputEngine } from './composer.js?v=3';
import { mountProactiveBanner } from './proactive-banner.js?v=2';

mountInputEngine(document.getElementById('input-engine'));

const TAB_ORDER = ['exercise', 'diet'];
const tabs = Array.from(document.querySelectorAll('[data-tab]'));
const exercise = document.getElementById('exercise');
const diet = document.getElementById('diet');

if ('serviceWorker' in navigator && window.self === window.top) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js?v=27', { type: 'module' }).catch(() => {});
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

async function openGuideForTab(tabName) {
  const target = tabName === 'diet' ? 'diet' : 'exercise';
  selectTab(target, true, true);
  if (target === 'diet') await loadDiet();
  const pane = target === 'diet' ? diet : exercise;
  const trigger = pane.querySelector('button.guide-card');
  trigger?.click();
}

const banner = mountProactiveBanner(document.getElementById('proactive-banner-slot'), {
  useApi: true,
  onNavigateTab: tabName => selectTab(tabName, true, true),
  onOpenGuide: tabName => openGuideForTab(tabName),
});

mountExercise(exercise, { onActivityChange: activity => banner.setActivity(activity) });
mountGuidelines(exercise, 'Exercise');
document.getElementById('diet-tab')?.addEventListener('pointerdown', loadDiet);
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

function syncGuideBodyLock() {
  document.documentElement.classList.toggle(
    'guide-modal-open',
    Boolean(document.querySelector('.guidelines-dialog[open]'))
  );
}

function mountGuidelines(pane, label) {
  const card = pane.querySelector('.guide-card');
  if (!card || card.tagName === 'BUTTON') return;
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
  trigger.addEventListener('click', () => {
    dialog.showModal();
    syncGuideBodyLock();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    syncGuideBodyLock();
    trigger.focus({ preventScroll: true });
  });
  card.replaceWith(trigger, dialog);
}

function closeGuidelines() {
  document.querySelector('.guidelines-dialog[open]')?.close();
  syncGuideBodyLock();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) closeGuidelines();
});
window.addEventListener('pageshow', closeGuidelines);

// Opening a card closes other cards in the same tab, except independent trackers.
document.addEventListener('toggle', e => {
  const el = e.target;
  if (!(el instanceof HTMLDetailsElement) || !el.open) return;
  if (el.id === 'daily-tracker' || el.id === 'sleep-score-card' || el.id === 'activity-vitals-card') return;
  const tab = el.closest('section');
  if (!tab) return;
  tab.querySelectorAll('details[open]').forEach(other => {
    if (
      other !== el &&
      other.id !== 'daily-tracker' &&
      other.id !== 'sleep-score-card' &&
      other.id !== 'activity-vitals-card' &&
      !other.contains(el) &&
      !el.contains(other)
    ) {
      other.open = false;
    }
  });
}, true);

// Horizontal swipe between Exercise and Diet tabs
(() => {
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let tracking = false;

  const dialogOwnsTouch = target => document.querySelector('dialog[open]') ||
    (target instanceof Element && target.closest('dialog, [role="dialog"]'));

  const hasHorizontalScroll = target => {
    for (let el = target; el && el !== document.body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth && /^(auto|scroll)$/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  };

  document.addEventListener('touchstart', e => {
    tracking = false;
    const target = e.target;
    if (e.touches.length !== 1 || dialogOwnsTouch(target)) return;
    if (!(target instanceof Element) || !target.closest('main.page')) return;
    if (target.closest('input, textarea, select, [data-sim], .sim-modes, iframe, .hc-chat-dock, .bottom-nav') || hasHorizontalScroll(target)) {
      return;
    }
    const { clientX, clientY } = e.touches[0];
    if (clientX < 24 || clientX > window.innerWidth - 24) return;
    startX = clientX;
    startY = clientY;
    startTime = Date.now();
    tracking = true;
  }, { passive: true });

  document.addEventListener('touchcancel', () => { tracking = false; }, { passive: true });

  document.addEventListener('touchend', e => {
    if (!tracking) return;
    tracking = false;
    if (e.changedTouches.length !== 1 || dialogOwnsTouch(e.target)) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    const dt = Date.now() - startTime;
    if (dt > 600 || Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const idx = TAB_ORDER.indexOf(activeTab);
    if (dx < 0 && idx < TAB_ORDER.length - 1) selectTab(TAB_ORDER[idx + 1], true, true);
    else if (dx > 0 && idx > 0) selectTab(TAB_ORDER[idx - 1], true, true);
  }, { passive: true });
})();
