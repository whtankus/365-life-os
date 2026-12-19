import type {
  DaySummary,
  Difficulty,
  HabitLog,
  DailyTask,
  XpTransaction,
} from '../types/lifeOs';
import { getWeekDates } from '../utils/date';

export const XP_CONFIG = {
  dailyActivityXpCap: 400,
  habit: {
    easy: { full: 10, minimum: 4 },
    medium: { full: 18, minimum: 6 },
    hard: { full: 25, minimum: 8 },
  } as Record<Difficulty, { full: number; minimum: number }>,
  task: {
    low: 10,
    medium: 15,
    high: 25,
  } as Record<'low' | 'medium' | 'high', number>,
  milestone: { xp: 50, petals: 15, tokens: 0 },
  dailyChallenge: { xp: 30, petals: 10, tokens: 0 },
  weeklyChallenge: { xp: 100, petals: 35, tokens: 1 },
  comeback: { xp: 25, petals: 10, tokens: 0 },
  levelUpBonus: { petalsPerLevel: 15, tokensEveryFiveLevels: 1 },
} as const;

export function getHabitRewardValues(difficulty: Difficulty): { xpFull: number; xpMinimum: number } {
  const cfg = XP_CONFIG.habit[difficulty];
  return { xpFull: cfg.full, xpMinimum: cfg.minimum };
}

export function getTaskRewardXp(priority: 'low' | 'medium' | 'high'): number {
  return XP_CONFIG.task[priority];
}

export function clampDailyActivityXp(
  existingDayActivityXp: number,
  requestedDelta: number
): number {
  if (requestedDelta <= 0) return requestedDelta;
  const remainingCap = Math.max(0, XP_CONFIG.dailyActivityXpCap - existingDayActivityXp);
  return Math.min(requestedDelta, remainingCap);
}

export function hasTransactionSource(transactions: XpTransaction[], sourceKey: string): boolean {
  return transactions.some((t) => t.sourceKey === sourceKey);
}

export function getDailyChallengeProgress(
  todayLogs: HabitLog[],
  todayTasks: DailyTask[]
): { current: number; target: number; completed: boolean } {
  const habitsDone = todayLogs.filter((l) => l.level !== 'none').length;
  const tasksDone = todayTasks.filter((t) => t.completed).length;
  const current = Math.min(3, habitsDone + tasksDone);
  const target = 3;
  return { current, target, completed: current >= target };
}

export function getWeeklyChallengeProgress(
  daySummaries: DaySummary[],
  todayKey: string,
  weeklyCommitmentDays: number
): { current: number; target: number; completed: boolean } {
  const weekDates = new Set(getWeekDates(todayKey));
  const activeInWeek = daySummaries.filter(
    (s) => weekDates.has(s.date) && (s.status === 'full' || s.status === 'minimum')
  ).length;
  return {
    current: activeInWeek,
    target: weeklyCommitmentDays,
    completed: activeInWeek >= weeklyCommitmentDays,
  };
}
