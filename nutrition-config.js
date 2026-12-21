// Edit this profile to add guidance you want the app to show.
export const nutritionProfile = {
  timeZone: '', // Blank uses the device time zone. Otherwise use an IANA zone.
  guidance: 'Keep notes on meals, activity and recovery that are useful to you.',
  workoutDays: {}, // Optional day keys 0 (Sunday) to 6 (Saturday) with session names.
  workoutReminderHour: null, // Optional hour from 0 to 23 in the configured time zone.
  mealWindows: [], // Optional rows: { start: '12:00', end: '13:00', label: 'Lunch', note: '' }
};

export function profileTime(profile, now) {
  return new Intl.DateTimeFormat('en-GB', {
    ...(profile.timeZone ? { timeZone: profile.timeZone } : {}),
    weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
}

export function mealWindowAt(profile, now) {
  const parts = profileTime(profile, now);
  const localTime = parts.filter(part => ['hour', 'minute'].includes(part.type)).map(part => part.value).join(':');
  return profile.mealWindows.find(({ start, end }) =>
    start < end ? localTime >= start && localTime < end : localTime >= start || localTime < end);
}
