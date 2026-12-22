export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatEditorialDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function computeStreak(committedDateKeys: string[], todayKey: string): number {
  const set = new Set(committedDateKeys);
  if (set.size === 0) return 0;

  const [ty, tm, td] = todayKey.split('-').map(Number);
  const cursor = new Date(ty, tm - 1, td);

  // Allow streak to remain alive if yesterday was committed even before today's lock
  if (!set.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(getTodayKey(cursor))) return 0;
  }

  let streak = 0;
  while (set.has(getTodayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
