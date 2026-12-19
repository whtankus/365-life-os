import { useState } from 'react';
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
  UserProfile,
  XpTransaction,
} from '../types/lifeOs';
import { db } from '../db/database';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PillarSvgIcon } from '../components/SvgIcons';
import { AchievementsGallery } from '../components/AchievementsGallery';
import { RewardShopPanel } from '../components/RewardShopPanel';
import { XpLedgerPanel } from '../components/XpLedgerPanel';

interface PlaygroundViewProps {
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
}

export function PlaygroundView({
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
}: PlaygroundViewProps) {
  const [tab, setTab] = useState<'chess' | 'achievements' | 'shop' | 'xp'>('chess');
  const [ratingInput, setRatingInput] = useState(profile.chessRatingCurrent);
  const [savedChess, setSavedChess] = useState(false);

  const chessPct = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        ((profile.chessRatingCurrent - profile.chessRatingStart) /
          Math.max(1, profile.chessRatingTarget - profile.chessRatingStart)) *
          100
      )
    )
  );

  const handleUpdateRating = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.profile.update('default', {
      chessRatingCurrent: Number(ratingInput) || profile.chessRatingCurrent,
    });
    setSavedChess(true);
    setTimeout(() => setSavedChess(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Playground</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Chess progression, collectible badges, reward shop, and XP ledger.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'chess', label: 'Chess Arena' },
              { id: 'achievements', label: `Badges (${achievements.length})` },
              { id: 'shop', label: 'Reward Shop' },
              { id: 'xp', label: 'Level & XP' },
            ] as const
          ).map((t) => (
            <Button
              key={t.id}
              size="sm"
              variant={tab === t.id ? 'primary' : 'secondary'}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      {tab === 'chess' && (
        <div className="space-y-5">
          <div
            className="rounded-2xl p-6 border flex flex-col md:flex-row md:items-center justify-between gap-5"
            style={{ backgroundColor: 'var(--tint-butter)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center gap-4">
              <PillarSvgIcon pillar="chess" className="w-12 h-12 shrink-0" color="#25352D" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider opacity-75">
                  Rapid Rating Journey · Target {profile.chessRatingTarget}
                </div>
                <div className="text-3xl font-extrabold tabular-nums mt-0.5">
                  {profile.chessRatingStart} → {profile.chessRatingCurrent}
                </div>
                <div className="text-xs font-semibold opacity-80 mt-0.5 tabular-nums">
                  {Math.max(0, profile.chessRatingTarget - profile.chessRatingCurrent)} points to goal · {chessPct}%
                </div>
              </div>
            </div>

            <form onSubmit={handleUpdateRating} className="flex items-center gap-2">
              <input
                aria-label="Current Chess Rapid Rating"
                type="number"
                min={100}
                max={3500}
                value={ratingInput}
                onChange={(e) => setRatingInput(Number(e.target.value))}
                className="w-24 min-h-[42px] px-3 rounded-xl text-sm font-bold border tabular-nums outline-none"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <Button type="submit" variant="primary">
                {savedChess ? 'Saved' : 'Update Elo'}
              </Button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5">
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Daily Tactics
              </div>
              <div className="text-2xl font-extrabold mt-1">15m</div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Pattern recognition & forks/pins.</p>
            </Card>
            <Card className="p-5">
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Calculation
              </div>
              <div className="text-2xl font-extrabold mt-1">10m</div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Candidate moves without moving pieces.</p>
            </Card>
            <Card className="p-5">
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Game Review
              </div>
              <div className="text-2xl font-extrabold mt-1">5m</div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Log key blunders & endgame lessons.</p>
            </Card>
          </div>
        </div>
      )}

      {tab === 'achievements' && (
        <AchievementsGallery
          todayKey={todayKey}
          profile={profile}
          habits={habits}
          habitLogs={habitLogs}
          tasks={tasks}
          goals={goals}
          daySummaries={daySummaries}
          snapshot={snapshot}
          unlockedRecords={achievements}
        />
      )}

      {tab === 'shop' && <RewardShopPanel profile={profile} inventory={inventory} />}

      {tab === 'xp' && (
        <XpLedgerPanel profile={profile} levelInfo={levelInfo} transactions={xpTransactions} />
      )}
    </div>
  );
}
