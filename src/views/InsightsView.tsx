import { Award, BarChart3, Calendar, Clock, Flame, Lightbulb, Smartphone, Target } from 'lucide-react';
import type {
  AcademyCourse,
  AchievementUnlockRecord,
  CalendarEvent,
  DailyTask,
  DaySummary,
  DigitalWellbeingLog,
  FitnessWorkout,
  Goal,
  Habit,
  HabitLog,
  StreakSnapshot,
  UserProfile,
} from '../types/lifeOs';
import { PILLARS } from '../data/pillars';
import { PillarSvgIcon } from '../components/SvgIcons';
import { Card } from '../components/ui/Card';
import { formatDisplayDate, getWeekDates } from '../utils/date';

interface InsightsViewProps {
  todayKey: string;
  profile: UserProfile;
  habits: Habit[];
  habitLogs: HabitLog[];
  tasks: DailyTask[];
  goals?: Goal[];
  daySummaries: DaySummary[];
  snapshot: StreakSnapshot;
  courses?: AcademyCourse[];
  workouts?: FitnessWorkout[];
  wellbeingLogs?: DigitalWellbeingLog[];
  calendarEvents?: CalendarEvent[];
  achievements?: AchievementUnlockRecord[];
}

export function InsightsView({
  todayKey,
  profile,
  habits,
  habitLogs,
  tasks,
  goals = [],
  daySummaries,
  snapshot,
  courses = [],
  workouts = [],
  wellbeingLogs = [],
  calendarEvents = [],
  achievements = [],
}: InsightsViewProps) {
  const weekDates = getWeekDates(todayKey);
  const summaryMap = new Map(daySummaries.map((s) => [s.date, s]));

  const weeklyTotalMinutes = weekDates.reduce(
    (acc, d) => acc + (summaryMap.get(d)?.productiveMinutes ?? 0),
    0
  );
  const weeklyMaxMinutes = Math.max(
    60,
    ...weekDates.map((d) => summaryMap.get(d)?.productiveMinutes ?? 0)
  );

  const habitPillarMap = new Map(habits.map((h) => [h.id, h.pillar]));
  const pillarMinutes = new Map<string, number>();
  for (const l of habitLogs) {
    if (l.level === 'none') continue;
    const p = habitPillarMap.get(l.habitId);
    if (p) pillarMinutes.set(p, (pillarMinutes.get(p) ?? 0) + l.minutesSpent);
  }
  for (const t of tasks) {
    if (!t.completed) continue;
    pillarMinutes.set(
      t.pillar,
      (pillarMinutes.get(t.pillar) ?? 0) + (t.actualMinutes || t.estimatedMinutes)
    );
  }

  const totalAllMinutes = Array.from(pillarMinutes.values()).reduce((a, b) => a + b, 0);
  const mostProductiveDay = daySummaries.reduce<DaySummary | null>((best, curr) => {
    if (!best || curr.productiveMinutes > best.productiveMinutes) return curr;
    return best;
  }, null);

  // Planned vs actual task minutes
  const plannedTaskMins = tasks.reduce((acc, t) => acc + t.estimatedMinutes, 0);
  const actualTaskMins = tasks
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + (t.actualMinutes || t.estimatedMinutes), 0);

  // Learning & Exercise consistency
  const totalCourseStudyMins = courses.reduce((acc, c) => acc + c.studyMinutes, 0);
  const totalWorkoutMins = workouts.reduce((acc, w) => acc + w.totalMinutes, 0);

  // Screen-time patterns (only from real recorded logs)
  const totalScreenMins = wellbeingLogs.reduce((acc, l) => acc + l.totalMinutes, 0);
  const avgScreenMins =
    wellbeingLogs.length > 0 ? Math.round(totalScreenMins / wellbeingLogs.length) : null;

  // Upcoming calendar commitments
  const upcomingEvents = calendarEvents
    .filter((e) => e.date >= todayKey && !e.completed)
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
    .slice(0, 4);

  // Weekly achievements count
  const weekSet = new Set(weekDates);
  const weeklyAchievements = achievements.filter((a) => weekSet.has(a.unlockedAt.slice(0, 10))).length;

  // Factual recommendations strictly derived from recorded data
  const recommendations: string[] = [];
  if (totalAllMinutes === 0) {
    recommendations.push('No completed sessions recorded yet. Log one habit or task on Home to begin tracking.');
  } else {
    const topPillar = Array.from(pillarMinutes.entries()).sort((a, b) => b[1] - a[1])[0];
    if (topPillar) {
      recommendations.push(`Your highest recorded focus pillar is ${topPillar[0]} (${topPillar[1]}m).`);
    }
  }
  if (wellbeingLogs.length === 0) {
    recommendations.push('No screen-time logs recorded yet. Visit Wellness → Digital Wellbeing to log or sync phone usage.');
  } else if (avgScreenMins !== null) {
    recommendations.push(`Recorded daily average screen time is ${avgScreenMins}m across ${wellbeingLogs.length} logged day(s).`);
  }
  if (workouts.length === 0) {
    recommendations.push('No workouts logged in Fitness Studio yet.');
  }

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Life Intelligence Dashboard</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Factual overview of your recorded time, consistency, goals, and commitments.
        </p>
      </div>

      {/* Large Colourful Metric Tiles */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-butter)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider opacity-75">
            <Flame className="w-4 h-4" /> Best Streak
          </div>
          <div className="text-3xl font-extrabold mt-2 tabular-nums">{snapshot.longestDailyStreak}d</div>
        </div>

        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider opacity-75">
            <Clock className="w-4 h-4" /> Focused
          </div>
          <div className="text-3xl font-extrabold mt-2 tabular-nums">{(totalAllMinutes / 60).toFixed(1)}h</div>
        </div>

        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-terracotta)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider opacity-75">
            <BarChart3 className="w-4 h-4" /> Peak Day
          </div>
          <div className="text-3xl font-extrabold mt-2 tabular-nums">
            {mostProductiveDay ? `${mostProductiveDay.productiveMinutes}m` : '0m'}
          </div>
          <div className="text-[11px] opacity-75 mt-0.5">
            {mostProductiveDay ? formatDisplayDate(mostProductiveDay.date) : 'No sessions yet'}
          </div>
        </div>

        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider opacity-75">
            <Award className="w-4 h-4" /> Weekly Badges
          </div>
          <div className="text-3xl font-extrabold mt-2 tabular-nums">{weeklyAchievements}</div>
          <div className="text-[11px] opacity-75 mt-0.5 tabular-nums">
            Full/Min: {snapshot.fullDaysCount}/{snapshot.minimumDaysCount}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Productivity Bars */}
        <Card className="p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold">This Week’s Focus</h2>
            <p className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {(weeklyTotalMinutes / 60).toFixed(1)} hours ({weeklyTotalMinutes}m)
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
            {weekDates.map((d, idx) => {
              const mins = summaryMap.get(d)?.productiveMinutes ?? 0;
              const heightPct = Math.max(6, Math.round((mins / weeklyMaxMinutes) * 100));
              const label = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx];
              return (
                <div key={d} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {mins > 0 ? `${mins}m` : ''}
                  </span>
                  <div
                    className="w-full max-w-[34px] rounded-t-xl transition-all duration-300"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: d === todayKey ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                      opacity: mins > 0 ? 1 : 0.25,
                    }}
                  />
                  <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Pillar Breakdown */}
        <Card className="p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold">Time Allocation by Pillar</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Cumulative focus across all 8 pillars.
            </p>
          </div>

          <div className="space-y-2.5">
            {PILLARS.map((p) => {
              const mins = pillarMinutes.get(p.id) ?? 0;
              const pct = totalAllMinutes > 0 ? Math.round((mins / totalAllMinutes) * 100) : 0;
              return (
                <div key={p.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium">
                      <PillarSvgIcon pillar={p.id} className="w-4 h-4" color={p.accentColor} />
                      {p.name}
                    </span>
                    <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {mins}m ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: p.accentColor }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Planned vs Actual + Learning & Exercise + Screen Time */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Target className="w-4 h-4" /> Planned vs Actual Tasks
          </div>
          <div className="text-2xl font-extrabold tabular-nums">
            {actualTaskMins}m / {plannedTaskMins}m
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {goals.length} active goal(s) tracked
          </div>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Clock className="w-4 h-4" /> Academy & Fitness
          </div>
          <div className="text-lg font-extrabold tabular-nums">
            {totalCourseStudyMins}m study · {totalWorkoutMins}m exercise
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {workouts.length} logged workouts
          </div>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Smartphone className="w-4 h-4" /> Screen Time Pattern
          </div>
          <div className="text-2xl font-extrabold tabular-nums">
            {avgScreenMins !== null ? `${avgScreenMins}m / day` : 'No data'}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {wellbeingLogs.length} day(s) recorded
          </div>
        </Card>
      </section>

      {/* Upcoming Calendar & Factual Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Calendar className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            Upcoming Calendar Commitments
          </h2>
          {upcomingEvents.length === 0 ? (
            <p className="text-xs py-2" style={{ color: 'var(--text-secondary)' }}>
              No upcoming events scheduled.
            </p>
          ) : (
            <div className="space-y-2">
              {upcomingEvents.map((ev) => (
                <div key={ev.id} className="rounded-xl px-3 py-2 text-xs flex justify-between" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  <span className="font-semibold">{ev.title}</span>
                  <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {ev.date} · {ev.startTime}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Lightbulb className="w-4 h-4" style={{ color: 'var(--reward)' }} />
            Data-Based Observations
          </h2>
          <ul className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {recommendations.map((rec, i) => (
              <li key={i} className="rounded-xl px-3 py-2" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}>
                {rec}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Chess Rapid Journey Snapshot */}
      <Card
        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--tint-butter)', color: 'var(--ink-on-tint)' }}
      >
        <div className="flex items-center gap-4">
          <PillarSvgIcon pillar="chess" className="w-10 h-10 shrink-0" color="#25352D" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-75">
              Chess Rapid Rating
            </div>
            <div className="text-2xl font-extrabold tabular-nums">
              {profile.chessRatingStart} → {profile.chessRatingCurrent} / {profile.chessRatingTarget}
            </div>
          </div>
        </div>
        <div className="w-full sm:w-64 space-y-1.5 tabular-nums">
          <div className="flex justify-between text-xs font-semibold">
            <span>Target Progress</span>
            <span>{chessPct}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(37, 53, 45, 0.14)' }}>
            <div className="h-full rounded-full" style={{ width: `${chessPct}%`, backgroundColor: 'var(--accent-primary)' }} />
          </div>
        </div>
      </Card>
    </div>
  );
}
