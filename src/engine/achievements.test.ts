import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, findNewlyUnlockedAchievements } from './achievements';
import { createDefaultProfile } from '../db/database';
import type { AchievementUnlockRecord, DaySummary, StreakSnapshot } from '../types/lifeOs';

describe('Achievement Engine', () => {
  it('covers all 12 categories and all 5 rarity tiers', () => {
    const categories = new Set(ACHIEVEMENTS.map((a) => a.category));
    const rarities = new Set(ACHIEVEMENTS.map((a) => a.rarity));
    expect(categories.size).toBe(12);
    expect(rarities.size).toBe(5);
  });

  it('unlocks achievements when conditions are met and never duplicates existing unlocks', () => {
    const profile = createDefaultProfile('2026-12-17');
    profile.shieldsUsedDates = ['2026-12-18'];

    const snapshot: StreakSnapshot = {
      dailyStreak: 1,
      longestDailyStreak: 1,
      weeklyConsistentWeeks: 0,
      availableShields: 0,
      activeDaysCount: 1,
      minimumDaysCount: 0,
      fullDaysCount: 1,
      isComebackActive: false,
      daysSinceLastActive: 0,
    };

    const daySummaries: DaySummary[] = [
      { date: '2026-12-17', status: 'full', xpEarned: 25, productiveMinutes: 60, habitsCompleted: 1, tasksCompleted: 0 },
    ];

    const unlockedFirstPass = findNewlyUnlockedAchievements(
      {
        profile,
        habits: [],
        habitLogs: [],
        tasks: [],
        goals: [],
        daySummaries,
        snapshot,
        todayKey: '2026-12-17',
      },
      []
    );

    const unlockedIds = unlockedFirstPass.map((a) => a.id);
    expect(unlockedIds).toContain('first-light');
    expect(unlockedIds).toContain('secret-shield-guardian');

    // Passing existing records prevents duplicate unlocks
    const existing: AchievementUnlockRecord[] = unlockedFirstPass.map((a) => ({
      id: a.id,
      unlockedAt: '2026-12-17T10:00:00Z',
      progress: a.target,
    }));

    const secondPass = findNewlyUnlockedAchievements(
      {
        profile,
        habits: [],
        habitLogs: [],
        tasks: [],
        goals: [],
        daySummaries,
        snapshot,
        todayKey: '2026-12-17',
      },
      existing
    );
    expect(secondPass).toHaveLength(0);
  });
});
