import { useEffect, useState } from 'react';
import { Award, Compass, Gamepad2, Trophy } from 'lucide-react';
import type {
  AchievementUnlockRecord,
  DailyTask,
  DaySummary,
  Goal,
  Habit,
  HabitLog,
  InventoryItem,
  LevelInfo,
  StreakSnapshot,
  TypingSession,
  UserProfile,
  XpTransaction,
} from '../types/lifeOs';
import { PILLARS } from '../data/pillars';
import { ACHIEVEMENTS } from '../engine/achievements';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PlaygroundView } from './PlaygroundView';
import { JourneyView } from './JourneyView';

export type AchievementsTabId = 'badges' | 'records' | 'journey';

interface AchievementsHubViewProps {
  todayKey: string;
  profile: UserProfile;
  levelInfo: LevelInfo;
  snapshot: StreakSnapshot;
  habits: Habit[];
  habitLogs: HabitLog[];
  tasks: DailyTask[];
  goals: Goal[];
  daySummaries: DaySummary[];
  achievements: AchievementUnlockRecord[];
  inventory: InventoryItem[];
  xpTransactions: XpTransaction[];
  typingSessions: TypingSession[];
  initialTab?: AchievementsTabId;
}

export function AchievementsHubView({
  todayKey,
  profile,
  levelInfo,
  snapshot,
  habits,
  habitLogs,
  tasks,
  goals,
  daySummaries,
  achievements,
  inventory,
  xpTransactions,
  typingSessions,
  initialTab = 'badges',
}: AchievementsHubViewProps) {
  const [tab, setTab] = useState<AchievementsTabId>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const bestWpm = typingSessions.reduce((m, s) => Math.max(m, s.wpm), 0);
  const bestDayXp = daySummaries.reduce((m, s) => Math.max(m, s.xpEarned), 0);
  const monthPrefix = todayKey.slice(0, 7);
  const monthActiveDays = daySummaries.filter(
    (s) => s.date.startsWith(monthPrefix) && (s.status === 'full' || s.status === 'minimum')
  ).length;

  // Skill-specific levels (100 XP / mins per level)
  const habitPillar = new Map(habits.map((h) => [h.id, h.pillar]));
  const skillMins = new Map<string, number>();
  for (const l of habitLogs) {
    if (l.level === 'none') continue;
    const p = habitPillar.get(l.habitId);
    if (p) skillMins.set(p, (skillMins.get(p) ?? 0) + l.minutesSpent);
  }
  for (const t of tasks) {
    if (!t.completed) continue;
    skillMins.set(t.pillar, (skillMins.get(t.pillar) ?? 0) + (t.actualMinutes || t.estimatedMinutes));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Achievements, Quests & Rewards</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {achievements.length}/{ACHIEVEMENTS.length} badges unlocked · Level {levelInfo.level} {levelInfo.title} · {profile.petals} Petals
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={tab === 'badges' ? 'primary' : 'secondary'} onClick={() => setTab('badges')}>
            <Award className="w-4 h-4" /> Badges, Chess & Shop
          </Button>
          <Button size="sm" variant={tab === 'records' ? 'primary' : 'secondary'} onClick={() => setTab('records')}>
            <Trophy className="w-4 h-4" /> Skill Levels & Records
          </Button>
          <Button size="sm" variant={tab === 'journey' ? 'primary' : 'secondary'} onClick={() => setTab('journey')}>
            <Compass className="w-4 h-4" /> 365 Journey
          </Button>
        </div>
      </div>

      {tab === 'badges' && (
        <PlaygroundView
          todayKey={todayKey}
          profile={profile}
          levelInfo={levelInfo}
          snapshot={snapshot}
          habits={habits}
          habitLogs={habitLogs}
          tasks={tasks}
          goals={goals}
          daySummaries={daySummaries}
          achievements={achievements}
          inventory={inventory}
          xpTransactions={xpTransactions}
        />
      )}

      {tab === 'records' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="p-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Monthly Challenge</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{monthActiveDays}/20d</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Active days this month</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Longest Streak</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{snapshot.longestDailyStreak}d</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Current: {snapshot.dailyStreak}d</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Best Typing Speed</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{bestWpm} WPM</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{typingSessions.length} tests</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Best Single Day</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{bestDayXp} XP</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Chess: {profile.chessRatingCurrent}</div>
            </Card>
          </div>

          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Gamepad2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              Skill-Specific Levels
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PILLARS.map((p) => {
                const mins = skillMins.get(p.id) ?? 0;
                const lvl = Math.floor(mins / 120) + 1;
                const pct = Math.round(((mins % 120) / 120) * 100);
                return (
                  <div key={p.id} className="rounded-xl border p-3 space-y-1.5" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{p.name}</span>
                      <span style={{ color: 'var(--accent-primary)' }}>Lv.{lvl}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: p.accentColor }} />
                    </div>
                    <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {mins}m total · {120 - (mins % 120)}m to Lv.{lvl + 1}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {tab === 'journey' && (
        <JourneyView
          todayKey={todayKey}
          profile={profile}
          daySummaries={daySummaries}
          snapshot={snapshot}
          achievements={achievements}
        />
      )}
    </div>
  );
}
