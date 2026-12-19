import { useState } from 'react';
import {
  CalendarArrowUp,
  Check,
  GripVertical,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import type {
  AcademyCourse,
  AchievementUnlockRecord,
  CareerProject,
  CelebrationEvent,
  CompletionLevel,
  DailyTask,
  DaySummary,
  DigitalWellbeingLog,
  ExternalIntegration,
  FitnessWorkout,
  Habit,
  HabitLog,
  HomeWidgetId,
  LevelInfo,
  PillarId,
  StreakSnapshot,
  TypingSession,
  UserProfile,
  WorkspaceId,
} from '../types/lifeOs';
import { PILLARS, PILLAR_MAP, PILLAR_SURFACE_TOKENS } from '../data/pillars';
import { ACHIEVEMENTS } from '../engine/achievements';
import { PillarSvgIcon, StreakFlameSvg } from '../components/SvgIcons';
import { EvolutionWorldSvg } from '../components/EvolutionWorldSvg';
import { AchievementBadgeSvg } from '../components/AchievementBadgeSvg';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  applyRecoveryShield,
  claimDailyChallenge,
  claimWeeklyChallenge,
  db,
  setHabitCompletion,
  toggleDailyTask,
} from '../db/database';
import { getDynamicGreeting } from '../engine/momentum';
import { getDailyChallengeProgress, getWeeklyChallengeProgress, XP_CONFIG } from '../engine/rewards';
import { playSoundEffect } from '../utils/sound';
import { addDays, getStartOfWeek, getWeekDates } from '../utils/date';

interface HomeViewProps {
  todayKey: string;
  profile: UserProfile;
  habits: Habit[];
  todayLogs: HabitLog[];
  todayTasks: DailyTask[];
  daySummaries: DaySummary[];
  snapshot: StreakSnapshot;
  levelInfo: LevelInfo;
  achievements: AchievementUnlockRecord[];
  courses?: AcademyCourse[];
  projects?: CareerProject[];
  workouts?: FitnessWorkout[];
  wellbeingLogs?: DigitalWellbeingLog[];
  typingSessions?: TypingSession[];
  integrations?: ExternalIntegration[];
  onCelebrations: (events: CelebrationEvent[]) => void;
  onXpGain?: (amount: number, label: string) => void;
  onNavigate?: (ws: WorkspaceId, subTab?: string) => void;
  onOpenFocusRoom?: () => void;
  topSlot?: import("react").ReactNode;
}

