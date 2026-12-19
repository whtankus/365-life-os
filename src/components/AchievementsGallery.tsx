import { useState } from 'react';
import { Lock } from 'lucide-react';
import type {
  AchievementCategory,
  AchievementUnlockRecord,
  DailyTask,
  DaySummary,
  Goal,
  Habit,
  HabitLog,
  StreakSnapshot,
  UserProfile,
} from '../types/lifeOs';
import { ACHIEVEMENTS, evaluateAchievementProgress } from '../engine/achievements';
import { AchievementBadgeSvg } from './AchievementBadgeSvg';

interface AchievementsGalleryProps {
  todayKey: string;
  profile: UserProfile;
  habits: Habit[];
  habitLogs: HabitLog[];
  tasks: DailyTask[];
  goals: Goal[];
  daySummaries: DaySummary[];
  snapshot: StreakSnapshot;
  unlockedRecords: AchievementUnlockRecord[];
}

const CATEGORIES: { id: 'all' | AchievementCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'consistency', label: 'Consistency' },
  { id: 'habits', label: 'Habits' },
  { id: 'career', label: 'Career' },
  { id: 'coding', label: 'Coding' },
  { id: 'education', label: 'Education' },
  { id: 'fitness', label: 'Fitness' },
  { id: 'chess', label: 'Chess' },
  { id: 'reading', label: 'Reading' },
  { id: 'creativity', label: 'Creativity' },
  { id: 'personal-growth', label: 'Growth' },
  { id: 'comebacks', label: 'Comebacks' },
  { id: 'secret', label: 'Secret' },
];

export function AchievementsGallery({
  todayKey,
  profile,
  habits,
  habitLogs,
  tasks,
  goals,
  daySummaries,
  snapshot,
  unlockedRecords,
}: AchievementsGalleryProps) {
  const [category, setCategory] = useState<'all' | AchievementCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const unlockedMap = new Map(unlockedRecords.map((r) => [r.id, r]));
  const progressMap = evaluateAchievementProgress({
    profile,
    habits,
    habitLogs,
    tasks,
    goals,
    daySummaries,
    snapshot,
    todayKey,
  });

  const filtered = ACHIEVEMENTS.filter((a) => {
    if (category !== 'all' && a.category !== category) return false;
    const isUnlocked = unlockedMap.has(a.id);
    if (statusFilter === 'unlocked' && !isUnlocked) return false;
    if (statusFilter === 'locked' && isUnlocked) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">
            Achievement Collection ({unlockedRecords.length}/{ACHIEVEMENTS.length})
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Historical achievements are permanently preserved even after missed days.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['all', 'unlocked', 'locked'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className="px-2.5 py-1.5 rounded-lg border capitalize cursor-pointer font-medium"
              style={{
                backgroundColor: statusFilter === st ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                color: statusFilter === st ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className="px-2.5 py-1 rounded-lg text-xs border cursor-pointer"
            style={{
              backgroundColor: category === c.id ? 'var(--bg-elevated)' : 'transparent',
              borderColor: category === c.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: category === c.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((ach) => {
          const record = unlockedMap.get(ach.id);
          const unlocked = Boolean(record);
          const rawProgress = unlocked ? ach.target : Math.min(ach.target, progressMap.get(ach.id) ?? 0);
          const pct = Math.round((rawProgress / ach.target) * 100);
          const isHiddenSecret = Boolean(ach.secret && !unlocked);

          return (
            <div
              key={ach.id}
              className="rounded-2xl border p-4 flex items-start gap-3.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: unlocked ? 'var(--accent-primary)' : 'var(--border-subtle)',
                opacity: unlocked ? 1 : 0.78,
              }}
            >
              <AchievementBadgeSvg
                artworkKey={isHiddenSecret ? 'star' : ach.artworkKey}
                rarity={ach.rarity}
                unlocked={unlocked}
                className="w-14 h-14 shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-primary)' }}>
                    {ach.rarity} · {ach.category}
                  </span>
                  {unlocked && record ? (
                    <span className="text-[10px]" style={{ color: 'var(--success)' }}>
                      Unlocked {record.unlockedAt.slice(0, 10)}
                    </span>
                  ) : (
                    <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                  )}
                </div>

                <div className="font-bold text-sm">
                  {isHiddenSecret ? 'Secret Achievement' : ach.name}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {isHiddenSecret ? 'Keep exploring and building consistency to reveal this badge.' : ach.description}
                </p>

                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    <span>Progress: {rawProgress}/{ach.target}</span>
                    <span>+{ach.reward.xp} XP · +{ach.reward.petals} Petals</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: unlocked ? 'var(--success)' : 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
