import { useState } from 'react';
import { Droplets, Dumbbell, Moon } from 'lucide-react';
import type {
  BodyBenchmark,
  CelebrationEvent,
  DigitalWellbeingLog,
  FitnessWorkout,
  Goal,
  Habit,
  HabitLog,
  WellnessLog,
} from '../types/lifeOs';
import { db } from '../db/database';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GoalsView } from './GoalsView';
import { FitnessStudioPanel } from '../components/wellness/FitnessStudioPanel';
import { DigitalWellbeingPanel } from '../components/wellness/DigitalWellbeingPanel';

interface WellnessViewProps {
  todayKey: string;
  goals: Goal[];
  habits: Habit[];
  habitLogs: HabitLog[];
  wellnessLog: WellnessLog | undefined;
  workouts: FitnessWorkout[];
  benchmarks: BodyBenchmark[];
  wellbeingLogs: DigitalWellbeingLog[];
  soundEnabled: boolean;
  onCelebrations: (events: CelebrationEvent[]) => void;
  onXpGain?: (amount: number, label: string) => void;
}

export function WellnessView({
  todayKey,
  goals,
  habits,
  habitLogs,
  wellnessLog,
  workouts,
  benchmarks,
  wellbeingLogs,
  soundEnabled,
  onCelebrations,
  onXpGain,
}: WellnessViewProps) {
  const [subTab, setSubTab] = useState<'overview' | 'fitness' | 'wellbeing' | 'goals'>('overview');
  const [sleepHours, setSleepHours] = useState(wellnessLog?.sleepHours ?? 7.5);
  const [waterGlasses, setWaterGlasses] = useState(wellnessLog?.waterGlasses ?? 0);
  const [workoutMinutes, setWorkoutMinutes] = useState(wellnessLog?.workoutMinutes ?? 0);
  const [workoutType, setWorkoutType] = useState(wellnessLog?.workoutType ?? 'Calisthenics');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveWellness = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.wellnessLogs.put({
      date: todayKey,
      sleepHours,
      waterGlasses,
      workoutMinutes,
      workoutType,
      notes: '',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Wellness, Fitness & Digital Wellbeing</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Sleep, workouts, screen-time awareness, goals, and sustainable habits.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'overview', label: 'Daily Check-In' },
              { id: 'fitness', label: 'Fitness Studio' },
              { id: 'wellbeing', label: 'Digital Wellbeing' },
              { id: 'goals', label: 'Goals & Habits' },
            ] as const
          ).map((t) => (
            <Button
              key={t.id}
              size="sm"
              variant={subTab === t.id ? 'primary' : 'secondary'}
              onClick={() => setSubTab(t.id)}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      {subTab === 'fitness' && (
        <FitnessStudioPanel todayKey={todayKey} workouts={workouts} benchmarks={benchmarks} />
      )}

      {subTab === 'wellbeing' && (
        <DigitalWellbeingPanel todayKey={todayKey} logs={wellbeingLogs} />
      )}

      {subTab === 'goals' && (
        <Card className="p-5">
          <GoalsView
            todayKey={todayKey}
            goals={goals}
            habits={habits}
            habitLogs={habitLogs}
            soundEnabled={soundEnabled}
            onCelebrations={onCelebrations}
            onXpGain={onXpGain}
          />
        </Card>
      )}

      {subTab === 'overview' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveWellness} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div
                className="rounded-2xl p-4 border space-y-2"
                style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-75">
                  <Moon className="w-4 h-4" /> Sleep Duration
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-3xl font-extrabold tabular-nums">{sleepHours}h</span>
                  <input
                    aria-label="Sleep hours"
                    type="range"
                    min={3}
                    max={12}
                    step={0.5}
                    value={sleepHours}
                    onChange={(e) => setSleepHours(Number(e.target.value))}
                    className="w-28 accent-[#244B3A]"
                  />
                </div>
              </div>

              <div
                className="rounded-2xl p-4 border space-y-2"
                style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-75">
                  <Droplets className="w-4 h-4" /> Hydration
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-3xl font-extrabold tabular-nums">{waterGlasses} / 8</span>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => setWaterGlasses((g) => Math.max(0, g - 1))}>
                      -
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => setWaterGlasses((g) => Math.min(16, g + 1))}>
                      +1
                    </Button>
                  </div>
                </div>
              </div>

              <div
                className="rounded-2xl p-4 border space-y-2"
                style={{ backgroundColor: 'var(--tint-terracotta)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-75">
                  <Dumbbell className="w-4 h-4" /> Movement
                </div>
                <div className="flex items-center justify-between gap-2">
                  <input
                    aria-label="Workout type"
                    type="text"
                    value={workoutType}
                    onChange={(e) => setWorkoutType(e.target.value)}
                    className="w-28 bg-transparent border-b text-sm font-bold outline-none"
                    style={{ borderColor: 'rgba(37,53,45,0.25)' }}
                  />
                  <div className="flex items-center gap-1">
                    <input
                      aria-label="Workout minutes"
                      type="number"
                      min={0}
                      max={300}
                      value={workoutMinutes}
                      onChange={(e) => setWorkoutMinutes(Number(e.target.value) || 0)}
                      className="w-14 bg-transparent border-b text-right text-lg font-extrabold tabular-nums outline-none"
                      style={{ borderColor: 'rgba(37,53,45,0.25)' }}
                    />
                    <span className="text-xs font-semibold">m</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              {savedNotice && (
                <span className="text-xs font-semibold" style={{ color: 'var(--success)' }}>
                  Wellness log saved!
                </span>
              )}
              <Button type="submit" size="sm" variant="primary">
                Save Today’s Check-In
              </Button>
            </div>
          </form>

          <Card className="p-5">
            <GoalsView
              todayKey={todayKey}
              goals={goals}
              habits={habits}
              habitLogs={habitLogs}
              soundEnabled={soundEnabled}
              onCelebrations={onCelebrations}
              onXpGain={onXpGain}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