export function HomeView({
  todayKey,
  profile,
  habits,
  todayLogs,
  todayTasks,
  daySummaries,
  snapshot,
  levelInfo,
  achievements,
  courses = [],
  projects = [],
  workouts = [],
  wellbeingLogs = [],
  typingSessions = [],
  integrations = [],
  onCelebrations,
  onXpGain,
  onNavigate,
  onOpenFocusRoom,
  topSlot,
}: HomeViewProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [taskError, setTaskError] = useState<string | null>(null);
  const [showTaskOptions, setShowTaskOptions] = useState(false);
  const [newTaskPillar, setNewTaskPillar] = useState<PillarId>('career');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTaskMinutes, setNewTaskMinutes] = useState(30);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [scheduleSlot, setScheduleSlot] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all');
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null);
  const [draggedWidget, setDraggedWidget] = useState<HomeWidgetId | null>(null);

  const activeHabits = habits.filter((h) => h.status === 'active');
  const pausedHabits = habits.filter((h) => h.status === 'paused');

  const logByHabit = new Map<string, HabitLog>();
  for (const l of todayLogs) {
    logByHabit.set(l.habitId, l);
  }

  const habitsCompletedCount = activeHabits.filter((h) => {
    const l = logByHabit.get(h.id);
    return l && l.level !== 'none';
  }).length;

  const tasksCompletedCount = todayTasks.filter((t) => t.completed).length;
  const totalItems = activeHabits.length + todayTasks.length;
  const completedItems = habitsCompletedCount + tasksCompletedCount;
  const completionPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const todaySummary = daySummaries.find((s) => s.date === todayKey);
  const todayXp = todaySummary?.xpEarned ?? 0;
  const todayMinutes = todaySummary?.productiveMinutes ?? 0;

  const greeting = getDynamicGreeting(snapshot, completedItems, totalItems);

  const yesterdayKey = addDays(todayKey, -1);
  const yesterdaySummary = daySummaries.find((s) => s.date === yesterdayKey);
  const canShieldYesterday =
    snapshot.availableShields > 0 &&
    (!yesterdaySummary || yesterdaySummary.status === 'empty') &&
    !profile.shieldsUsedDates.includes(yesterdayKey);

  const weekDates = getWeekDates(todayKey);
  const summaryMap = new Map(daySummaries.map((s) => [s.date, s]));

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) {
      setTaskError('Enter a task title.');
      return;
    }
    setTaskError(null);
    setIsAddingTask(true);
    try {
      await db.tasks.add({
        id: `task-${Date.now()}`,
        title,
        date: todayKey,
        pillar: newTaskPillar,
        priority: newTaskPriority,
        estimatedMinutes: Math.max(5, newTaskMinutes),
        actualMinutes: 0,
        completed: false,
        xpAwarded: 0,
        createdAt: new Date().toISOString(),
      });
      setNewTaskTitle('');
    } finally {
      setIsAddingTask(false);
    }
  };

  const handleCycleHabit = async (habit: Habit, level: CompletionLevel) => {
    const current = logByHabit.get(habit.id)?.level ?? 'none';
    const next = current === level ? 'none' : level;
    if (next !== 'none') {
      playSoundEffect('task', profile.soundEnabled);
      const earned = next === 'full' ? habit.xpFull : habit.xpMinimum;
      if (current === 'none') onXpGain?.(earned, habit.title);
    }
    const events = await setHabitCompletion(habit, todayKey, next);
    onCelebrations(events);
  };

  const handleToggleTask = async (task: DailyTask) => {
    if (!task.completed) {
      playSoundEffect('task', profile.soundEnabled);
      onXpGain?.(XP_CONFIG.task[task.priority], task.title);
    }
    const events = await toggleDailyTask(task);
    onCelebrations(events);
  };

  const handleMoveTaskTomorrow = async (task: DailyTask) => {
    await db.tasks.update(task.id, { date: addDays(todayKey, 1) });
    setOpenMenuTaskId(null);
  };

  const handleDeleteTask = async (taskId: string) => {
    await db.tasks.delete(taskId);
    setOpenMenuTaskId(null);
  };

  const dailyChallenge = getDailyChallengeProgress(todayLogs, todayTasks);
  const dailyClaimed = profile.dailyChallengeClaimedDates?.includes(todayKey) ?? false;
  const weeklyChallenge = getWeeklyChallengeProgress(
    daySummaries,
    todayKey,
    profile.weeklyCommitmentDays
  );
  const weekStartKey = getStartOfWeek(todayKey);
  const weeklyClaimed = profile.weeklyChallengeClaimedWeeks?.includes(weekStartKey) ?? false;

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (completionPct / 100) * circumference;

  const learningPillars: PillarId[] = ['english', 'mathematics', 'science', 'knowledge'];
  const countPillarDone = (ids: PillarId[]) => {
    const hDone = activeHabits.filter((h) => {
      if (!ids.includes(h.pillar)) return false;
      const l = logByHabit.get(h.id);
      return l && l.level !== 'none';
    }).length;
    const tDone = todayTasks.filter((t) => ids.includes(t.pillar) && t.completed).length;
    return hDone + tDone;
  };
  const countPillarTotal = (ids: PillarId[]) =>
    activeHabits.filter((h) => ids.includes(h.pillar)).length +
    todayTasks.filter((t) => ids.includes(t.pillar)).length;

  const spotlightBlocks = [
    { id: 'career', label: 'Career', pillar: 'career' as PillarId, bg: 'var(--tint-sage)', done: countPillarDone(['career']), total: countPillarTotal(['career']) },
    { id: 'fitness', label: 'Fitness', pillar: 'fitness' as PillarId, bg: 'var(--tint-terracotta)', done: countPillarDone(['fitness']), total: countPillarTotal(['fitness']) },
    { id: 'chess', label: 'Chess', pillar: 'chess' as PillarId, bg: 'var(--tint-butter)', done: countPillarDone(['chess']), total: countPillarTotal(['chess']) },
    { id: 'learning', label: 'Learning', pillar: 'knowledge' as PillarId, bg: 'var(--tint-lavender)', done: countPillarDone(learningPillars), total: countPillarTotal(learningPillars) },
  ];

  // Top priorities: incomplete high-priority tasks first
  const topPriorities = [...todayTasks]
    .filter((t) => !t.completed)
    .sort((a, b) => (a.priority === 'high' ? -1 : b.priority === 'high' ? 1 : 0))
    .slice(0, 3);

  // Schedule slot filtering
  const slotHabits = activeHabits.filter((_, idx) => {
    if (scheduleSlot === 'all') return true;
    if (scheduleSlot === 'morning') return idx < 2;
    if (scheduleSlot === 'afternoon') return idx >= 2 && idx < 4;
    return idx >= 4;
  });

  // Drag-and-drop main widgets
  const defaultMainOrder: HomeWidgetId[] = ['world', 'schedule'];
  const savedOrder = (profile.widgetOrder ?? []).filter(
    (w) => w === 'world' || w === 'schedule'
  );
  const mainOrder: HomeWidgetId[] =
    savedOrder.length === 2 ? savedOrder : defaultMainOrder;
  const hiddenSet = new Set(profile.hiddenWidgets ?? []);

  const handleWidgetDrop = async (targetWidget: HomeWidgetId) => {
    if (!draggedWidget || draggedWidget === targetWidget) return;
    const fullOrder = [...(profile.widgetOrder ?? ['progress', 'pillars', 'schedule', 'focus', 'world', 'achievements'])];
    const fromIdx = fullOrder.indexOf(draggedWidget);
    const toIdx = fullOrder.indexOf(targetWidget);
    if (fromIdx !== -1 && toIdx !== -1) {
      [fullOrder[fromIdx], fullOrder[toIdx]] = [fullOrder[toIdx], fullOrder[fromIdx]];
      await db.profile.update('default', { widgetOrder: fullOrder });
    }
    setDraggedWidget(null);
  };

  const recentAchievements = [...achievements]
    .sort((a, b) => b.unlockedAt.localeCompare(a.unlockedAt))
    .slice(0, 3);

  return (
    <div className="space-y-5">
      {/* Top Command Banner: Greeting + Priorities + Quick Actions */}
      <Card className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Good day, {profile.username} — {greeting}
          </h1>
          {topPriorities.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Priorities:
              </span>
              {topPriorities.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleToggleTask(p)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors hover:brightness-95"
                  style={{ backgroundColor: 'var(--tint-butter)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
                >
                  {p.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenFocusRoom && (
            <Button size="sm" variant="primary" onClick={onOpenFocusRoom}>
              <Timer className="w-4 h-4" /> Focus Session
            </Button>
          )}
          {onNavigate && (
            <>
              <Button size="sm" variant="secondary" onClick={() => onNavigate('goals', 'journal')}>
                Reflect
              </Button>
              <Button size="sm" variant="tertiary" onClick={() => onNavigate('goals', 'projects')}>
                Projects
              </Button>
            </>
          )}
        </div>
      </Card>

      {/* All-in-One Interactive OS Telemetry Grid */}
      {(() => {
        const todayScreen = wellbeingLogs.find((l) => l.date === todayKey);
        const totalLearningMins = courses.reduce((a, c) => a + c.studyMinutes, 0) + typingSessions.reduce((a, s) => a + Math.round(s.durationSeconds / 60), 0);
        const githubConn = integrations.find((i) => i.id === 'github');
        const chessConn = integrations.find((i) => i.id === 'chess');
        const bestWpm = typingSessions.reduce((m, s) => Math.max(m, s.wpm), 0);
        const latestWpm = typingSessions[typingSessions.length - 1]?.wpm ?? 0;
        const codingMins = projects.reduce((a, p) => a + p.codingMinutes, 0);
        const chessDelta = profile.chessRatingCurrent - profile.chessRatingStart;
        const monthPrefix = todayKey.slice(0, 7);
        const monthActive = daySummaries.filter((s) => s.date.startsWith(monthPrefix) && (s.status === 'full' || s.status === 'minimum')).length;

        const bentoCards: {
          title: string;
          value: string;
          sub: string;
          badge: string;
          onClick?: () => void;
        }[] = [
          {
            title: 'Productivity Score',
            value: `${completionPct}%`,
            sub: `${completedItems}/${totalItems} done · ${todayMinutes}m focus`,
            badge: 'Live',
            onClick: () => onNavigate?.('analytics'),
          },
          {
            title: 'Screen Time',
            value: todayScreen ? `${todayScreen.totalMinutes}m` : 'Not logged',
            sub: todayScreen
              ? `${Math.max(
                  0,
                  todayScreen.totalMinutes -
                    todayScreen.apps
                      .filter((a) => a.category === 'Social' || a.category === 'Games' || a.category === 'Entertainment')
                      .reduce((s, a) => s + a.minutes, 0)
                )}m productive apps`
              : 'Log in Goals or Android',
            badge: todayScreen ? (todayScreen.source === 'android-usage-stats' ? 'Auto' : 'Manual') : 'No data',
            onClick: () => onNavigate?.('analytics', 'usage'),
          },
          {
            title: 'Learning Hours',
            value: `${Math.round((totalLearningMins / 60) * 10) / 10}h`,
            sub: `${courses.length} courses · ${courses.reduce((a, c) => a + c.modules.flatMap((m) => m.lessons).filter((l) => l.completed).length, 0)} lessons`,
            badge: 'Academy',
            onClick: () => onNavigate?.('learn', 'academy'),
          },
          {
            title: 'Coding Progress',
            value: githubConn ? `${githubConn.metrics.recentCommits ?? 0} commits` : `${Math.round((codingMins / 60) * 10) / 10}h`,
            sub: githubConn ? `${githubConn.metrics.publicRepos ?? 0} repos · @${githubConn.username}` : `${projects.length} projects tracked`,
            badge: githubConn ? 'GitHub API' : 'Local',
            onClick: () => onNavigate?.(githubConn ? 'profile' : 'goals', githubConn ? 'integrations' : 'projects'),
          },
          {
            title: 'Chess Rating',
            value: `${profile.chessRatingCurrent}`,
            sub: `${chessDelta >= 0 ? `+${chessDelta}` : chessDelta} from start`,
            badge: chessConn ? 'Chess.com API' : 'Manual',
            onClick: () => onNavigate?.(chessConn ? 'profile' : 'achievements', chessConn ? 'integrations' : 'badges'),
          },
          {
            title: 'Typing Speed',
            value: bestWpm > 0 ? `${bestWpm} WPM` : 'Not tested',
            sub: typingSessions.length > 0 ? `Latest: ${latestWpm} WPM · ${typingSessions.length} tests` : 'Try a 1-min test',
            badge: 'Trainer',
            onClick: () => onNavigate?.('learn', 'typing'),
          },
          {
            title: 'Exercise Progress',
            value: `${workouts.length} workouts`,
            sub: `${workouts.reduce((a, w) => a + w.totalMinutes, 0)}m total logged`,
            badge: 'Fitness',
            onClick: () => onNavigate?.('goals', 'habits'),
          },
          {
            title: 'Achievements',
            value: `${achievements.length} badges`,
            sub: `${monthActive}/20d monthly challenge`,
            badge: `Lv.${levelInfo.level}`,
            onClick: () => onNavigate?.('achievements'),
          },
        ];

        return (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {bentoCards.map((c) => (
              <button
                key={c.title}
                type="button"
                onClick={c.onClick}
                className="panel text-left cursor-pointer transition-transform hover:-translate-y-0.5 space-y-1"
              >
                <div className="flex items-start justify-between gap-1.5">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider leading-tight" style={{ color: 'var(--text-secondary)' }}>
                    {c.title}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
                    {c.badge}
                  </span>
                </div>
                <div className="text-lg sm:text-xl font-extrabold tabular-nums truncate">{c.value}</div>
                <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{c.sub}</div>
              </button>
            ))}
          </div>
        );
      })()}

      {topSlot}

      {/* Multi-Column Desktop Grid: 8 cols Main + 4 cols Contextual Side Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 Columns: Draggable World & Interactive Schedule */}
        <div className="xl:col-span-8 space-y-5">
          {mainOrder.map((wId) => {
            if (hiddenSet.has(wId)) return null;

            if (wId === 'world') {
              return (
                <div
                  key="world"
                  draggable
                  onDragStart={() => setDraggedWidget('world')}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleWidgetDrop('world')}
                  className="relative group"
                >
                  <div
                    className="hidden lg:flex items-center gap-1 absolute top-3 right-3 z-10 px-2 py-1 rounded-lg text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity cursor-grab"
                    style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                    title="Drag to reorder widget"
                  >
                    <GripVertical className="w-3 h-3" /> Drag
                  </div>
                  <EvolutionWorldSvg
                    activeDays={snapshot.activeDaysCount}
                    unlockedAchievementIds={achievements.map((a) => a.id)}
                    equippedDecorations={profile.equippedWorldDecorations ?? []}
                    compact
                  />
                </div>
              );
            }

            return (
              <div
                key="schedule"
                draggable
                onDragStart={() => setDraggedWidget('schedule')}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleWidgetDrop('schedule')}
                className="grid grid-cols-1 gap-5"
              >
                {/* Interactive Schedule & Habits */}
                <Card className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold">Interactive Schedule</h2>
                    <div className="flex flex-wrap gap-1">
                      {(['all', 'morning', 'afternoon', 'evening'] as const).map((slot) => (
                        <button
                          key={slot}
                          onClick={() => setScheduleSlot(slot)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer"
                          style={{
                            backgroundColor: scheduleSlot === slot ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                            color: scheduleSlot === slot ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                          }}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {slotHabits.map((habit) => {
                      const log = logByHabit.get(habit.id);
                      const level = log?.level ?? 'none';
                      const tint = PILLAR_SURFACE_TOKENS[habit.pillar];
                      return (
                        <div
                          key={habit.id}
                          className="rounded-xl border p-2.5 flex items-center justify-between gap-2 transition-colors"
                          style={{
                            backgroundColor: level !== 'none' ? tint.bg : 'var(--bg-elevated)',
                            borderColor: level !== 'none' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          }}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PillarSvgIcon pillar={habit.pillar} className="w-5 h-5 shrink-0" color={PILLAR_MAP[habit.pillar].accentColor} />
                            <div className="min-w-0">
                              <div className="font-semibold text-sm truncate">{habit.title}</div>
                              <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                                {habit.minimumTarget} · {habit.normalTarget}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              size="sm"
                              variant={level === 'minimum' ? 'primary' : 'tertiary'}
                              onClick={() => handleCycleHabit(habit, 'minimum')}
                              style={level === 'minimum' ? { backgroundColor: 'var(--reward)', color: 'var(--reward-contrast)' } : undefined}
                            >
                              Min
                            </Button>
                            <Button
                              size="sm"
                              variant={level === 'full' ? 'success' : 'secondary'}
                              onClick={() => handleCycleHabit(habit, 'full')}
                            >
                              <Check className={`w-3.5 h-3.5 ${level === 'full' ? 'check-draw' : ''}`} />
                              Full
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`Pause ${habit.title}`}
                              onClick={() => db.habits.update(habit.id, { status: 'paused' })}
                            >
                              <Pause className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}

                    {pausedHabits.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {pausedHabits.map((h) => (
                          <Button
                            key={h.id}
                            size="sm"
                            variant="tertiary"
                            onClick={() => db.habits.update(h.id, { status: 'active' })}
                          >
                            <Play className="w-3 h-3" /> Resume {h.title}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </Card>

                {/* Today's Tasks with Context Menu */}
                <Card className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">Today’s Tasks</h2>
                    <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {tasksCompletedCount}/{todayTasks.length}
                    </span>
                  </div>

                  <form onSubmit={handleAddTask} className="space-y-2" noValidate>
                    <div className="flex gap-1.5">
                      <input
                        id="daily-task-title"
                        aria-label="Task title"
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => {
                          setNewTaskTitle(e.target.value);
                          if (taskError) setTaskError(null);
                        }}
                        placeholder="Add a task..."
                        className="min-w-0 flex-1 min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: taskError ? 'var(--danger)' : 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <Button
                        size="icon"
                        variant="tertiary"
                        aria-label="Task options"
                        onClick={() => setShowTaskOptions((v) => !v)}
                      >
                        <SlidersHorizontal className="w-4 h-4" />
                      </Button>
                      <Button type="submit" variant="primary" loading={isAddingTask}>
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    {taskError && <p className="text-xs" style={{ color: 'var(--danger)' }}>{taskError}</p>}
                    {showTaskOptions && (
                      <div className="flex flex-wrap gap-1.5 text-xs pt-1">
                        <select
                          aria-label="Task pillar"
                          value={newTaskPillar}
                          onChange={(e) => setNewTaskPillar(e.target.value as PillarId)}
                          className="min-h-[36px] px-2 rounded-lg border outline-none"
                          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                        >
                          {PILLARS.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                        <select
                          aria-label="Task priority"
                          value={newTaskPriority}
                          onChange={(e) => setNewTaskPriority(e.target.value as 'low' | 'medium' | 'high')}
                          className="min-h-[36px] px-2 rounded-lg border outline-none"
                          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                        >
                          <option value="high">High (+25 XP)</option>
                          <option value="medium">Medium (+15 XP)</option>
                          <option value="low">Low (+10 XP)</option>
                        </select>
                        <div className="flex items-center gap-1 min-h-[36px] px-2 rounded-lg border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                          <Timer className="w-3.5 h-3.5" />
                          <input
                            aria-label="Estimated minutes"
                            type="number"
                            min={5}
                            max={360}
                            step={5}
                            value={newTaskMinutes}
                            onChange={(e) => setNewTaskMinutes(Number(e.target.value) || 15)}
                            className="bare-input w-10 bg-transparent outline-none text-center tabular-nums"
                          />
                          <span>m</span>
                        </div>
                      </div>
                    )}
                  </form>

                  <div className="space-y-2">
                    {todayTasks.map((task) => {
                      const pillar = PILLAR_MAP[task.pillar];
                      const menuOpen = openMenuTaskId === task.id;
                      return (
                        <div
                          key={task.id}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setOpenMenuTaskId(menuOpen ? null : task.id);
                          }}
                          className="relative rounded-xl border p-2.5 flex items-center justify-between gap-2 transition-colors"
                          style={{
                            backgroundColor: task.completed ? 'var(--tint-sage)' : 'var(--bg-elevated)',
                            borderColor: task.completed ? 'var(--accent-primary)' : 'var(--border-subtle)',
                            opacity: task.completed ? 0.85 : 1,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleTask(task)}
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <div
                              className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: task.completed ? 'var(--accent-primary)' : 'transparent',
                                borderColor: task.completed ? 'var(--accent-primary)' : 'var(--text-secondary)',
                                color: 'var(--accent-contrast)',
                              }}
                            >
                              {task.completed && <Check className="w-3.5 h-3.5 check-draw" />}
                            </div>
                            <div className="min-w-0">
                              <div className={`text-sm font-medium truncate ${task.completed ? 'line-through' : ''}`}>
                                {task.title}
                              </div>
                              <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                                {pillar.name} · {task.estimatedMinutes}m
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            aria-label={`Task actions for ${task.title}`}
                            onClick={() => setOpenMenuTaskId(menuOpen ? null : task.id)}
                            className="p-1.5 rounded-lg cursor-pointer"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {menuOpen && (
                            <div
                              className="absolute right-2 top-11 z-20 w-44 rounded-xl border p-1.5 space-y-1 text-xs"
                              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
                            >
                              {onOpenFocusRoom && (
                                <button
                                  onClick={() => {
                                    setOpenMenuTaskId(null);
                                    onOpenFocusRoom();
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer hover:bg-black/5"
                                >
                                  <Timer className="w-3.5 h-3.5" /> Focus on this
                                </button>
                              )}
                              <button
                                onClick={() => handleMoveTaskTomorrow(task)}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer hover:bg-black/5"
                              >
                                <CalendarArrowUp className="w-3.5 h-3.5" /> Move to tomorrow
                              </button>
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer hover:bg-black/5"
                                style={{ color: 'var(--danger)' }}
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete task
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </div>
            );
          })}
        </div>

        {/* Right 4 Columns: Contextual Inspector & Quick Stats */}
        <div className="xl:col-span-4 space-y-4" role="complementary" aria-label="Today's summary">
          {!hiddenSet.has('progress') && (
            <Card
              className="p-5 flex items-center justify-between gap-4"
              style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)' }}
            >
              <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(37,53,45,0.14)" strokeWidth="11" />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute text-center tabular-nums">
                  <div className="text-2xl font-extrabold">{completionPct}%</div>
                  <div className="text-[10px] font-bold uppercase opacity-75">Today</div>
                </div>
              </div>

              <div className="space-y-2 flex-1 min-w-0 tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sm font-bold whitespace-nowrap">
                    <StreakFlameSvg active={snapshot.dailyStreak > 0} className="w-5 h-5 shrink-0" />
                    <span>{snapshot.dailyStreak}d streak</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(37,53,45,0.12)' }}>
                    Goal: {[3, 7, 14, 30, 60, 100, 365].find((m) => m > snapshot.dailyStreak) ?? 365}d
                  </span>
                </div>
                <div className="text-xs font-semibold opacity-85">
                  Lv.{levelInfo.level} {levelInfo.title} · +{todayXp} XP · {todayMinutes}m
                </div>
                <div className="flex items-center gap-1 pt-0.5">
                  {weekDates.map((d, idx) => {
                    const s = summaryMap.get(d);
                    const isDone = s && (s.status === 'full' || s.status === 'minimum');
                    const isToday = d === todayKey;
                    return (
                      <span
                        key={d}
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold transition-transform duration-300"
                        style={{
                          backgroundColor: isDone ? 'var(--accent-primary)' : 'rgba(37,53,45,0.12)',
                          color: isDone ? 'var(--accent-contrast)' : 'var(--ink-on-tint)',
                          boxShadow: isToday ? '0 0 0 2px var(--accent-primary)' : undefined,
                          transform: isDone ? 'scale(1.04)' : undefined,
                        }}
                        title={d}
                      >
                        {['M', 'T', 'W', 'T', 'F', 'S', 'S'][idx]}
                      </span>
                    );
                  })}
                </div>
                {canShieldYesterday && (
                  <Button
                    size="sm"
                    onClick={() => applyRecoveryShield(yesterdayKey)}
                    style={{ backgroundColor: 'var(--reward)', color: 'var(--reward-contrast)' }}
                  >
                    <Shield className="w-3.5 h-3.5" /> Protect Yesterday
                  </Button>
                )}
              </div>
            </Card>
          )}

          {!hiddenSet.has('pillars') && (
            <div className="grid grid-cols-2 gap-3">
              {spotlightBlocks.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl p-3.5 border flex flex-col justify-between gap-2"
                  style={{ backgroundColor: b.bg, color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">{b.label}</span>
                    <PillarSvgIcon pillar={b.pillar} className="w-6 h-6" />
                  </div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {b.done}/{b.total}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!hiddenSet.has('focus') && (
            <Card className="p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Active Challenges
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="tabular-nums">
                  <div className="font-bold">Daily · {dailyChallenge.current}/{dailyChallenge.target}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>+{XP_CONFIG.dailyChallenge.xp} XP</div>
                </div>
                <Button
                  size="sm"
                  variant={dailyClaimed ? 'secondary' : 'primary'}
                  disabled={!dailyChallenge.completed || dailyClaimed}
                  onClick={async () => {
                    playSoundEffect('xp', profile.soundEnabled);
                    onXpGain?.(XP_CONFIG.dailyChallenge.xp, 'Daily Challenge');
                    onCelebrations(await claimDailyChallenge(todayKey));
                  }}
                >
                  {dailyClaimed ? 'Claimed' : dailyChallenge.completed ? 'Claim' : 'Active'}
                </Button>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="tabular-nums">
                  <div className="font-bold">Weekly · {weeklyChallenge.current}/{weeklyChallenge.target}d</div>
                  <div style={{ color: 'var(--text-secondary)' }}>+{XP_CONFIG.weeklyChallenge.xp} XP · +1 Token</div>
                </div>
                <Button
                  size="sm"
                  variant={weeklyClaimed ? 'secondary' : 'success'}
                  disabled={!weeklyChallenge.completed || weeklyClaimed}
                  onClick={async () => {
                    playSoundEffect('achievement', profile.soundEnabled);
                    onXpGain?.(XP_CONFIG.weeklyChallenge.xp, 'Weekly Challenge');
                    onCelebrations(await claimWeeklyChallenge(todayKey));
                  }}
                >
                  {weeklyClaimed ? 'Claimed' : weeklyChallenge.completed ? 'Claim' : 'Active'}
                </Button>
              </div>
            </Card>
          )}

          {!hiddenSet.has('achievements') && (
            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                  Recent Badges
                </span>
                {onNavigate && (
                  <button
                    onClick={() => onNavigate('achievements')}
                    className="text-xs font-semibold cursor-pointer"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    View all
                  </button>
                )}
              </div>
              {recentAchievements.length === 0 ? (
                <div className="flex items-center gap-2 text-xs py-1" style={{ color: 'var(--text-secondary)' }}>
                  <Sparkles className="w-4 h-4" /> Complete a habit or task to earn your first badge.
                </div>
              ) : (
                <div className="flex gap-2.5">
                  {recentAchievements.map((rec) => {
                    const def = ACHIEVEMENTS.find((a) => a.id === rec.id);
                    if (!def) return null;
                    return (
                      <div key={rec.id} className="flex flex-col items-center text-center gap-1 flex-1 min-w-0">
                        <AchievementBadgeSvg artworkKey={def.artworkKey} rarity={def.rarity} unlocked className="w-11 h-11" />
                        <span className="text-[10px] font-semibold truncate w-full">{def.name}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
