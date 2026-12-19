import { useState } from 'react';
import type { AchievementUnlockRecord, DaySummary, StreakSnapshot, UserProfile } from '../types/lifeOs';
import { EvolutionWorldSvg } from '../components/EvolutionWorldSvg';
import { formatDisplayDate, getJourneyDates } from '../utils/date';

interface JourneyViewProps {
  todayKey: string;
  profile: UserProfile;
  daySummaries: DaySummary[];
  snapshot: StreakSnapshot;
  achievements: AchievementUnlockRecord[];
}

const WORLD_MILESTONES = [
  { days: 1, label: 'Day 1', reward: 'First light appears' },
  { days: 7, label: 'Day 7', reward: 'First tree grows' },
  { days: 30, label: 'Day 30', reward: 'Small village appears' },
  { days: 90, label: 'Day 90', reward: 'New region unlocks' },
  { days: 180, label: 'Day 180', reward: 'Developed city appears' },
  { days: 365, label: 'Day 365', reward: 'Entire world complete' },
];

export function JourneyView({
  todayKey,
  profile,
  daySummaries,
  snapshot,
  achievements,
}: JourneyViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const journeyDates = getJourneyDates(profile.journeyStartDate, 365);
  const summaryMap = new Map(daySummaries.map((s) => [s.date, s]));
  const selectedSummary = summaryMap.get(selectedDate);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">365-Day Evolution Map</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Every completed day lights up a tile and unlocks structures in your living world.
        </p>
      </div>

      <EvolutionWorldSvg
        activeDays={snapshot.activeDaysCount}
        unlockedAchievementIds={achievements.map((a) => a.id)}
        equippedDecorations={profile.equippedWorldDecorations ?? []}
      />

      {/* Milestone Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {WORLD_MILESTONES.map((m) => {
          const unlocked = snapshot.activeDaysCount >= m.days;
          return (
            <div
              key={m.days}
              className="rounded-xl border p-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: unlocked ? 'var(--success)' : 'var(--border-subtle)',
                opacity: unlocked ? 1 : 0.65,
              }}
            >
              <div className="text-xs font-bold" style={{ color: unlocked ? 'var(--success)' : 'var(--text-secondary)' }}>
                {m.label} {unlocked ? '· Unlocked' : ''}
              </div>
              <div className="text-xs font-medium mt-1">{m.reward}</div>
            </div>
          );
        })}
      </section>

      {/* 365-Day Tile Calendar */}
      <section
        className="rounded-2xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">365-Day Journey Grid</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {snapshot.activeDaysCount} / 365 active days · Click any tile to inspect evidence
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: 'var(--accent-primary)' }} /> Full Day
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: 'var(--tint-sage)' }} /> Minimum Day
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: 'var(--tint-butter)' }} /> Shielded
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: 'var(--bg-elevated)' }} /> Upcoming
            </span>
          </div>
        </div>

        <div className="grid grid-cols-10 sm:grid-cols-20 md:grid-cols-25 lg:grid-cols-30 gap-1 sm:gap-1.5">
          {journeyDates.map((d, idx) => {
            const s = summaryMap.get(d);
            const isShielded = s?.status === 'shielded' || profile.shieldsUsedDates.includes(d);
            let bg = 'var(--bg-elevated)';
            if (s?.status === 'full') bg = 'var(--accent-primary)';
            else if (s?.status === 'minimum') bg = 'var(--tint-sage)';
            else if (isShielded) bg = 'var(--tint-butter)';

            const isToday = d === todayKey;
            const isSelected = d === selectedDate;

            return (
              <button
                key={d}
                onClick={() => setSelectedDate(d)}
                title={`Day ${idx + 1} (${d})`}
                className="aspect-square rounded-[4px] cursor-pointer transition-transform hover:scale-110"
                style={{
                  backgroundColor: bg,
                  outline: isSelected
                    ? '2px solid var(--text-primary)'
                    : isToday
                      ? '2px solid var(--accent-primary)'
                      : 'none',
                }}
              />
            );
          })}
        </div>

        {/* Selected Day Inspector */}
        <div
          className="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
              {formatDisplayDate(selectedDate)} ({selectedDate})
            </div>
            <div className="text-sm font-semibold mt-0.5 capitalize">
              Status: {selectedSummary?.status ?? (profile.shieldsUsedDates.includes(selectedDate) ? 'shielded' : 'no activity recorded')}
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-sm">
            <div>
              <span className="text-xs block" style={{ color: 'var(--text-secondary)' }}>XP Earned</span>
              <strong>+{selectedSummary?.xpEarned ?? 0} XP</strong>
            </div>
            <div>
              <span className="text-xs block" style={{ color: 'var(--text-secondary)' }}>Productive Time</span>
              <strong>{selectedSummary?.productiveMinutes ?? 0}m</strong>
            </div>
            <div>
              <span className="text-xs block" style={{ color: 'var(--text-secondary)' }}>Habits / Tasks</span>
              <strong>{selectedSummary?.habitsCompleted ?? 0} / {selectedSummary?.tasksCompleted ?? 0}</strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
