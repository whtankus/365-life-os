import { describe, expect, it } from 'vitest';
import {
  clampDailyActivityXp,
  getDailyChallengeProgress,
  getWeeklyChallengeProgress,
  hasTransactionSource,
  XP_CONFIG,
} from './rewards';
import { SHOP_ITEMS } from '../data/shopItems';

describe('XP & Reward Engine', () => {
  it('enforces daily activity XP cap and allows negative undo deltas', () => {
    expect(clampDailyActivityXp(390, 25)).toBe(10);
    expect(clampDailyActivityXp(XP_CONFIG.dailyActivityXpCap, 25)).toBe(0);
    expect(clampDailyActivityXp(XP_CONFIG.dailyActivityXpCap, -20)).toBe(-20);
  });

  it('detects duplicate transaction sourceKeys', () => {
    const txs = [
      {
        id: '1',
        sourceKey: 'milestone:goal-backend:m1',
        sourceType: 'milestone' as const,
        label: 'M1',
        xpDelta: 50,
        petalsDelta: 15,
        tokensDelta: 0,
        date: '2026-12-17',
        createdAt: '2026-12-17T00:00:00Z',
      },
    ];
    expect(hasTransactionSource(txs, 'milestone:goal-backend:m1')).toBe(true);
    expect(hasTransactionSource(txs, 'milestone:goal-backend:m2')).toBe(false);
  });

  it('computes daily and weekly challenge progress accurately', () => {
    const daily = getDailyChallengeProgress(
      [
        { id: '1', habitId: 'h1', date: '2026-12-17', level: 'minimum', minutesSpent: 10, xpAwarded: 4, updatedAt: '' },
        { id: '2', habitId: 'h2', date: '2026-12-17', level: 'full', minutesSpent: 30, xpAwarded: 15, updatedAt: '' },
      ],
      [
        { id: 't1', title: 'T1', date: '2026-12-17', pillar: 'career', priority: 'high', estimatedMinutes: 30, actualMinutes: 30, completed: true, xpAwarded: 25, createdAt: '' },
      ]
    );
    expect(daily.completed).toBe(true);

    const weekly = getWeeklyChallengeProgress(
      [
        { date: '2026-12-14', status: 'full', xpEarned: 20, productiveMinutes: 30, habitsCompleted: 1, tasksCompleted: 0 },
        { date: '2026-12-15', status: 'minimum', xpEarned: 10, productiveMinutes: 15, habitsCompleted: 1, tasksCompleted: 0 },
        { date: '2026-12-16', status: 'full', xpEarned: 20, productiveMinutes: 30, habitsCompleted: 1, tasksCompleted: 0 },
        { date: '2026-12-17', status: 'full', xpEarned: 20, productiveMinutes: 30, habitsCompleted: 1, tasksCompleted: 0 },
        { date: '2026-12-18', status: 'full', xpEarned: 20, productiveMinutes: 30, habitsCompleted: 1, tasksCompleted: 0 },
      ],
      '2026-12-17',
      5
    );
    expect(weekly.completed).toBe(true);
  });

  it('never sells streak preservation in the Reward Shop', () => {
    const hasStreakItem = SHOP_ITEMS.some(
      (i) => i.name.toLowerCase().includes('streak') || i.name.toLowerCase().includes('shield')
    );
    expect(hasStreakItem).toBe(false);
  });
});
