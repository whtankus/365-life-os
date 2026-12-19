export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidDateKey(dateKey: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateKey);
}

function toUtcTimestamp(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateKey: string, delta: number): string {
  const dt = new Date(toUtcTimestamp(dateKey));
  dt.setUTCDate(dt.getUTCDate() + delta);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDays(fromKey: string, toKey: string): number {
  const a = toUtcTimestamp(fromKey);
  const b = toUtcTimestamp(toKey);
  return Math.round((b - a) / 86_400_000);
}

export function getStartOfWeek(dateKey: string): string {
  const dt = new Date(toUtcTimestamp(dateKey));
  const day = dt.getUTCDay(); // 0 = Sun, 1 = Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diffToMonday);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekDates(referenceDateKey: string): string[] {
  const monday = getStartOfWeek(referenceDateKey);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function getJourneyDates(startDateKey: string, totalDays = 365): string[] {
  return Array.from({ length: totalDays }, (_, i) => addDays(startDateKey, i));
}

export function formatDisplayDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
