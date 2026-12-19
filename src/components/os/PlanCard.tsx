import { CalendarCheck, Plus } from 'lucide-react';
import type { DailyTask } from '../../types/lifeOs';
import { db } from '../../db/database';
import { DAILY_BLOCKS, phaseFor } from '../../data/plan365';

export function PlanCard({ todayKey, tasks, journeyDay, onReview }: {
  todayKey: string; tasks: DailyTask[]; journeyDay: number; onReview: () => void;
}) {
  const phase = phaseFor(journeyDay);
  const isSaturday = new Date().getDay() === 6;
  const have = new Set(tasks.map((t) => t.id));
  const missing = DAILY_BLOCKS.filter((b) => !have.has(`plan-${todayKey}-${b.id}`));
  const doneMin = (pillar: string) =>
    tasks.filter((t) => t.pillar === pillar).reduce((a, t) => a + (t.completed ? Math.max(t.actualMinutes, t.estimatedMinutes) : t.actualMinutes), 0);
  const total = DAILY_BLOCKS.reduce((a, b) => a + b.minutes, 0);
  const done = DAILY_BLOCKS.reduce((a, b) => a + Math.min(b.minutes, doneMin(b.pillar)), 0);

  const addBlocks = () =>
    db.tasks.bulkPut(missing.map((b) => ({
      id: `plan-${todayKey}-${b.id}`, title: b.title, date: todayKey, pillar: b.pillar,
      priority: b.id === 'java' ? ('high' as const) : ('medium' as const),
      estimatedMinutes: b.minutes, actualMinutes: 0, completed: false, xpAwarded: 0, createdAt: new Date().toISOString(),
    })));

  return (
    <section className="panel">
      {isSaturday && (
        <div className="row mb-3" style={{ background: 'var(--tint-butter)', color: 'var(--ink-on-tint)' }}>
          <span className="text-sm font-semibold">It's Saturday: time for your weekly review.</span>
          <button className="pill-btn" onClick={onReview}><CalendarCheck className="w-4 h-4" /> Start review</button>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2>Today's plan · {Math.round((done / total) * 100)}%</h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Phase {phase.n} (days {phase.from}–{phase.to}): {phase.goal}
          </p>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold tabular-nums">{Math.floor(done / 60)}h {done % 60}m <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>/ {total / 60}h</span></div>
          {missing.length > 0 && (
            <button className="pill-btn mt-1" onClick={addBlocks}>
              <Plus className="w-4 h-4" />
              <span>{`Plan ${missing.length} ${missing.length === 1 ? 'block' : 'blocks'}`}</span>
            </button>
          )}
        </div>
      </div>
      <div className="mt-3 grid sm:grid-cols-2 gap-x-5 gap-y-2.5">
        {DAILY_BLOCKS.map((b) => {
          const m = Math.min(b.minutes, doneMin(b.pillar));
          return (
            <div key={b.id}>
              <div className="flex justify-between text-xs font-semibold"><span>{b.title}</span><span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>{m}/{b.minutes}m</span></div>
              <div className="nu-bar" style={{ margin: '4px 0 0', background: 'var(--bg-elevated)' }}>
                <div style={{ width: `${(m / b.minutes) * 100}%`, background: m >= b.minutes ? 'var(--success)' : 'var(--accent-primary)' }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
