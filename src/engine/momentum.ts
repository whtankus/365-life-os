import type {
  CompletionLevel,
  DaySummary,
  Habit,
  HabitLog,
  LevelInfo,
  StreakSnapshot,
} from '../types/lifeOs';
import { addDays, diffDays, getStartOfWeek } from '../utils/date';

const LEVEL_TITLES = [
  'Beginner',
  'Explorer',
  'Disciplined',
  'Builder',
  'Achiever',
  'Strategist',
  'Master',
  'Visionary',
  'Legend',
];

export function getXpRequiredForLevel(level: number): number {
  // Balanced curve over 365 days: L1->L2 = 200, scaling smoothly
  return Math.round(150 + level * 75 + Math.pow(level, 1.5) * 25);
}

export function getLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remaining = safeXp;
  let req = getXpRequiredForLevel(level);

  while (remaining >= req && level < 99) {
    remaining -= req;
    level += 1;
    req = getXpRequiredForLevel(level);
  }

  const titleIndex = Math.min(Math.floor((level - 1) / 3), LEVEL_TITLES.length - 1);
  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    currentLevelXp: remaining,
    nextLevelXp: req,
    progressPercent: Math.min(100, Math.round((remaining / req) * 100)),
  };
}

export function calculateHabitXpDelta(
  habit: Pick<Habit, 'xpMinimum' | 'xpFull'>,
  previousXpAwarded: number,
  nextLevel: CompletionLevel
): { nextXpAwarded: number; delta: number } {
  const targetXp =
    nextLevel === 'full' ? habit.xpFull : nextLevel === 'minimum' ? habit.xpMinimum : 0;
  // Idempotent: XP is strictly synced to current completion state so toggling cannot farm XP
  return {
    nextXpAwarded: targetXp,
    delta: targetXp - previousXpAwarded,
  };
}

export function calculateTaskXpDelta(
  previousXpAwarded: number,
  completed: boolean,
  priority: 'low' | 'medium' | 'high'
): { nextXpAwarded: number; delta: number } {
  const base = priority === 'high' ? 25 : priority === 'medium' ? 15 : 10;
  const targetXp = completed ? base : 0;
  return {
    nextXpAwarded: targetXp,
    delta: targetXp - previousXpAwarded,
  };
}

export function computeHabitStreak(
  habit: Habit,
  logs: HabitLog[],
  todayKey: string
): { current: number; longest: number } {
  const byDate = new Map<string, CompletionLevel>();
  for (const log of logs) {
    if (log.habitId === habit.id && log.level !== 'none') {
      byDate.set(log.date, log.level);
    }
  }

  if (byDate.size === 0) return { current: 0, longest: 0 };

  const sortedDates = Array.from(byDate.keys()).sort();
  let longest = 0;
  let running = 0;
  let prev: string | null = null;

  for (const d of sortedDates) {
    if (!prev || diffDays(prev, d) === 1) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longest) longest = running;
    prev = d;
  }

  // Current streak: count backwards from today (or yesterday if today isn't logged yet)
  let current = 0;
  let cursor = byDate.has(todayKey) ? todayKey : addDays(todayKey, -1);
  if (!byDate.has(cursor) && habit.status === 'paused') {
    // Paused habit preserves its most recent streak without breaking
    cursor = sortedDates[sortedDates.length - 1];
  }
  while (byDate.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
}

