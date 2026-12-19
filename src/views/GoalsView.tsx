import { useState } from 'react';
import { Archive, Check, Pause, Play, Plus, Target } from 'lucide-react';
import type { CelebrationEvent, Difficulty, Goal, Habit, HabitLog, HabitType, PillarId } from '../types/lifeOs';
import { PILLARS, PILLAR_MAP, PILLAR_SURFACE_TOKENS } from '../data/pillars';
import { PillarSvgIcon } from '../components/SvgIcons';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { db, toggleGoalMilestoneWithReward } from '../db/database';
import { computeHabitStreak } from '../engine/momentum';
import { XP_CONFIG } from '../engine/rewards';
import { playSoundEffect } from '../utils/sound';

interface GoalsViewProps {
  todayKey: string;
  goals: Goal[];
  habits: Habit[];
  habitLogs: HabitLog[];
  soundEnabled?: boolean;
  onCelebrations?: (events: CelebrationEvent[]) => void;
  onXpGain?: (amount: number, label: string) => void;
}

export function GoalsView({
  todayKey,
  goals,
  habits,
  habitLogs,
  soundEnabled = true,
  onCelebrations,
  onXpGain,
}: GoalsViewProps) {
  const [tab, setTab] = useState<'goals' | 'habits'>('goals');
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showHabitForm, setShowHabitForm] = useState(false);

  // Goal form state
  const [goalTitle, setGoalTitle] = useState('');
  const [goalError, setGoalError] = useState<string | null>(null);
  const [goalPillar, setGoalPillar] = useState<PillarId>('career');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalMilestonesText, setGoalMilestonesText] = useState('');

  // Habit form state
  const [habitTitle, setHabitTitle] = useState('');
  const [habitError, setHabitError] = useState<string | null>(null);
  const [habitPillar, setHabitPillar] = useState<PillarId>('career');
  const [habitType, setHabitType] = useState<HabitType>('duration');
  const [habitDifficulty, setHabitDifficulty] = useState<Difficulty>('medium');
  const [normalTarget, setNormalTarget] = useState('60 mins');
  const [normalMinutes, setNormalMinutes] = useState(60);
  const [minimumTarget, setMinimumTarget] = useState('15 mins');
  const [minimumMinutes, setMinimumMinutes] = useState(15);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) {
      setGoalError('Please enter a goal title.');
      return;
    }
    setGoalError(null);
    const milestones = goalMilestonesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((title, idx) => ({ id: `ms-${Date.now()}-${idx}`, title, completed: false }));

    await db.goals.add({
      id: `goal-${Date.now()}`,
      title: goalTitle.trim(),
      description: '',
      pillar: goalPillar,
      priority: 'high',
      startDate: todayKey,
      targetDate: `${new Date().getFullYear()}-12-31`,
      measurableTarget: goalTarget.trim() || 'Consistent milestone completion',
      milestones,
      createdAt: new Date().toISOString(),
    });
    setGoalTitle('');
    setGoalTarget('');
    setGoalMilestonesText('');
    setShowGoalForm(false);
  };

  const handleToggleMilestone = async (goal: Goal, milestoneId: string) => {
    const ms = goal.milestones.find((m) => m.id === milestoneId);
    if (ms && !ms.completed) {
      playSoundEffect('task', soundEnabled);
      onXpGain?.(XP_CONFIG.milestone.xp, `Milestone: ${ms.title}`);
    }
    const events = await toggleGoalMilestoneWithReward(goal, milestoneId, todayKey);
    onCelebrations?.(events);
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) {
      setHabitError('Please enter a habit name.');
      return;
    }
    setHabitError(null);
    const xpFull = XP_CONFIG.habit[habitDifficulty].full;
    const xpMinimum = XP_CONFIG.habit[habitDifficulty].minimum;

    await db.habits.add({
      id: `habit-${Date.now()}`,
      title: habitTitle.trim(),
      description: '',
      pillar: habitPillar,
      type: habitType,
      status: 'active',
      difficulty: habitDifficulty,
      normalTarget,
      normalMinutes,
      minimumTarget,
      minimumMinutes,
      xpFull,
      xpMinimum,
      scheduleDays: [0, 1, 2, 3, 4, 5, 6],
      createdAt: new Date().toISOString(),
    });

    setHabitTitle('');
    setShowHabitForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Goals & Habits</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Turn long-term ambitions into daily minimum & full commitments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={tab === 'goals' ? 'primary' : 'secondary'}
            onClick={() => setTab('goals')}
          >
            Goals ({goals.length})
          </Button>
          <Button
            variant={tab === 'habits' ? 'primary' : 'secondary'}
            onClick={() => setTab('habits')}
          >
            Habits ({habits.filter((h) => h.status !== 'archived').length})
          </Button>
        </div>
      </div>

      {tab === 'goals' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowGoalForm((v) => !v)}>
              <Plus className="w-4 h-4" /> New Goal
            </Button>
          </div>

          {showGoalForm && (
            <Card className="p-5">
              <form onSubmit={handleCreateGoal} className="space-y-3" noValidate>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium" htmlFor="goal-title-input" style={{ color: 'var(--text-secondary)' }}>
                      Goal Title
                    </label>
                    <input
                      id="goal-title-input"
                      type="text"
                      value={goalTitle}
                      onChange={(e) => {
                        setGoalTitle(e.target.value);
                        if (goalError) setGoalError(null);
                      }}
                      placeholder="e.g. Master Linear Algebra"
                      aria-invalid={Boolean(goalError)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: goalError ? 'var(--danger)' : 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    {goalError && <p className="text-xs" style={{ color: 'var(--danger)' }}>{goalError}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium" htmlFor="goal-pillar-select" style={{ color: 'var(--text-secondary)' }}>
                      Development Pillar
                    </label>
                    <select
                      id="goal-pillar-select"
                      value={goalPillar}
                      onChange={(e) => setGoalPillar(e.target.value as PillarId)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    >
                      {PILLARS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium" htmlFor="goal-target-input" style={{ color: 'var(--text-secondary)' }}>
                    Measurable Target
                  </label>
                  <input
                    id="goal-target-input"
                    type="text"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder="e.g. Complete 120 problem sets"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium" htmlFor="goal-milestones-input" style={{ color: 'var(--text-secondary)' }}>
                    Milestones (comma-separated)
                  </label>
                  <input
                    id="goal-milestones-input"
                    type="text"
                    value={goalMilestonesText}
                    onChange={(e) => setGoalMilestonesText(e.target.value)}
                    placeholder="e.g. Vectors, Matrices, Eigenvalues"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <Button variant="ghost" onClick={() => setShowGoalForm(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary">
                    Save Goal
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map((goal) => {
              const pillar = PILLAR_MAP[goal.pillar];
              const tint = PILLAR_SURFACE_TOKENS[goal.pillar];
              const doneMs = goal.milestones.filter((m) => m.completed).length;
              const pct = goal.milestones.length > 0 ? Math.round((doneMs / goal.milestones.length) * 100) : 0;

              return (
                <Card key={goal.id} className="overflow-hidden flex flex-col">
                  <div
                    className="p-5 flex items-start justify-between gap-3"
                    style={{ backgroundColor: tint.bg, color: tint.ink }}
                  >
                    <div className="flex items-start gap-3">
                      <PillarSvgIcon pillar={goal.pillar} className="w-8 h-8 shrink-0 mt-0.5" color={pillar.accentColor} />
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                          {pillar.name} · {goal.priority}
                        </div>
                        <h3 className="text-lg font-bold leading-snug">{goal.title}</h3>
                        <p className="text-xs mt-0.5 opacity-80">{goal.measurableTarget}</p>
                      </div>
                    </div>
                    <span className="text-2xl font-extrabold tabular-nums">{pct}%</span>
                  </div>

                  <div className="p-5 space-y-3 flex-1">
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                      <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: 'var(--accent-primary)' }} />
                    </div>

                    {goal.milestones.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-xs font-semibold flex items-center gap-1.5 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                          <Target className="w-3.5 h-3.5" /> Milestone Path ({doneMs}/{goal.milestones.length})
                        </div>
                        {goal.milestones.map((m, idx) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleToggleMilestone(goal, m.id)}
                            className="w-full text-left min-h-[40px] px-3 py-2 rounded-xl border text-xs flex items-center gap-2.5 cursor-pointer transition-colors duration-150"
                            style={{
                              backgroundColor: m.completed ? tint.bg : 'var(--bg-elevated)',
                              borderColor: m.completed ? 'var(--accent-primary)' : 'var(--border-subtle)',
                            }}
                          >
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 border text-[10px] font-bold"
                              style={{
                                backgroundColor: m.completed ? 'var(--accent-primary)' : 'var(--bg-surface)',
                                borderColor: m.completed ? 'var(--accent-primary)' : 'var(--border-subtle)',
                                color: m.completed ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                              }}
                            >
                              {m.completed ? <Check className="w-3 h-3 check-draw" /> : idx + 1}
                            </span>
                            <span className={m.completed ? 'line-through opacity-75 font-medium' : 'font-medium'}>{m.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'habits' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowHabitForm((v) => !v)}>
              <Plus className="w-4 h-4" /> New Habit
            </Button>
          </div>

          {showHabitForm && (
            <Card className="p-5">
              <form onSubmit={handleCreateHabit} className="space-y-3" noValidate>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium" htmlFor="habit-title-input" style={{ color: 'var(--text-secondary)' }}>
                      Habit Name
                    </label>
                    <input
                      id="habit-title-input"
                      type="text"
                      value={habitTitle}
                      onChange={(e) => {
                        setHabitTitle(e.target.value);
                        if (habitError) setHabitError(null);
                      }}
                      placeholder="e.g. Physics Problem Solving"
                      aria-invalid={Boolean(habitError)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: habitError ? 'var(--danger)' : 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    {habitError && <p className="text-xs" style={{ color: 'var(--danger)' }}>{habitError}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium" htmlFor="habit-pillar-select" style={{ color: 'var(--text-secondary)' }}>
                      Pillar
                    </label>
                    <select
                      id="habit-pillar-select"
                      value={habitPillar}
                      onChange={(e) => setHabitPillar(e.target.value as PillarId)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    >
                      {PILLARS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium" htmlFor="habit-type-select" style={{ color: 'var(--text-secondary)' }}>
                      Habit Type
                    </label>
                    <select
                      id="habit-type-select"
                      value={habitType}
                      onChange={(e) => setHabitType(e.target.value as HabitType)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    >
                      <option value="yes-no">Yes / No</option>
                      <option value="duration">Duration</option>
                      <option value="quantity">Quantity</option>
                      <option value="frequency">Frequency</option>
                      <option value="numeric">Numeric</option>
                      <option value="progress">Progress</option>
                      <option value="avoidance">Avoidance</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  <input
                    aria-label="Full target"
                    type="text"
                    value={normalTarget}
                    onChange={(e) => setNormalTarget(e.target.value)}
                    placeholder="Full target (e.g. 60 mins)"
                    className="min-h-[42px] px-3 py-2 rounded-xl border outline-none"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                  <input
                    aria-label="Minimum viable target"
                    type="text"
                    value={minimumTarget}
                    onChange={(e) => setMinimumTarget(e.target.value)}
                    placeholder="Minimum viable target (e.g. 15 mins)"
                    className="min-h-[42px] px-3 py-2 rounded-xl border outline-none"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                  <select
                    aria-label="Habit difficulty"
                    value={habitDifficulty}
                    onChange={(e) => setHabitDifficulty(e.target.value as Difficulty)}
                    className="min-h-[42px] px-3 py-2 rounded-xl border outline-none"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  >
                    <option value="easy">Easy ({XP_CONFIG.habit.easy.full} XP)</option>
                    <option value="medium">Medium ({XP_CONFIG.habit.medium.full} XP)</option>
                    <option value="hard">Hard ({XP_CONFIG.habit.hard.full} XP)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="flex items-center gap-2">
                    <span>Full mins:</span>
                    <input
                      type="number"
                      min={1}
                      value={normalMinutes}
                      onChange={(e) => setNormalMinutes(Number(e.target.value) || 30)}
                      className="w-20 px-2 py-1 rounded border bg-transparent tabular-nums"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  </label>
                  <label className="flex items-center gap-2">
                    <span>Minimum mins:</span>
                    <input
                      type="number"
                      min={1}
                      value={minimumMinutes}
                      onChange={(e) => setMinimumMinutes(Number(e.target.value) || 5)}
                      className="w-20 px-2 py-1 rounded border bg-transparent tabular-nums"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setShowHabitForm(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary">
                    Create Habit
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {habits
              .filter((h) => h.status !== 'archived')
              .map((habit) => {
                const pillar = PILLAR_MAP[habit.pillar];
                const streak = computeHabitStreak(habit, habitLogs, todayKey);
                return (
                  <Card key={habit.id} className="p-4 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl" style={{ backgroundColor: 'var(--bg-elevated)', color: pillar.accentColor }}>
                        <PillarSvgIcon pillar={habit.pillar} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm">{habit.title}</h3>
                          {habit.status === 'paused' && (
                            <span
                              className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--reward)' }}
                            >
                              Paused
                            </span>
                          )}
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          {pillar.name} · {habit.type} · Full: {habit.normalTarget} / Min: {habit.minimumTarget}
                        </p>
                        <div className="text-xs mt-2 font-medium tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                          Streak: {streak.current}d · Best: {streak.longest}d
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        size="icon"
                        variant="secondary"
                        onClick={() =>
                          db.habits.update(habit.id, {
                            status: habit.status === 'paused' ? 'active' : 'paused',
                          })
                        }
                        aria-label={habit.status === 'paused' ? `Resume ${habit.title}` : `Pause ${habit.title}`}
                        title={habit.status === 'paused' ? 'Resume' : 'Pause'}
                      >
                        {habit.status === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                      </Button>
                      <Button
                        size="icon"
                        variant="tertiary"
                        onClick={() => db.habits.update(habit.id, { status: 'archived' })}
                        aria-label={`Archive ${habit.title}`}
                        title="Archive"
                      >
                        <Archive className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
