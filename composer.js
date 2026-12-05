const icons = {
  clear: '<path d="M3 6h18M8 6V3h8v3m3 0-1 15H6L5 6m5 4v7m4-7v7"/>',
  confirm: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  send: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  reply: '<path d="m10 5-6 6 6 6M4 11h10a5 5 0 0 1 5 5v2"/>'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;

async function request(payload) {
  let response;
  try {
    response = await fetch('/api/chat', payload ? {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    } : { cache: 'no-store' });
  } catch {
    throw new Error('Chat is offline. Reconnect and try again.');
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || 'Chat is unavailable. Try again.');
  return result;
}

export function mountInputEngine(root, { transport = request, prototype = false } = {}) {
  root.innerHTML = `
    <div class="hc-chat-dock">
      ${prototype ? `<label class="hc-chat-mode">Prototype provider
        <select aria-label="Prototype provider">
          <option value="api">API key</option><option value="agent">CLI agent</option>
        </select>
      </label>` : ''}
      <div class="hc-chat-slot">
        <form class="hc-chat-form">
          <div class="hc-chat-quote" hidden>
            <span></span><button type="button" class="hc-icon" aria-label="Cancel reply">${icon('close')}</button>
          </div>
          <div class="hc-chat-row">
            <button type="button" class="hc-chat-history">History</button>
            <input name="message" aria-label="Ask questions about health" placeholder="Ask questions about health"
              required maxlength="2000" autocomplete="off">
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
  const dock = find('.hc-chat-slot');
  const dialog = find('dialog');
  const dialogSlot = find('.hc-chat-dialog-slot');
  const form = find('form');
  const input = find('input');
  const historyButton = find('.hc-chat-history');
  const messages = find('.hc-chat-messages');
  const status = find('.hc-chat-status');
  const quote = find('.hc-chat-quote');
  const clear = find('.hc-chat-clear');
  const send = find('.hc-chat-send');
  const mode = find('select');
  let replyTo = null;
  let clearing = false;
  let busy = false;
  let entries = [];

  function selectReply(message) {
    replyTo = message?.id || null;
    quote.hidden = !message;
    quote.firstElementChild.textContent = message ? 'Replying to ' + message.text.slice(0, 160) : '';
  }

  function render() {
    messages.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement('li');
      empty.className = 'hc-chat-empty';
      empty.textContent = 'Ask a question to start. Tap Reply on a message to continue its thread.';
      messages.append(empty);
    }
    for (const message of entries) {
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
      const reply = document.createElement('button');
      reply.type = 'button';
      reply.className = 'hc-chat-reply';
      reply.innerHTML = icon('reply') + 'Reply';
      reply.addEventListener('click', () => {
        selectReply(message);
        input.focus();
      });
      bubble.append(reply);
      row.append(bubble);
      messages.append(row);
    }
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

  async function update(payload, progress = '') {
    if (busy) return false;
    armClear(false);
    busy = true;
    clear.disabled = send.disabled = true;
    status.textContent = progress;
    try {
      const result = await transport(payload, mode?.value);
      entries = result.messages;
      if (replyTo && !entries.some(message => message.id === replyTo)) selectReply(null);
      render();
      status.textContent = payload?.action === 'clear' ? 'History cleared.' : '';
      return true;
    } catch (error) {
      status.textContent = error.message;
      return false;
    } finally {
      clear.disabled = send.disabled = busy = false;
    }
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
    selectReply(null);
    historyButton.focus();
  });
  quote.querySelector('button').addEventListener('click', () => {
    selectReply(null);
    input.focus();
  });
  clear.addEventListener('click', () => {
    if (!clearing) return armClear(true);
    update({ action: 'clear' });
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const draft = input.value;
    const message = draft.trim();
    if (!message || busy) return;
    const sentReply = replyTo;
    open();
    if (await update({ message, replyTo: sentReply }, 'Waiting for a reply…')) {
      if (input.value === draft) input.value = '';
      if (replyTo === sentReply) selectReply(null);
    }
    if (dialog.open) input.focus();
  });
}
