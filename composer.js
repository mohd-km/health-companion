const icons = {
  clear: '<path d="M3 6h18M8 6V3h8v3m3 0-1 15H6L5 6m5 4v7m4-7v7"/>',
  confirm: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  send: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  reply: '<path d="m10 5-6 6 6 6M4 11h10a5 5 0 0 1 5 5v2"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zm9-13 4 4"/>',
  retry: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5"/>',
  attach: '<path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>',
  sending: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  sent: '<path d="m5 12 4 4L19 6"/>',
  answered: '<path d="m2 12 4 4L16 6M10 15l1 1L22 6"/>',
  failed: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3.5v.5"/>'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;

export const MAX_ATTACHMENTS = 3;
export const MAX_ATTACHMENT_BYTES = 20_000;
export const REASONING_MODES = Object.freeze(['auto', 'fast', 'think']);
export const COMPOSER_MODES = Object.freeze(['ask', 'modify']);
export function toggleComposerMode(mode) {
  return String(mode || 'ask').toLowerCase() === 'modify' ? 'ask' : 'modify';
}
const ATTACH_TYPES = /\.(txt|md|csv|json)$/i;
const deliveryLabels = { sending: 'Sending', sent: 'Sent', answered: 'Answered', failed: 'Not delivered' };

async function request(payload, _prototypeMode, { signal } = {}) {
  let response;
  try {
    response = await fetch('/api/chat', payload ? {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal
    } : { cache: 'no-store', signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new Error('Chat is offline. Reconnect and try again.');
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || 'Chat is unavailable. Try again.');
  return result;
}

export function validateAttachment(file, count) {
  if (count >= MAX_ATTACHMENTS) return `Attach up to ${MAX_ATTACHMENTS} files at a time.`;
  if (!ATTACH_TYPES.test(file.name)) return 'Attach plain text files: .txt, .md, .csv or .json.';
  if (file.size > MAX_ATTACHMENT_BYTES) return `${file.name} is over 20 KB.`;
  return '';
}

export function deliveryState(message, entries) {
  if (message.role !== 'user') return null;
  if (message.delivery) return message.delivery;
  return entries.some(item => item.role === 'assistant' && item.replyTo === message.id) ? 'answered' : 'sent';
}

export function mountInputEngine(root, { transport = request, prototype = false } = {}) {
  root.innerHTML = `
    <div class="hc-chat-dock">
      <div class="hc-chat-topbar">
        <div class="hc-chat-option-a" role="group" aria-label="Cloud response mode">
          <span class="hc-chat-cloud-tag">Cloud</span>
          <button type="button" class="hc-mode-pill" data-reasoning-mode="auto" aria-pressed="true">Auto</button>
          <button type="button" class="hc-mode-pill" data-reasoning-mode="fast" aria-pressed="false">Fast</button>
          <button type="button" class="hc-mode-pill" data-reasoning-mode="think" aria-pressed="false">Think</button>
        </div>
        ${prototype ? `<label class="hc-chat-mode"><span>Provider</span>
          <select aria-label="Prototype provider">
            <option value="api">API key</option><option value="agent">CLI agent</option>
          </select>
        </label>` : ''}
      </div>
      <div class="hc-chat-slot">
        <form class="hc-chat-form">
          <div class="hc-chat-quote" hidden>
            <span></span><button type="button" class="hc-icon" aria-label="Cancel reply">${icon('close')}</button>
          </div>
          <ul class="hc-chat-files" aria-label="Attachments" hidden></ul>
          <div class="hc-chat-row">
            <button type="button" class="hc-chat-history">History</button>
            <button type="button" class="hc-icon hc-chat-attach" aria-label="Attach text file" title="Attach text file">${icon('attach')}</button>
            <input type="file" class="hc-chat-file" accept=".txt,.md,.csv,.json,text/plain,text/markdown,text/csv,application/json" multiple hidden>
            <div class="hc-chat-input-box">
              <input name="message" aria-label="Ask questions about health" placeholder="Ask questions about health"
                required maxlength="2000" autocomplete="off">
              <button type="button" class="hc-chat-mode-toggle" data-composer-mode="ask" aria-pressed="false" aria-label="Mode: Ask. Switch to Modify">Ask</button>
            </div>
            <button type="button" class="hc-icon hc-chat-stop" aria-label="Stop" title="Stop generation" hidden>${icon('stop')}</button>
            <button type="submit" class="hc-icon hc-chat-send" aria-label="Send">${icon('send')}</button>
          </div>
        </form>
      </div>
    </div>
    <dialog class="hc-chat-dialog" aria-labelledby="hc-chat-title">
      <div class="hc-chat-panel">
        <header class="hc-chat-header">
          <h2 id="hc-chat-title">History</h2>
          <button type="button" class="hc-icon hc-chat-clear" aria-label="Clear history" title="Clear history">${icon('clear')}</button>
          <button type="button" class="hc-icon hc-chat-close" aria-label="Close" title="Close">${icon('close')}</button>
        </header>
        <ol class="hc-chat-messages" aria-label="Messages"></ol>
        <p class="hc-chat-status" role="status"></p>
        <div class="hc-chat-dialog-slot"></div>
      </div>
    </dialog>`;

  const find = selector => root.querySelector(selector);
  const dockWrap = find('.hc-chat-dock');
  const dock = find('.hc-chat-slot');
  const dialog = find('dialog');
  const dialogSlot = find('.hc-chat-dialog-slot');
  const form = find('form');
  const input = find('input[name="message"]');
  const fileInput = find('.hc-chat-file');
  const fileList = find('.hc-chat-files');
  const historyButton = find('.hc-chat-history');
  const messages = find('.hc-chat-messages');
  const status = find('.hc-chat-status');
  const quote = find('.hc-chat-quote');
  const clear = find('.hc-chat-clear');
  const send = find('.hc-chat-send');
  const stopBtn = find('.hc-chat-stop');
  const attach = find('.hc-chat-attach');
  const mode = find('select');
  const composerModeBtn = find('.hc-chat-mode-toggle');
  const reasoningButtons = Array.from(root.querySelectorAll('[data-reasoning-mode]'));
  let composerMode = 'ask';
  let reasoningMode = 'auto';
  let activeController = null;

  const setComposerMode = nextMode => {
    composerMode = nextMode === 'modify' ? 'modify' : 'ask';
    if (!composerModeBtn) return;
    const isMod = composerMode === 'modify';
    composerModeBtn.textContent = isMod ? 'Modify' : 'Ask';
    composerModeBtn.dataset.composerMode = composerMode;
    composerModeBtn.classList.toggle('is-modify', isMod);
    composerModeBtn.setAttribute('aria-pressed', String(isMod));
    composerModeBtn.setAttribute('aria-label', isMod ? 'Mode: Modify. Switch to Ask' : 'Mode: Ask. Switch to Modify');
    input.placeholder = isMod ? 'Describe a change to your plan' : 'Ask questions about health';
    input.setAttribute('aria-label', input.placeholder);
  };
  if (composerModeBtn) {
    composerModeBtn.addEventListener('click', () => setComposerMode(toggleComposerMode(composerMode)));
    window.addEventListener('hashchange', () => setComposerMode('ask'));
  }
  let replyTo = null;
  let editing = null;
  let clearing = false;
  let busy = false;
  let entries = [];
  let failed = [];
  let files = [];

  function syncDockHeight() {
    if (!dockWrap) return;
    const h = Math.ceil(dockWrap.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--hc-dock-height', `${h}px`);
  }
  if (typeof ResizeObserver === 'function' && dockWrap) {
    new ResizeObserver(syncDockHeight).observe(dockWrap);
  }
  requestAnimationFrame(syncDockHeight);

  for (const btn of reasoningButtons) {
    btn.addEventListener('click', () => {
      const next = btn.dataset.reasoningMode;
      if (!REASONING_MODES.includes(next)) return;
      reasoningMode = next;
      for (const b of reasoningButtons) {
        b.setAttribute('aria-pressed', String(b.dataset.reasoningMode === reasoningMode));
      }
    });
  }

  function setQuote(text) {
    quote.hidden = !text;
    quote.firstElementChild.textContent = text || '';
  }

  function selectReply(message) {
    editing = null;
    replyTo = message?.id || null;
    setQuote(message ? 'Replying to ' + message.text.slice(0, 160) : '');
  }

  function startEdit(message) {
    replyTo = null;
    editing = message?.id || null;
    setQuote(message ? 'Editing your message' : '');
    if (message) {
      input.value = message.text;
      clearFiles();
    }
  }

  function renderFiles() {
    fileList.replaceChildren(...files.map((file, index) => {
      const chip = document.createElement('li');
      chip.className = 'hc-chat-file-chip';
      const name = document.createElement('span');
      name.textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1000))} KB)`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'hc-icon';
      remove.setAttribute('aria-label', 'Remove ' + file.name);
      remove.innerHTML = icon('close');
      remove.addEventListener('click', () => {
        files.splice(index, 1);
        renderFiles();
        input.focus();
      });
      chip.append(name, remove);
      return chip;
    }));
    fileList.hidden = !files.length;
    attach.disabled = busy || files.length >= MAX_ATTACHMENTS || Boolean(editing);
  }

  function clearFiles() {
    files = [];
    renderFiles();
  }

  function messageRow(message, all) {
    const row = document.createElement('li');
    row.className = 'hc-chat-message hc-chat-' + message.role;
    const bubble = document.createElement('div');
    if (message.quote) {
      const quoted = document.createElement('blockquote');
      quoted.textContent = message.quote;
      bubble.append(quoted);
    }
    const text = document.createElement('p');
    text.textContent = message.text;
    bubble.append(text);
    if (message.attachments?.length) {
      const list = document.createElement('ul');
      list.className = 'hc-chat-attached';
      for (const file of message.attachments) {
        const item = document.createElement('li');
        item.textContent = file.name;
        list.append(item);
      }
      bubble.append(list);
    }
    const meta = document.createElement('div');
    meta.className = 'hc-chat-meta';
    const state = deliveryState(message, all);
    if (!message.local) {
      const reply = document.createElement('button');
      reply.type = 'button';
      reply.className = 'hc-chat-reply';
      reply.innerHTML = icon('reply') + 'Reply';
      reply.addEventListener('click', () => {
        selectReply(message);
        input.focus();
      });
      meta.append(reply);
    }
    if (message.role === 'user' && !message.local) {
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'hc-chat-reply hc-chat-edit';
      edit.innerHTML = icon('edit') + 'Edit';
      edit.addEventListener('click', () => {
        startEdit(message);
        renderFiles();
        input.focus();
      });
      meta.append(edit);
    }
    if (state === 'failed') {
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'hc-chat-reply hc-chat-retry';
      retry.innerHTML = icon('retry') + 'Retry';
      retry.addEventListener('click', () => retrySend(message));
      meta.append(retry);
    }
    if (message.edited) {
      const edited = document.createElement('span');
      edited.className = 'hc-chat-edited';
      edited.textContent = 'Edited';
      meta.append(edited);
    }
    if (state) {
      const tick = document.createElement('span');
      tick.className = 'hc-chat-delivery';
      tick.dataset.delivery = state;
      tick.setAttribute('role', 'img');
      tick.setAttribute('aria-label', deliveryLabels[state]);
      tick.title = deliveryLabels[state];
      tick.innerHTML = icon(state);
      meta.append(tick);
    }
    bubble.append(meta);
    row.append(bubble);
    return row;
  }

  function render() {
    const all = [...entries, ...failed];
    messages.replaceChildren();
    if (!all.length) {
      const empty = document.createElement('li');
      empty.className = 'hc-chat-empty';
      empty.textContent = 'Ask a question to start. Tap Reply on a message to continue its thread.';
      messages.append(empty);
    }
    for (const message of all) messages.append(messageRow(message, all));
    messages.scrollTop = messages.scrollHeight;
  }

  function armClear(armed) {
    clearing = armed;
    const label = armed ? 'Confirm clear history' : 'Clear history';
    clear.innerHTML = icon(armed ? 'confirm' : 'clear');
    clear.setAttribute('aria-label', label);
    clear.title = label;
    status.textContent = armed ? 'Tap again to clear all messages.' : '';
  }

  function open() {
    if (dialog.open) return;
    historyButton.hidden = true;
    dialogSlot.append(form);
    dialog.showModal();
    render();
  }

  function setBusy(value) {
    busy = value;
    clear.disabled = send.disabled = value;
    send.hidden = value;
    stopBtn.hidden = !value;
    renderFiles();
  }

  function stopGeneration() {
    if (!busy || !activeController) return;
    activeController.abort();
    activeController = null;
    if (!prototype) {
      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'stop' })
      }).catch(() => {});
    }
  }

  stopBtn.addEventListener('click', stopGeneration);

  async function update(payload, progress = '', pending = null) {
    if (busy) return false;
    armClear(false);
    setBusy(true);
    status.textContent = progress;
    if (pending) {
      failed = failed.filter(item => item.id !== pending.id);
      failed.push(pending);
      render();
    }
    const controller = new AbortController();
    activeController = controller;
    try {
      const requestPayload = payload && payload.action !== 'clear'
        ? { ...payload, reasoningMode }
        : payload;
      const result = await transport(requestPayload, mode?.value, { signal: controller.signal });
      entries = result.messages;
      if (pending) failed = failed.filter(item => item.id !== pending.id);
      if (payload?.action === 'clear') failed = [];
      if (replyTo && !entries.some(message => message.id === replyTo)) selectReply(null);
      if (editing && !entries.some(message => message.id === editing)) startEdit(null);
      render();
      status.textContent = payload?.action === 'clear' ? 'History cleared.' : '';
      return true;
    } catch (error) {
      if (error?.name === 'AbortError') {
        if (pending) failed = failed.filter(item => item.id !== pending.id);
        render();
        status.textContent = 'Generation stopped.';
        return false;
      }
      if (pending) pending.delivery = 'failed';
      render();
      status.textContent = error.message + (pending ? ' Tap Retry to send it again.' : '');
      return false;
    } finally {
      if (activeController === controller) activeController = null;
      setBusy(false);
    }
  }

  function retrySend(message) {
    if (busy) return;
    message.delivery = 'sending';
    update(message.payload, 'Waiting for a reply…', message);
  }

  historyButton.addEventListener('click', () => {
    open();
    update();
  });
  find('.hc-chat-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dock.append(form);
    historyButton.hidden = false;
    armClear(false);
    if (editing) input.value = '';
    selectReply(null);
    renderFiles();
    historyButton.focus();
  });
  quote.querySelector('button').addEventListener('click', () => {
    if (editing) input.value = '';
    selectReply(null);
    renderFiles();
    input.focus();
  });
  clear.addEventListener('click', () => {
    if (!clearing) return armClear(true);
    update({ action: 'clear' });
  });
  attach.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const picked = [...fileInput.files];
    fileInput.value = '';
    for (const file of picked) {
      const problem = validateAttachment(file, files.length);
      if (problem) {
        status.textContent = problem;
        break;
      }
      files.push({ name: file.name.slice(0, 120), size: file.size, text: await file.text() });
      status.textContent = '';
    }
    renderFiles();
    input.focus();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const draft = input.value;
    const message = draft.trim();
    if (!message || busy) return;
    const editId = editing;
    const sentReply = replyTo;
    const sentFiles = files;
    open();
    let payload;
    let pending = null;
    if (editId) {
      payload = { action: 'edit', id: editId, message };
    } else {
      payload = { message, replyTo: sentReply };
      if (sentFiles.length) payload.attachments = sentFiles.map(({ name, text }) => ({ name, text }));
      const target = entries.find(item => item.id === sentReply);
      pending = {
        id: 'local-' + Date.now(), role: 'user', text: message, local: true, delivery: 'sending', payload,
        quote: target?.text.slice(0, 160) || null, attachments: sentFiles.map(({ name, size }) => ({ name, size }))
      };
      clearFiles();
    }
    if (input.value === draft) input.value = '';
    if (replyTo === sentReply) selectReply(null);
    const ok = await update(payload, editId ? 'Updating the reply…' : 'Waiting for a reply…', pending);
    if (!ok && editId && !input.value) {
      input.value = draft;
      startEdit(entries.find(item => item.id === editId));
    }
    if (dialog.open) input.focus();
  });
  renderFiles();
}