export function computeMomentumSnapshot(
  daySummaries: DaySummary[],
  todayKey: string,
  weeklyCommitmentDays: number,
  shieldsUsedDates: string[]
): StreakSnapshot {
  const summaryMap = new Map<string, DaySummary>();
  for (const s of daySummaries) {
    summaryMap.set(s.date, s);
  }
  const shieldedSet = new Set(shieldsUsedDates);

  let activeDaysCount = 0;
  let minimumDaysCount = 0;
  let fullDaysCount = 0;

  const weekActiveCounts = new Map<string, number>();

  for (const s of daySummaries) {
    if (s.status === 'full' || s.status === 'minimum') {
      activeDaysCount += 1;
      if (s.status === 'full') fullDaysCount += 1;
      if (s.status === 'minimum') minimumDaysCount += 1;

      const weekStart = getStartOfWeek(s.date);
      weekActiveCounts.set(weekStart, (weekActiveCounts.get(weekStart) ?? 0) + 1);
    }
  }

  // Weekly consistency & earned shields (1 shield per completed week meeting target)
  let weeklyConsistentWeeks = 0;
  for (const count of weekActiveCounts.values()) {
    if (count >= weeklyCommitmentDays) {
      weeklyConsistentWeeks += 1;
    }
  }

  const availableShields = Math.max(0, weeklyConsistentWeeks - shieldsUsedDates.length);

  // Daily streak counting backwards from today (or yesterday if today not yet completed)
  const isCompletedOrShielded = (dateKey: string): boolean => {
    const s = summaryMap.get(dateKey);
    if (s && (s.status === 'full' || s.status === 'minimum' || s.status === 'shielded')) {
      return true;
    }
    return shieldedSet.has(dateKey);
  };

  let dailyStreak = 0;
  let cursor = isCompletedOrShielded(todayKey) ? todayKey : addDays(todayKey, -1);
  while (isCompletedOrShielded(cursor)) {
    dailyStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Longest daily streak across recorded history
  const allDates = Array.from(new Set([...summaryMap.keys(), ...shieldsUsedDates])).sort();
  let longestDailyStreak = 0;
  let run = 0;
  let prevDate: string | null = null;
  for (const d of allDates) {
    if (!isCompletedOrShielded(d)) continue;
    if (!prevDate || diffDays(prevDate, d) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestDailyStreak) longestDailyStreak = run;
    prevDate = d;
  }

  // Comeback detection: inactive for 2+ days before today (excluding today)
  const activeDatesBeforeToday = daySummaries
    .filter((s) => s.date < todayKey && (s.status === 'full' || s.status === 'minimum'))
    .map((s) => s.date)
    .sort();

  const lastActiveBeforeToday = activeDatesBeforeToday[activeDatesBeforeToday.length - 1];
  const daysSinceLastActive = lastActiveBeforeToday ? diffDays(lastActiveBeforeToday, todayKey) : 0;
  const isComebackActive = Boolean(lastActiveBeforeToday && daysSinceLastActive >= 3);

  return {
    dailyStreak,
    longestDailyStreak: Math.max(longestDailyStreak, dailyStreak),
    weeklyConsistentWeeks,
    availableShields,
    activeDaysCount,
    minimumDaysCount,
    fullDaysCount,
    isComebackActive,
    daysSinceLastActive,
  };
}

export interface EvolutionStage {
  stage: number;
  title: string;
  landmark: string;
  nextMilestoneDays: number | null;
  description: string;
}

export function getEvolutionStage(activeDays: number): EvolutionStage {
  if (activeDays >= 365) {
    return {
      stage: 6,
      title: 'Complete World',
      landmark: 'Citadel of 365',
      nextMilestoneDays: null,
      description: 'Your 365-day world stands complete — a living monument to your consistency.',
    };
  }
  if (activeDays >= 180) {
    return {
      stage: 5,
      title: 'Developed City',
      landmark: 'Grand Observatory',
      nextMilestoneDays: 365,
      description: 'Half a year of evidence. A thriving city and observatory rise on the horizon.',
    };
  }
  if (activeDays >= 90) {
    return {
      stage: 4,
      title: 'New Region Unlocked',
      landmark: 'Highland Bridge',
      nextMilestoneDays: 180,
      description: 'Your first semester unlocked a new valley across the bridge.',
    };
  }
  if (activeDays >= 30) {
    return {
      stage: 3,
      title: 'Small Village',
      landmark: 'Founders Hearth',
      nextMilestoneDays: 90,
      description: 'Thirty days of momentum built a settled village.',
    };
  }
  if (activeDays >= 7) {
    return {
      stage: 2,
      title: 'First Tree Grows',
      landmark: 'Sapling Grove',
      nextMilestoneDays: 30,
      description: 'A seven-day milestone took root. Your first tree is growing.',
    };
  }
  if (activeDays >= 1) {
    return {
      stage: 1,
      title: 'First Light Appears',
      landmark: 'Lantern Camp',
      nextMilestoneDays: 7,
      description: 'Day one lit the first lantern in your world.',
    };
  }
  return {
    stage: 0,
    title: 'Uncharted Dawn',
    landmark: 'Empty Horizon',
    nextMilestoneDays: 1,
    description: 'Complete your first habit or task today to ignite the first light.',
  };
}

export function getDynamicGreeting(
  snapshot: StreakSnapshot,
  todayCompletedCount: number,
  todayTotalCount: number
): string {
  if (snapshot.isComebackActive) {
    return `Welcome back after ${snapshot.daysSinceLastActive} days. Your previous XP is safe — start a gentle 3-day restart.`;
  }
  if (todayTotalCount > 0 && todayCompletedCount === todayTotalCount) {
    return 'All daily commitments complete. You built solid evidence today.';
  }
  if (todayTotalCount > 0 && todayTotalCount - todayCompletedCount === 1) {
    return 'You are one session away from completing today’s plan.';
  }
  if (snapshot.dailyStreak >= 7) {
    return `You’ve maintained ${snapshot.dailyStreak} consecutive days of momentum.`;
  }
  if (snapshot.dailyStreak >= 2) {
    return `You've completed ${snapshot.dailyStreak} days consecutively. Keep the rhythm steady.`;
  }
  if (snapshot.activeDaysCount === 0) {
    return 'Your next chapter starts today. Complete one minimum viable action to light Day 1.';
  }
  return 'Focus on what moves the needle today — even a minimum viable session counts.';
}
