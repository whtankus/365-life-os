import { describe, expect, it } from 'vitest';
import {
  calculateHabitXpDelta,
  calculateTaskXpDelta,
  computeHabitStreak,
  computeMomentumSnapshot,
  getDynamicGreeting,
  getEvolutionStage,
  getLevelInfo,
} from './momentum';
import { addDays, diffDays, getStartOfWeek } from '../utils/date';
import type { DaySummary, Habit, HabitLog } from '../types/lifeOs';

describe('Momentum Engine', () => {
  it('starts fresh accounts at Level 1 with 0 XP and 0 streaks', () => {
    const level = getLevelInfo(0);
    expect(level.level).toBe(1);
    expect(level.title).toBe('Beginner');
    expect(level.currentLevelXp).toBe(0);
    expect(level.progressPercent).toBe(0);

    const snap = computeMomentumSnapshot([], '2026-12-17', 5, []);
    expect(snap.dailyStreak).toBe(0);
    expect(snap.longestDailyStreak).toBe(0);
    expect(snap.activeDaysCount).toBe(0);
    expect(snap.availableShields).toBe(0);
    expect(snap.isComebackActive).toBe(false);

    const greeting = getDynamicGreeting(snap, 0, 5);
    expect(greeting).toContain('Your next chapter starts today');
  });

  it('awards XP idempotently when toggling habits and tasks repeatedly', () => {
    const habit = { xpMinimum: 5, xpFull: 20 };

    const first = calculateHabitXpDelta(habit, 0, 'full');
    expect(first).toEqual({ nextXpAwarded: 20, delta: 20 });

    // Re-applying same state produces 0 delta
    const repeat = calculateHabitXpDelta(habit, first.nextXpAwarded, 'full');
    expect(repeat).toEqual({ nextXpAwarded: 20, delta: 0 });

    // Toggling off removes the exact XP awarded
    const undo = calculateHabitXpDelta(habit, first.nextXpAwarded, 'none');
    expect(undo).toEqual({ nextXpAwarded: 0, delta: -20 });

    // Switching from minimum to full only adds the difference
    const min = calculateHabitXpDelta(habit, 0, 'minimum');
    expect(min).toEqual({ nextXpAwarded: 5, delta: 5 });
    const upgrade = calculateHabitXpDelta(habit, min.nextXpAwarded, 'full');
    expect(upgrade).toEqual({ nextXpAwarded: 20, delta: 15 });

    const taskCheck = calculateTaskXpDelta(0, true, 'high');
    expect(taskCheck).toEqual({ nextXpAwarded: 25, delta: 25 });
    const taskRepeat = calculateTaskXpDelta(25, true, 'high');
    expect(taskRepeat).toEqual({ nextXpAwarded: 25, delta: 0 });
    const taskUncheck = calculateTaskXpDelta(25, false, 'high');
    expect(taskUncheck).toEqual({ nextXpAwarded: 0, delta: -25 });
  });

  it('computes level progression and titles', () => {
    const l1 = getLevelInfo(120);
    expect(l1.level).toBe(1);
    expect(l1.title).toBe('Beginner');
    expect(l1.currentLevelXp).toBe(120);

    const higher = getLevelInfo(2500);
    expect(higher.level).toBeGreaterThan(4);
  });

  it('protects daily streak with Recovery Shields and detects comebacks', () => {
    const summaries: DaySummary[] = [
      { date: '2026-12-07', status: 'full', xpEarned: 50, productiveMinutes: 60, habitsCompleted: 2, tasksCompleted: 1 },
      { date: '2026-12-08', status: 'full', xpEarned: 50, productiveMinutes: 60, habitsCompleted: 2, tasksCompleted: 1 },
      { date: '2026-12-09', status: 'minimum', xpEarned: 20, productiveMinutes: 20, habitsCompleted: 1, tasksCompleted: 0 },
      { date: '2026-12-10', status: 'full', xpEarned: 50, productiveMinutes: 60, habitsCompleted: 2, tasksCompleted: 1 },
      { date: '2026-12-11', status: 'full', xpEarned: 50, productiveMinutes: 60, habitsCompleted: 2, tasksCompleted: 1 },
      { date: '2026-12-13', status: 'full', xpEarned: 40, productiveMinutes: 45, habitsCompleted: 2, tasksCompleted: 0 },
    ];

    const snap = computeMomentumSnapshot(summaries, '2026-12-13', 5, ['2026-12-12']);
    expect(snap.dailyStreak).toBe(7);
    expect(snap.weeklyConsistentWeeks).toBe(1);
    expect(snap.availableShields).toBe(0);
    expect(snap.isComebackActive).toBe(false);

    const comebackSnap = computeMomentumSnapshot(summaries, '2026-12-17', 5, ['2026-12-12']);
    expect(comebackSnap.isComebackActive).toBe(true);
    expect(comebackSnap.daysSinceLastActive).toBe(4);
  });

  it('preserves streak for paused habits', () => {
    const pausedHabit: Habit = {
      id: 'h1',
      title: 'Java Practice',
      description: '',
      pillar: 'career',
      type: 'duration',
      status: 'paused',
      difficulty: 'medium',
      normalTarget: '60m',
      normalMinutes: 60,
      minimumTarget: '20m',
      minimumMinutes: 20,
      xpFull: 20,
      xpMinimum: 5,
      scheduleDays: [1, 2, 3, 4, 5],
      createdAt: '2026-12-01',
    };
    const logs: HabitLog[] = [
      { id: 'h1_2026-12-10', habitId: 'h1', date: '2026-12-10', level: 'full', minutesSpent: 60, xpAwarded: 20, updatedAt: '' },
      { id: 'h1_2026-12-11', habitId: 'h1', date: '2026-12-11', level: 'full', minutesSpent: 60, xpAwarded: 20, updatedAt: '' },
    ];
    const streak = computeHabitStreak(pausedHabit, logs, '2026-12-17');
    expect(streak.current).toBe(2);
    expect(streak.longest).toBe(2);
  });

  it('handles year boundaries and DST transitions safely in calendar math', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(diffDays('2026-12-17', '2027-12-17')).toBe(365);
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09');
    expect(diffDays('2026-03-07', '2026-03-09')).toBe(2);
    expect(getStartOfWeek('2026-12-20')).toBe('2026-12-14');
  });

  it('maps active days to Evolution World milestones', () => {
    expect(getEvolutionStage(0).stage).toBe(0);
    expect(getEvolutionStage(1).title).toBe('First Light Appears');
    expect(getEvolutionStage(7).title).toBe('First Tree Grows');
    expect(getEvolutionStage(30).title).toBe('Small Village');
    expect(getEvolutionStage(90).title).toBe('New Region Unlocked');
    expect(getEvolutionStage(180).title).toBe('Developed City');
    expect(getEvolutionStage(365).title).toBe('Complete World');
  });
});
