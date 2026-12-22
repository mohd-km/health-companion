import { withoutStepCounts } from './health-guidance.js';

// Optional VAPID Web Push scaffold for Health Companion.
// Cleanly optional when VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY are unset (demo mode).
// Zero external dependencies.

const MAX_SUBSCRIPTIONS = 64;

function isValidSubscription(sub) {
  if (!sub || typeof sub !== 'object') return false;
  if (typeof sub.endpoint !== 'string' || !/^https?:\/\//i.test(sub.endpoint)) return false;
  if (sub.endpoint.length > 1000) return false;
  if (sub.keys != null) {
    if (typeof sub.keys !== 'object') return false;
    if (sub.keys.p256dh != null && typeof sub.keys.p256dh !== 'string') return false;
    if (sub.keys.auth != null && typeof sub.keys.auth !== 'string') return false;
  }
  return true;
}

export function createPushService(env = process.env) {
  const publicKey = env.VAPID_PUBLIC_KEY?.trim() || null;
  const privateKey = env.VAPID_PRIVATE_KEY?.trim() || null;
  const subject = env.VAPID_SUBJECT?.trim() || 'mailto:health-companion@example.local';
  const configured = Boolean(publicKey && privateKey);
  const subscriptions = new Map();

  return {
    getStatus() {
      return {
        configured,
        mode: configured ? 'vapid' : 'demo',
        publicKey,
        subject: configured ? subject : null,
        subscriptionCount: subscriptions.size,
      };
    },
    subscribe(subscription) {
      if (!isValidSubscription(subscription)) {
        return { ok: false, status: 400, error: 'Provide a valid Web Push subscription with an https endpoint.' };
      }
      if (!subscriptions.has(subscription.endpoint) && subscriptions.size >= MAX_SUBSCRIPTIONS) {
        const oldest = subscriptions.keys().next().value;
        subscriptions.delete(oldest);
      }
      subscriptions.set(subscription.endpoint, {
        endpoint: subscription.endpoint,
        keys: subscription.keys ? { p256dh: subscription.keys.p256dh || '', auth: subscription.keys.auth || '' } : null,
        subscribedAt: new Date().toISOString(),
      });
      return {
        ok: true,
        status: 200,
        configured,
        mode: configured ? 'vapid' : 'demo',
        subscribed: true,
        subscriptionCount: subscriptions.size,
      };
    },
    unsubscribe(endpoint) {
      if (typeof endpoint !== 'string' || !endpoint.trim()) {
        return { ok: false, status: 400, error: 'Provide a subscription endpoint to unsubscribe.' };
      }
      const removed = subscriptions.delete(endpoint.trim());
      return {
        ok: true,
        status: 200,
        configured,
        mode: configured ? 'vapid' : 'demo',
        subscribed: false,
        removed,
        subscriptionCount: subscriptions.size,
      };
    },
    demoNotify({ title, body, url } = {}) {
      const safeUrl = url === '/#diet' || url === '/#exercise' ? url : '/';
      const payload = {
        title: typeof title === 'string' && title.trim() ? withoutStepCounts(title.trim()).slice(0, 80) : 'Health Companion',
        body: typeof body === 'string' && body.trim() ? withoutStepCounts(body.trim()).slice(0, 200) : 'Time for a quick check-in or post-meal walk.',
        url: safeUrl,
        tag: safeUrl === '/#exercise' ? 'health-activity' : 'health-reminder',
      };
      return {
        ok: true,
        status: 200,
        configured,
        mode: configured ? 'vapid' : 'demo',
        demo: !configured,
        delivered: false,
        subscriptionCount: subscriptions.size,
        payload,
      };
    },
  };
}
