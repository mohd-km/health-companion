// Clean, zero-dependency interconnectivity hooks for pairing Health Companion
// with sibling open-source repos or your own existing agents.
// All hooks run standalone in local preview mode when endpoint URLs are unset.
import { withoutStepCounts } from './health-guidance.js';
import { PROACTIVE_COOLDOWN_MS, shouldEmitProactiveNudge } from './proactive-banner.js';

function assertHttpsOrLocal(url, label) {
  if (!/^https:\/\//i.test(url) && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(url)) {
    throw new Error(`${label} must use https:// (or localhost for local development).`);
  }
}

async function postJson(url, payload, fetchImpl, label) {
  if (!url) {
    return { delivered: false, mode: 'standalone', reason: `${label}_not_configured`, payload };
  }
  assertHttpsOrLocal(url, label);
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { delivered: res.ok, mode: 'connected', status: res.status, payload };
}

/**
 * Create optional integration hooks for:
 * - mohd-km/agent-browser-bridge (doctor/lab appointment booking assistance)
 * - mohd-km/input-engine (Ask/Modify composer turns)
 * - mohd-km/memory-hub (shared review approvals)
 * - mohd-km/discord-agent (isolated #health channel alerts with 3-day cooldown)
 */
export function createHealthIntegrations({
  browserBridgeUrl = '',
  inputEngineUrl = '',
  memoryHubUrl = '',
  discordHealthWebhook = '',
  fetchImpl = fetch,
} = {}) {
  return {
    browserBooking: {
      configured: Boolean(browserBridgeUrl),
      buildRequest({ kind = 'doctor', clinic = '', preferredWindow = '', followUpId = '', notes = '' } = {}) {
        const safeKind = kind === 'lab' ? 'lab' : 'doctor';
        return {
          source: 'health-companion',
          target: 'agent-browser-bridge',
          action: 'appointment_booking_assist',
          kind: safeKind,
          clinic: String(clinic || '').trim(),
          preferredWindow: String(preferredWindow || '').trim(),
          followUpId: String(followUpId || '').trim() || null,
          notes: withoutStepCounts(notes),
          autoSubmit: false,
          requiresOwnerConfirmation: true,
        };
      },
      async requestAssist(input) {
        const payload = this.buildRequest(input);
        return postJson(browserBridgeUrl, payload, fetchImpl, 'browser_bridge_url');
      },
    },

    inputEngine: {
      configured: Boolean(inputEngineUrl),
      buildTurn({ message = '', mode = 'ask', reasoningMode = 'auto', threadId = null, attachments = [] } = {}) {
        return {
          source: 'health-companion',
          target: 'input-engine',
          mode: mode === 'modify' ? 'modify' : 'ask',
          reasoningMode: ['auto', 'fast', 'think'].includes(reasoningMode) ? reasoningMode : 'auto',
          threadId: threadId || null,
          message: String(message || '').trim(),
          attachments: Array.isArray(attachments) ? attachments : [],
        };
      },
      async sendTurn(input) {
        const payload = this.buildTurn(input);
        return postJson(inputEngineUrl, payload, fetchImpl, 'input_engine_url');
      },
    },

    memoryHub: {
      configured: Boolean(memoryHubUrl),
      buildApprovalCard({ title = '', detail = '', category = 'medical', actionUrl = '', risk = 'review' } = {}) {
        return {
          source: 'health-companion',
          target: 'memory-hub',
          type: 'approval_request',
          channel: 'health',
          category,
          risk,
          title: withoutStepCounts(title),
          detail: withoutStepCounts(detail),
          actionUrl: actionUrl ? String(actionUrl).trim() : null,
          requiresApproval: true,
        };
      },
      async submitApproval(input) {
        const payload = this.buildApprovalCard(input);
        return postJson(memoryHubUrl, payload, fetchImpl, 'memory_hub_url');
      },
    },

    discordAlerts: {
      configured: Boolean(discordHealthWebhook),
      channel: 'health',
      cooldownMs: PROACTIVE_COOLDOWN_MS,
      buildAlert({ title = '', detail = '', important = false, lastSentAt = null, now = new Date() } = {}) {
        const eligible = important || shouldEmitProactiveNudge({ lastSentAt, now, cooldownMs: PROACTIVE_COOLDOWN_MS });
        return {
          source: 'health-companion',
          target: 'discord-agent',
          channel: 'health',
          isolatedChannel: true,
          important: Boolean(important),
          eligible,
          cooldownMs: PROACTIVE_COOLDOWN_MS,
          title: withoutStepCounts(title),
          detail: withoutStepCounts(detail),
          sentAt: now instanceof Date ? now.toISOString() : new Date(now).toISOString(),
        };
      },
      async sendAlert(input) {
        const payload = this.buildAlert(input);
        if (!payload.eligible) {
          return { delivered: false, mode: discordHealthWebhook ? 'connected' : 'standalone', reason: 'cooldown_active', payload };
        }
        return postJson(discordHealthWebhook, payload, fetchImpl, 'discord_health_webhook');
      },
    },
  };
}
