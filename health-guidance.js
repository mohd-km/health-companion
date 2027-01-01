export function activityBand(steps) {
  if (!Number.isFinite(steps) || steps < 0) return 'unavailable';
  if (steps < 5000) return 'low';
  if (steps < 9000) return 'moderate';
  return 'high';
}

export function withoutStepCounts(text) {
  return String(text ?? '').replace(
    /\b(?:(?:\d+(?:[,.\u00a0\u202f ]\d+)*\s*k?)\s*(?:walking\s+)?steps?\b|(?:total\s+)?steps?(?:\s+count)?\s*[:=]\s*\d+(?:[,.\u00a0\u202f ]\d+)*\s*k?)/gi,
    'recorded activity',
  );
}

export function routeHealthGuidance({ category, title, detail, important, needsReply }) {
  const message = { title: withoutStepCounts(title), detail: withoutStepCounts(detail), channel: 'health' };
  if (needsReply === true) {
    return { ...message, banner: false, push: false, discord: important === true && category === 'medical' ? '#health' : null };
  }
  return { ...message, banner: true, push: important === true, discord: null };
}
