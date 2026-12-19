import { useMemo, useState } from 'react';
import { ArrowRightCircle, Share2, Flame, Target, Timer, Trophy } from 'lucide-react';
import type { DailyTask, FocusSessionRecord, HabitLog } from '../types/lifeOs';
import { db } from '../db/database';
import { toDateKey } from '../utils/date';

export function rolloverOverdue(todayKey: string) {
  return db.tasks.filter((t) => !t.completed && t.date < todayKey).modify({ date: todayKey });
}

const lastDays = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return { key: toDateKey(d), label: d.toLocaleDateString(undefined, { weekday: 'short' }) };
  });

export function ReviewView({ todayKey, tasks, habitLogs, sessions }: {
  todayKey: string; tasks: DailyTask[]; habitLogs: HabitLog[]; sessions: FocusSessionRecord[];
}) {
  const days = useMemo(() => lastDays(7), []);
  const [shareText, setShareText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const stats = useMemo(() => days.map((d) => ({
    ...d,
    done: tasks.filter((t) => t.date === d.key && t.completed).length,
    planned: tasks.filter((t) => t.date === d.key).length,
    focus: sessions.filter((s) => s.date === d.key && s.completed).reduce((a, s) => a + s.durationMinutes, 0),
    habits: habitLogs.filter((l) => l.date === d.key).length,
  })), [days, tasks, sessions, habitLogs]);

  const done = stats.reduce((a, s) => a + s.done, 0);
  const planned = stats.reduce((a, s) => a + s.planned, 0);
  const focus = stats.reduce((a, s) => a + s.focus, 0);
  const rate = planned ? Math.round((done / planned) * 100) : 0;
  const best = [...stats].sort((a, b) => b.done + b.focus / 30 - (a.done + a.focus / 30))[0];
  const overdue = tasks.filter((t) => !t.completed && t.date < todayKey);
  const wins = tasks.filter((t) => t.completed && days.some((d) => d.key === t.date)).slice(0, 6);
  const max = Math.max(1, ...stats.map((s) => s.done));
  const verdict = rate >= 80 ? 'Outstanding week. Protect this rhythm.' : rate >= 50 ? 'Solid. Pick one habit to tighten next week.' : planned ? 'Plan fewer tasks and finish them. Small wins compound.' : 'Plan a few tasks to get a real review.';

  const share = async () => {
    const text = `My week (${days[0].label}–${days[6].label}): ${done}/${planned} tasks done${planned ? ` (${rate}%)` : ''}, ${focus} min deep focus, ${stats.reduce((a, s) => a + s.habits, 0)} habit check-ins. Best day: ${best?.label ?? '-'}.`;
    setShareText(text);
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* shown below to copy manually */ }
  };

  const kpis = [
    { icon: Target, label: 'Completion', value: planned ? `${rate}%` : '–', sub: `${done} of ${planned} tasks` },
    { icon: Timer, label: 'Deep focus', value: `${Math.round(focus / 6) / 10}h`, sub: `${focus} min total` },
    { icon: Flame, label: 'Habit check-ins', value: String(stats.reduce((a, s) => a + s.habits, 0)), sub: 'this week' },
    { icon: Trophy, label: 'Best day', value: best?.label ?? '-', sub: `${best?.done ?? 0} ${best?.done === 1 ? 'task' : 'tasks'} done` },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Weekly Review</h1>
        <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>{verdict}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button className="pill-btn" onClick={share}><Share2 className="w-4 h-4" /> {copied ? 'Copied!' : 'Share my week'}</button>
          {planned === 0 && <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>No tasks planned yet, so there is nothing to measure. Numbers show a dash instead of a fake 0%.</span>}
        </div>
        {shareText && <textarea readOnly value={shareText} rows={3} className="w-full mt-3 text-sm" onFocus={(e) => e.currentTarget.select()} />}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(({ icon: I, label, value, sub }) => (
          <div key={label} className="kpi">
            <I className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            <div className="text-2xl font-bold mt-2 tabular-nums">{value}</div>
            <div className="text-xs font-semibold">{label}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{sub}</div>
          </div>
        ))}
      </div>
      <div className="panel">
        <h2 className="font-bold mb-3">Tasks finished per day</h2>
        <div className="flex items-end gap-2 h-36">
          {stats.map((s) => (
            <div key={s.key} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
              <span className="text-xs tabular-nums">{s.done}</span>
              <div className="w-full rounded-lg bar" style={{ height: `${Math.max(6, (s.done / max) * 100)}%`, opacity: s.key === todayKey ? 1 : 0.7 }} />
              <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="panel">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold">Carry over ({overdue.length})</h2>
            {overdue.length > 0 && (
              <button className="pill-btn" onClick={() => rolloverOverdue(todayKey)}>
                <ArrowRightCircle className="w-4 h-4" /> Move all to today
              </button>
            )}
          </div>
          {overdue.length === 0 ? <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Nothing left behind. Clean slate.</p> : (
            <ul className="space-y-1.5 text-sm">
              {overdue.slice(0, 8).map((t) => <li key={t.id} className="row"><span>{t.title}</span><span className="chip">{t.date.slice(5)}</span></li>)}
            </ul>
          )}
        </div>
        <div className="panel">
          <h2 className="font-bold mb-3">Wins this week</h2>
          {wins.length === 0 ? <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Finish a task to see it here.</p> : (
            <ul className="space-y-1.5 text-sm">
              {wins.map((t) => <li key={t.id} className="row"><span>✓ {t.title}</span><span className="chip">{t.estimatedMinutes}m</span></li>)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
