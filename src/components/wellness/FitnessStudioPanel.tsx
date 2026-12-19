import { useState } from 'react';
import { Dumbbell, Plus, Trash2 } from 'lucide-react';
import type { BodyBenchmark, FitnessCategory, FitnessWorkout } from '../../types/lifeOs';
import { db } from '../../db/database';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface FitnessStudioPanelProps {
  todayKey: string;
  workouts: FitnessWorkout[];
  benchmarks: BodyBenchmark[];
}

interface ExerciseTemplate {
  name: string;
  category: FitnessCategory;
  defaultSets: number;
  defaultReps: string;
  restSeconds: number;
  cue: string;
}

const EXERCISE_LIBRARY: ExerciseTemplate[] = [
  { name: 'Push-Ups', category: 'Calisthenics', defaultSets: 4, defaultReps: '15 reps', restSeconds: 60, cue: 'Brace core, elbows 45°, full lockout.' },
  { name: 'Pull-Ups', category: 'Calisthenics', defaultSets: 4, defaultReps: '8 reps', restSeconds: 90, cue: 'Depress scapulae, chest toward bar.' },
  { name: 'Bodyweight Squats', category: 'Strength', defaultSets: 4, defaultReps: '20 reps', restSeconds: 60, cue: 'Knees track over toes, depth below parallel.' },
  { name: 'Forearm Plank', category: 'Strength', defaultSets: 3, defaultReps: '60 sec', restSeconds: 45, cue: 'Posterior pelvic tilt, steady breathing.' },
  { name: 'Thoracic Openers', category: 'Mobility', defaultSets: 2, defaultReps: '10/side', restSeconds: 30, cue: 'Slow rotation, keep hips stacked.' },
  { name: 'Hamstring Fold', category: 'Flexibility', defaultSets: 2, defaultReps: '45 sec', restSeconds: 20, cue: 'Hinge from hips with neutral spine.' },
  { name: 'Zone 2 Run / Walk', category: 'Cardio', defaultSets: 1, defaultReps: '30 min', restSeconds: 0, cue: 'Conversational pace, steady nasal breathing.' },
  { name: 'Single-Leg Balance', category: 'Balance', defaultSets: 3, defaultReps: '30 sec/side', restSeconds: 20, cue: 'Root big toe, level pelvis.' },
];

