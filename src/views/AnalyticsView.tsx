import { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Calendar,
  Clock,
  Cpu,
  LineChart as LineIcon,
  PieChart,
  Smartphone,
} from 'lucide-react';
import type {
  AcademyCourse,
  AchievementUnlockRecord,
  DailyTask,
  DaySummary,
  DigitalWellbeingLog,
  ExternalIntegration,
  FitnessWorkout,
  FocusSessionRecord,
  Goal,
  Habit,
  HabitLog,
  StreakSnapshot,
  TypingSession,
  UserProfile,
} from '../types/lifeOs';
import { PILLARS } from '../data/pillars';
import { ACHIEVEMENTS } from '../engine/achievements';
import { addDays } from '../utils/date';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { InteractiveAreaChart, type ChartPoint } from '../components/analytics/PremiumCharts';
import { ReviewView } from './ReviewView';

interface AnalyticsViewProps {
  todayKey: string;
  profile: UserProfile;
  habits: Habit[];
  habitLogs: HabitLog[];
  tasks: DailyTask[];
  goals: Goal[];
  daySummaries: DaySummary[];
  snapshot: StreakSnapshot;
  courses: AcademyCourse[];
  workouts: FitnessWorkout[];
  wellbeingLogs: DigitalWellbeingLog[];
  focusSessions: FocusSessionRecord[];
  typingSessions: TypingSession[];
  achievements: AchievementUnlockRecord[];
  integrations?: ExternalIntegration[];
}

type AnalyticsTab = 'charts' | 'skills' | 'reports' | 'usage';
type PeriodFilter = 'daily' | 'weekly' | 'monthly' | 'yearly';