export function FitnessStudioPanel({ todayKey, workouts, benchmarks }: FitnessStudioPanelProps) {
  const [catFilter, setCatFilter] = useState<'all' | FitnessCategory>('all');
  const [workoutTitle, setWorkoutTitle] = useState('Upper Body & Core');
  const [workoutCat, setWorkoutCat] = useState<FitnessCategory>('Calisthenics');
  const [durationMins, setDurationMins] = useState(35);

  // Benchmark inputs
  const [weightKg, setWeightKg] = useState('');
  const [pushUpsMax, setPushUpsMax] = useState('');
  const [pullUpsMax, setPullUpsMax] = useState('');
  const [plankSec, setPlankSec] = useState('');

  const handleLogWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workoutTitle.trim()) return;
    await db.fitnessWorkouts.add({
      id: `fit-${Date.now()}`,
      date: todayKey,
      title: workoutTitle.trim(),
      category: workoutCat,
      totalMinutes: Math.max(5, durationMins),
      exercises: [],
      completed: true,
      createdAt: new Date().toISOString(),
    });
  };

  const handleQuickLogExercise = async (ex: ExerciseTemplate) => {
    await db.fitnessWorkouts.add({
      id: `fit-${Date.now()}`,
      date: todayKey,
      title: ex.name,
      category: ex.category,
      totalMinutes: 15,
      exercises: [
        {
          name: ex.name,
          category: ex.category,
          sets: ex.defaultSets,
          reps: ex.defaultReps,
          durationMinutes: 15,
          restSeconds: ex.restSeconds,
        },
      ],
      completed: true,
      createdAt: new Date().toISOString(),
    });
  };

  const handleSaveBenchmark = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.bodyBenchmarks.add({
      id: `bm-${Date.now()}`,
      date: todayKey,
      weightKg: weightKg ? Number(weightKg) : undefined,
      pushUpsMax: pushUpsMax ? Number(pushUpsMax) : undefined,
      pullUpsMax: pullUpsMax ? Number(pullUpsMax) : undefined,
      plankSeconds: plankSec ? Number(plankSec) : undefined,
      createdAt: new Date().toISOString(),
    });
    setWeightKg('');
    setPushUpsMax('');
    setPullUpsMax('');
    setPlankSec('');
  };

  const filteredEx = EXERCISE_LIBRARY.filter((e) => catFilter === 'all' || e.category === catFilter);
  const latestBm = [...benchmarks].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  return (
    <div className="space-y-6">
      {/* Benchmark Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-terracotta)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">Workouts Logged</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{workouts.length}</div>
        </div>
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">Max Push-Ups</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{latestBm?.pushUpsMax ?? '—'}</div>
        </div>
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-butter)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">Max Pull-Ups</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{latestBm?.pullUpsMax ?? '—'}</div>
        </div>
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">Plank Record</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{latestBm?.plankSeconds ? `${latestBm.plankSeconds}s` : '—'}</div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Custom Workout & Benchmarks */}
        <Card className="p-5 space-y-4">
          <h3 className="text-base font-bold flex items-center gap-2">
            <Dumbbell className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            Log Workout & Benchmarks
          </h3>

          <form onSubmit={handleLogWorkout} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={workoutTitle}
              onChange={(e) => setWorkoutTitle(e.target.value)}
              placeholder="Workout name"
              className="flex-1 min-w-[160px] min-h-[38px] px-3 rounded-xl text-xs border outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <select
              aria-label="Workout category"
              value={workoutCat}
              onChange={(e) => setWorkoutCat(e.target.value as FitnessCategory)}
              className="min-h-[38px] px-2.5 rounded-xl text-xs border"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {(['Calisthenics', 'Strength', 'Mobility', 'Flexibility', 'Cardio', 'Balance'] as FitnessCategory[]).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              aria-label="Workout minutes"
              min={5}
              value={durationMins}
              onChange={(e) => setDurationMins(Number(e.target.value) || 20)}
              className="w-16 min-h-[38px] px-2 rounded-xl text-xs border text-center tabular-nums"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> Log</Button>
          </form>

          <form onSubmit={handleSaveBenchmark} className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            <input type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="Weight kg" className="min-h-[38px] px-2.5 rounded-xl border tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
            <input type="number" value={pushUpsMax} onChange={(e) => setPushUpsMax(e.target.value)} placeholder="Push-ups" className="min-h-[38px] px-2.5 rounded-xl border tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
            <input type="number" value={pullUpsMax} onChange={(e) => setPullUpsMax(e.target.value)} placeholder="Pull-ups" className="min-h-[38px] px-2.5 rounded-xl border tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
            <input type="number" value={plankSec} onChange={(e) => setPlankSec(e.target.value)} placeholder="Plank (s)" className="min-h-[38px] px-2.5 rounded-xl border tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
            <div className="col-span-2 sm:col-span-4 flex justify-end">
              <Button type="submit" size="sm" variant="secondary">Record Benchmark</Button>
            </div>
          </form>

          <div className="space-y-1.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Recent Workouts
            </div>
            {workouts.slice(-4).reverse().map((w) => (
              <div key={w.id} className="flex items-center justify-between text-xs rounded-xl px-3 py-2" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                <span><strong>{w.title}</strong> · {w.category}</span>
                <div className="flex items-center gap-2">
                  <span className="tabular-nums">{w.totalMinutes}m · {w.date}</span>
                  <button onClick={() => db.fitnessWorkouts.delete(w.id)} aria-label="Delete workout" className="p-1 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Exercise Library */}
        <Card className="p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold">Training Library</h3>
            <div className="flex flex-wrap gap-1">
              {(['all', 'Calisthenics', 'Strength', 'Mobility', 'Flexibility', 'Cardio'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCatFilter(c)}
                  className="px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: catFilter === c ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                    color: catFilter === c ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredEx.map((ex) => (
              <div key={ex.name} className="rounded-xl border p-3 space-y-1.5" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{ex.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/10">{ex.category}</span>
                </div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {ex.defaultSets} × {ex.defaultReps} · Rest {ex.restSeconds}s
                </div>
                <p className="text-[11px] opacity-80">{ex.cue}</p>
                <Button size="sm" variant="secondary" onClick={() => handleQuickLogExercise(ex)} className="w-full">
                  Log Session
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