export function AnalyticsView({
  todayKey,
  profile,
  habits,
  habitLogs,
  tasks,
  goals,
  daySummaries,
  snapshot,
  courses,
  workouts,
  wellbeingLogs,
  focusSessions,
  typingSessions,
  achievements,
  integrations = [],
}: AnalyticsViewProps) {
  const [tab, setTab] = useState<AnalyticsTab>('charts');
  const [period, setPeriod] = useState<PeriodFilter>('weekly');
  const [selectedInfo, setSelectedInfo] = useState<string | null>(null);
  const summaryMap = useMemo(() => new Map(daySummaries.map((s) => [s.date, s])), [daySummaries]);

  const rangeDays = period === 'daily' ? 7 : period === 'weekly' ? 14 : period === 'monthly' ? 30 : 90;
  const rangeDates = useMemo(
    () => Array.from({ length: rangeDays }, (_, i) => addDays(todayKey, i - (rangeDays - 1))),
    [todayKey, rangeDays]
  );

  // Smooth Area Chart points (distinguish missing summary = null from 0)
  const areaPoints: ChartPoint[] = useMemo(
    () =>
      rangeDates.map((d) => {
        const s = summaryMap.get(d);
        return {
          label: d.slice(5),
          value: s ? s.productiveMinutes : null,
          detail: s ? `${s.habitsCompleted} habits · ${s.tasksCompleted} tasks` : 'Unlogged',
        };
      }),
    [rangeDates, summaryMap]
  );

  // Weekly Comparison
  const last14 = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(todayKey, i - 13)), [todayKey]);
  const thisWeek = last14.slice(7);
  const prevWeek = last14.slice(0, 7);
  const thisWeekMins = thisWeek.reduce((a, d) => a + (summaryMap.get(d)?.productiveMinutes ?? 0), 0);
  const prevWeekMins = prevWeek.reduce((a, d) => a + (summaryMap.get(d)?.productiveMinutes ?? 0), 0);
  const weekDelta = thisWeekMins - prevWeekMins;

  // Pillar minutes for Radar & Donut
  const pillarTotals = useMemo(() => {
    const map = new Map<string, number>();
    const habitMap = new Map(habits.map((h) => [h.id, h.pillar]));
    for (const l of habitLogs) {
      if (l.level === 'none') continue;
      const p = habitMap.get(l.habitId);
      if (p) map.set(p, (map.get(p) ?? 0) + l.minutesSpent);
    }
    for (const t of tasks) {
      if (!t.completed) continue;
      map.set(t.pillar, (map.get(t.pillar) ?? 0) + (t.actualMinutes || t.estimatedMinutes));
    }
    return map;
  }, [habits, habitLogs, tasks]);

  const totalPillarMins = Array.from(pillarTotals.values()).reduce((a, b) => a + b, 0);
  const heatmapDays = useMemo(() => Array.from({ length: 140 }, (_, i) => addDays(todayKey, i - 139)), [todayKey]);

  const hourlyCounts = useMemo(() => {
    const counts = new Array(24).fill(0);
    const addTs = (iso?: string) => {
      if (!iso) return;
      const h = new Date(iso).getHours();
      if (!Number.isNaN(h)) counts[h] += 1;
    };
    for (const t of tasks) if (t.completed) addTs(t.createdAt);
    for (const f of focusSessions) addTs(f.createdAt);
    for (const tp of typingSessions) addTs(tp.createdAt);
    for (const w of workouts) addTs(w.createdAt);
    return counts;
  }, [tasks, focusSessions, typingSessions, workouts]);
  const maxHour = Math.max(1, ...hourlyCounts);

  const maxPillar = Math.max(60, ...PILLARS.map((p) => pillarTotals.get(p.id) ?? 0));
  const radarPoints = PILLARS.map((p, idx) => {
    const angle = (Math.PI * 2 * idx) / PILLARS.length - Math.PI / 2;
    const val = (pillarTotals.get(p.id) ?? 0) / maxPillar;
    const r = 18 + val * 58;
    return {
      label: p.name.split(' ')[0],
      x: 100 + Math.cos(angle) * r,
      y: 100 + Math.sin(angle) * r,
      lx: 100 + Math.cos(angle) * 86,
      ly: 100 + Math.sin(angle) * 86,
    };
  });

  const donutSegments = useMemo(() => {
    const items = PILLARS.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.accentColor,
      mins: pillarTotals.get(p.id) ?? 0,
    })).filter((x) => x.mins > 0);
    let offset = 0;
    const C = 2 * Math.PI * 42;
    return items.map((item) => {
      const frac = totalPillarMins > 0 ? item.mins / totalPillarMins : 0;
      const len = frac * C;
      const seg = { ...item, dashArray: `${len} ${C - len}`, dashOffset: -offset };
      offset += len;
      return seg;
    });
  }, [pillarTotals, totalPillarMins]);

  // Skill-specific analytics datasets
  const skillCards = useMemo(() => {
    const courseStudy = (subjects: string[]) =>
      courses
        .filter((c) => subjects.includes(c.subject))
        .reduce((a, c) => a + c.studyMinutes, 0);
    const courseLessons = (subjects: string[]) =>
      courses
        .filter((c) => subjects.includes(c.subject))
        .reduce((a, c) => a + c.modules.flatMap((m) => m.lessons).filter((l) => l.completed).length, 0);

    const gh = integrations.find((i) => i.id === 'github');
    const chessDelta = profile.chessRatingCurrent - profile.chessRatingStart;
    const latestWpm = typingSessions[typingSessions.length - 1]?.wpm ?? 0;
    const prevWpm = typingSessions[typingSessions.length - 2]?.wpm ?? latestWpm;

    return [
      {
        title: 'Java',
        metric: `${courseStudy(['Java'])}m studied`,
        sub: `${courseLessons(['Java'])} lessons · ${gh ? `${gh.metrics.publicRepos ?? 0} GitHub repos` : 'Local'}`,
        points: courses.filter((c) => c.subject === 'Java').map((c, i) => ({ label: `M${i + 1}`, value: c.studyMinutes })),
        color: '#6366f1',
      },
      {
        title: 'Backend (Spring Boot & SQL)',
        metric: `${courseStudy(['Spring Boot', 'SQL', 'Computer Networks'])}m`,
        sub: `${courseLessons(['Spring Boot', 'SQL', 'Computer Networks'])} lessons completed`,
        points: courses
          .filter((c) => ['Spring Boot', 'SQL', 'Computer Networks'].includes(c.subject))
          .map((c) => ({ label: c.subject, value: c.studyMinutes })),
        color: '#0ea5e9',
      },
      {
        title: 'Chess',
        metric: `${profile.chessRatingCurrent} Rapid`,
        sub: `${chessDelta >= 0 ? `+${chessDelta}` : chessDelta} vs start (${profile.chessRatingStart})`,
        points: [
          { label: 'Start', value: profile.chessRatingStart },
          { label: 'Current', value: profile.chessRatingCurrent },
        ],
        color: '#f59e0b',
      },
      {
        title: 'Typing',
        metric: typingSessions.length ? `${latestWpm} WPM` : 'No tests',
        sub: typingSessions.length > 1 ? `${latestWpm - prevWpm >= 0 ? '+' : ''}${latestWpm - prevWpm} WPM vs previous` : `${typingSessions.length} tests`,
        points: typingSessions.slice(-10).map((s) => ({ label: s.date.slice(5), value: s.wpm, detail: `${s.accuracy}% acc` })),
        color: '#ec4899',
      },
      {
        title: 'Mathematics',
        metric: `${courseStudy(['Arithmetic', 'Algebra', 'Geometry', 'Trigonometry', 'Calculus', 'Probability', 'Statistics', 'Mathematics'])}m`,
        sub: `${courseLessons(['Arithmetic', 'Algebra', 'Geometry', 'Trigonometry', 'Calculus', 'Probability', 'Statistics', 'Mathematics'])} lessons done`,
        points: courses
          .filter((c) => ['Arithmetic', 'Algebra', 'Geometry', 'Trigonometry', 'Calculus', 'Probability', 'Statistics', 'Mathematics'].includes(c.subject))
          .map((c) => ({ label: c.subject.slice(0, 5), value: c.studyMinutes })),
        color: '#8b5cf6',
      },
      {
        title: 'English & Communication',
        metric: `${courseStudy(['English', 'Writing', 'Speaking'])}m`,
        sub: `${pillarTotals.get('english') ?? 0}m habit/task practice`,
        points: courses
          .filter((c) => ['English', 'Writing', 'Speaking'].includes(c.subject))
          .map((c) => ({ label: c.subject, value: c.studyMinutes })),
        color: '#10b981',
      },
      {
        title: 'Physics & Astronomy',
        metric: `${courseStudy(['Physics', 'Thermodynamics', 'Quantum Mechanics', 'Relativity', 'Astronomy', 'Cosmology'])}m`,
        sub: `${courseLessons(['Physics', 'Thermodynamics', 'Quantum Mechanics', 'Relativity', 'Astronomy', 'Cosmology'])} lessons done`,
        points: courses
          .filter((c) => ['Physics', 'Thermodynamics', 'Quantum Mechanics', 'Relativity', 'Astronomy', 'Cosmology'].includes(c.subject))
          .map((c) => ({ label: c.subject.slice(0, 6), value: c.studyMinutes })),
        color: '#06b6d4',
      },
      {
        title: 'Fitness',
        metric: `${workouts.length} workouts`,
        sub: `${workouts.reduce((a, w) => a + w.totalMinutes, 0)}m total training`,
        points: workouts.slice(-10).map((w) => ({ label: w.date.slice(5), value: w.totalMinutes, detail: w.title })),
        color: '#22c55e',
      },
    ];
  }, [courses, integrations, pillarTotals, profile.chessRatingCurrent, profile.chessRatingStart, typingSessions, workouts]);

  const monthPrefix = todayKey.slice(0, 7);
  const monthSummaries = daySummaries.filter((s) => s.date.startsWith(monthPrefix));
  const monthMins = monthSummaries.reduce((a, s) => a + s.productiveMinutes, 0);
  const monthXp = monthSummaries.reduce((a, s) => a + s.xpEarned, 0);
  const annualMins = daySummaries.reduce((a, s) => a + s.productiveMinutes, 0);
  const totalMilestones = goals.reduce((a, g) => a + g.milestones.length, 0);
  const doneMilestones = goals.reduce((a, g) => a + g.milestones.filter((m) => m.completed).length, 0);
  const sortedAchievements = [...achievements].sort((a, b) => b.unlockedAt.localeCompare(a.unlockedAt));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics & Telemetry</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Interactive visualisations grounded strictly in stored & synced data.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={tab === 'charts' ? 'primary' : 'secondary'} onClick={() => setTab('charts')}>
            <BarChart3 className="w-4 h-4" /> Dashboard
          </Button>
          <Button size="sm" variant={tab === 'skills' ? 'primary' : 'secondary'} onClick={() => setTab('skills')}>
            <Cpu className="w-4 h-4" /> Skill Graphs
          </Button>
          <Button size="sm" variant={tab === 'reports' ? 'primary' : 'secondary'} onClick={() => setTab('reports')}>
            <Calendar className="w-4 h-4" /> Reports & Review
          </Button>
          <Button size="sm" variant={tab === 'usage' ? 'primary' : 'secondary'} onClick={() => setTab('usage')}>
            <Smartphone className="w-4 h-4" /> App Usage
          </Button>
        </div>
      </div>

      {tab === 'charts' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((p) => (
                <Button key={p} size="sm" variant={period === p ? 'primary' : 'tertiary'} onClick={() => setPeriod(p)} className="capitalize">
                  {p}
                </Button>
              ))}
            </div>
            {selectedInfo && (
              <span className="chip text-xs">{selectedInfo}</span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <LineIcon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  Productive Minutes Trend ({rangeDays}d)
                </h2>
                <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Dots on baseline = unlogged
                </span>
              </div>
              <InteractiveAreaChart
                points={areaPoints}
                unit="m"
                onSelectPoint={(pt) => setSelectedInfo(`${pt.label}: ${pt.value ?? 'Unlogged'}m (${pt.detail ?? ''})`)}
              />
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  This Week vs Last Week
                </h2>
                <span
                  className="text-xs font-bold tabular-nums px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: weekDelta >= 0 ? 'var(--tint-sage)' : 'var(--tint-terracotta)',
                    color: 'var(--ink-on-tint)',
                  }}
                >
                  {weekDelta >= 0 ? `+${weekDelta}m` : `${weekDelta}m`}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-2 h-40 items-end pt-2">
                {thisWeek.map((d, i) => {
                  const cur = summaryMap.get(d)?.productiveMinutes ?? 0;
                  const prev = summaryMap.get(prevWeek[i])?.productiveMinutes ?? 0;
                  const maxB = Math.max(60, cur, prev);
                  return (
                    <div key={d} className="flex flex-col items-center gap-1 h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-1 flex-1">
                        <div
                          className="w-2.5 rounded-t"
                          style={{ height: `${Math.max(6, (prev / maxB) * 100)}%`, backgroundColor: 'var(--bg-hover)' }}
                          title={`Last week: ${prev}m`}
                        />
                        <div
                          className="w-2.5 rounded-t bar"
                          style={{ height: `${Math.max(6, (cur / maxB) * 100)}%` }}
                          title={`This week: ${cur}m`}
                        />
                      </div>
                      <span className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5 space-y-3">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Activity className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                Skill Balance Radar
              </h2>
              <div className="flex items-center justify-center">
                <svg viewBox="0 0 200 200" className="w-56 h-56" role="img" aria-label="Skill balance radar chart">
                  {[25, 50, 75].map((r) => (
                    <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="var(--border-subtle)" strokeWidth="1" />
                  ))}
                  <polygon
                    points={radarPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="var(--accent-primary)"
                    fillOpacity="0.22"
                    stroke="var(--accent-primary)"
                    strokeWidth="2"
                  />
                  {radarPoints.map((p, idx) => (
                    <g key={idx}>
                      <line x1="100" y1="100" x2={p.lx} y2={p.ly} stroke="var(--border-subtle)" strokeWidth="0.8" />
                      <text x={p.lx} y={p.ly} textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="var(--text-secondary)">
                        {p.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h2 className="text-base font-bold flex items-center gap-2">
                <PieChart className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                Time Distribution Donut
              </h2>
              {totalPillarMins === 0 ? (
                <p className="text-xs py-12 text-center" style={{ color: 'var(--text-secondary)' }}>
                  Complete habits or tasks to populate your time distribution donut.
                </p>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <svg viewBox="0 0 110 110" className="w-36 h-36 shrink-0 -rotate-90">
                    <circle cx="55" cy="55" r="42" fill="none" stroke="var(--bg-elevated)" strokeWidth="14" />
                    {donutSegments.map((s) => (
                      <circle
                        key={s.id}
                        cx="55"
                        cy="55"
                        r="42"
                        fill="none"
                        stroke={s.color}
                        strokeWidth="14"
                        strokeDasharray={s.dashArray}
                        strokeDashoffset={s.dashOffset}
                      />
                    ))}
                  </svg>
                  <div className="space-y-1.5 flex-1 w-full text-xs">
                    {donutSegments.slice(0, 6).map((s) => (
                      <div key={s.id} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 truncate">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                          <span className="truncate">{s.name}</span>
                        </span>
                        <span className="font-bold tabular-nums">{s.mins}m ({Math.round((s.mins / totalPillarMins) * 100)}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-7 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Activity Calendar Heatmap (20 Weeks)</h2>
                <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {snapshot.activeDaysCount} active days
                </span>
              </div>
              <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}>
                {heatmapDays.map((d) => {
                  const s = summaryMap.get(d);
                  const bg =
                    s?.status === 'full'
                      ? 'var(--accent-primary)'
                      : s?.status === 'minimum'
                      ? 'var(--tint-sage)'
                      : s?.status === 'shielded'
                      ? 'var(--tint-butter)'
                      : 'var(--bg-elevated)';
                  return (
                    <div
                      key={d}
                      className="aspect-square rounded-[3px]"
                      style={{ backgroundColor: bg }}
                      title={`${d}: ${s?.productiveMinutes ?? 0}m`}
                    />
                  );
                })}
              </div>
            </Card>

            <Card className="lg:col-span-5 p-5 space-y-3">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Clock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                Most Active Hours
              </h2>
              <div className="grid grid-cols-12 gap-1.5">
                {hourlyCounts.map((cnt, hr) => {
                  const alpha = cnt === 0 ? 0.08 : 0.25 + (cnt / maxHour) * 0.75;
                  return (
                    <div
                      key={hr}
                      className="rounded-md p-1.5 text-center text-[10px] font-bold tabular-nums"
                      style={{
                        backgroundColor: `color-mix(in srgb, var(--accent-primary) ${Math.round(alpha * 100)}%, var(--bg-elevated))`,
                      }}
                      title={`${String(hr).padStart(2, '0')}:00 — ${cnt} logged events`}
                    >
                      {hr}
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Award className="w-4 h-4" style={{ color: 'var(--reward)' }} />
              Achievement Timeline
            </h2>
            {sortedAchievements.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                No milestones unlocked yet. Complete habits, typing tests, or courses to start your timeline.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {sortedAchievements.slice(0, 10).map((rec) => {
                  const def = ACHIEVEMENTS.find((a) => a.id === rec.id);
                  if (!def) return null;
                  return (
                    <div key={rec.id} className="rounded-xl border px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                      <div className="font-bold">{def.name}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{rec.unlockedAt.slice(0, 10)}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'skills' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {skillCards.map((sk) => (
            <Card key={sk.title} className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">{sk.title}</h2>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{sk.sub}</p>
                </div>
                <span className="text-lg font-extrabold tabular-nums" style={{ color: sk.color }}>
                  {sk.metric}
                </span>
              </div>
              <InteractiveAreaChart points={sk.points} color={sk.color} height={115} emptyText={`No ${sk.title} sessions logged yet.`} />
            </Card>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="p-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Monthly Performance</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{Math.round((monthMins / 60) * 10) / 10}h</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>+{monthXp} XP this month</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Annual Progress</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{Math.round((annualMins / 60) * 10) / 10}h</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{snapshot.activeDaysCount}/365 active days</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Goal Milestones</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{doneMilestones}/{totalMilestones}</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{goals.length} active goals</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Total XP & Level</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{profile.totalXp} XP</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Longest streak: {snapshot.longestDailyStreak}d</div>
            </Card>
          </div>
          <ReviewView todayKey={todayKey} tasks={tasks} habitLogs={habitLogs} sessions={focusSessions} />
        </div>
      )}

      {tab === 'usage' && (
        <div className="space-y-5">
          <Card className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">Productive vs Entertainment Screen Time</h2>
              <span className="chip text-[11px]">{wellbeingLogs.length > 0 ? 'Logged Screen Time' : 'Not logged yet'}</span>
            </div>
            {wellbeingLogs.length === 0 ? (
              <p className="text-xs py-4" style={{ color: 'var(--text-secondary)' }}>
                No screen-time logs recorded yet. Log your daily usage in Goals → Goals & Wellness or connect Android Usage Access in Profile.
              </p>
            ) : (
              <div className="space-y-2.5">
                {wellbeingLogs.slice(-7).map((log) => {
                  const total = Math.max(1, log.totalMinutes);
                  const distMins = log.apps
                    .filter((a) => a.category === 'Social' || a.category === 'Games' || a.category === 'Entertainment')
                    .reduce((s, a) => s + a.minutes, 0);
                  const prodMins = Math.max(0, log.totalMinutes - distMins);
                  const prodPct = Math.round((prodMins / total) * 100);
                  const distPct = 100 - prodPct;
                  return (
                    <div key={log.date} className="space-y-1 text-xs">
                      <div className="flex justify-between font-semibold tabular-nums">
                        <span>{log.date}</span>
                        <span>{prodMins}m productive / {distMins}m entertainment ({log.totalMinutes}m total)</span>
                      </div>
                      <div className="h-2.5 rounded-full overflow-hidden flex" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                        <div style={{ width: `${prodPct}%`, backgroundColor: 'var(--success)' }} />
                        <div style={{ width: `${distPct}%`, backgroundColor: 'var(--warning)' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5 space-y-2">
            <h2 className="text-base font-bold">Learning Efficiency</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="row">
                <span>Academy Study</span>
                <b>{courses.reduce((a, c) => a + c.studyMinutes, 0)}m</b>
              </div>
              <div className="row">
                <span>Deep Focus Sessions</span>
                <b>{focusSessions.reduce((a, f) => a + f.durationMinutes, 0)}m</b>
              </div>
              <div className="row">
                <span>Typing Practice</span>
                <b>{typingSessions.length} sessions</b>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
