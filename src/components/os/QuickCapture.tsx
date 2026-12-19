import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Timer, X } from 'lucide-react';
import type { CelebrationEvent, DailyTask, PillarId } from '../../types/lifeOs';
import { db, toggleDailyTask } from '../../db/database';
import { toDateKey } from '../../utils/date';

const PILLAR_WORDS: Record<string, PillarId> = {
  work: 'career', career: 'career', job: 'career',
  gym: 'fitness', fitness: 'fitness', health: 'fitness', run: 'fitness',
  chess: 'chess', english: 'english', math: 'mathematics', maths: 'mathematics',
  science: 'science', study: 'knowledge', learn: 'knowledge', read: 'knowledge',
  growth: 'personal-growth', life: 'personal-growth', self: 'personal-growth',
};

/** "Call mom tomorrow 30m !high #health" -> structured task */
export function parseCapture(raw: string) {
  let text = raw.trim();
  let priority: DailyTask['priority'] = 'medium';
  let minutes = 25;
  let pillar: PillarId = 'personal-growth';
  let date = toDateKey();

  const pr = text.match(/!(high|h|medium|med|m|low|l)\b/i);
  if (pr) {
    const k = pr[1].toLowerCase()[0];
    priority = k === 'h' ? 'high' : k === 'l' ? 'low' : 'medium';
    text = text.replace(pr[0], '');
  }
  const mins = text.match(/\b(\d{1,3})\s?(m|min|mins)\b/i);
  if (mins) {
    minutes = Math.max(5, Number(mins[1]));
    text = text.replace(mins[0], '');
  }
  const tag = text.match(/#([a-z-]+)/i);
  if (tag) {
    pillar = PILLAR_WORDS[tag[1].toLowerCase()] ?? pillar;
    text = text.replace(tag[0], '');
  }
  if (/\btomorrow\b/i.test(text)) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    date = toDateKey(d);
    text = text.replace(/\btomorrow\b/i, '');
  } else if (/\btoday\b/i.test(text)) {
    text = text.replace(/\btoday\b/i, '');
  }
  return { title: text.replace(/\s+/g, ' ').trim(), priority, minutes, pillar, date };
}

export function QuickCapture({
  open: controlledOpen,
  onOpenChange,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
} = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };
  const [value, setValue] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const parsed = parseCapture(value);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => ref.current?.focus(), 30);
  }, [open]);

  const submit = async () => {
    if (!parsed.title) return;
    await db.tasks.add({
      id: `task-${Date.now()}`,
      title: parsed.title,
      date: parsed.date,
      pillar: parsed.pillar,
      priority: parsed.priority,
      estimatedMinutes: parsed.minutes,
      actualMinutes: 0,
      completed: false,
      xpAwarded: 0,
      createdAt: new Date().toISOString(),
    });
    setValue('');
    setOpen(false);
  };

  return (
    <>
      {open && (
        <div className="capture-backdrop" onClick={() => setOpen(false)}>
          <div className="capture-card" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2">
              <input
                ref={ref}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="Call mom tomorrow 30m !high #health"
                className="capture-input"
                aria-label="Task"
              />
              {parsed.title && (
                <button
                  onClick={submit}
                  className="pill-btn shrink-0"
                  aria-label="Add task"
                >
                  Add
                </button>
              )}
              <button onClick={() => setOpen(false)} aria-label="Close" className="p-2 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {parsed.title && (
              <div className="flex flex-wrap gap-1.5 mt-3 text-xs">
                {[parsed.date === toDateKey() ? 'Today' : parsed.date, `${parsed.minutes} min`, `${parsed.priority} priority`, parsed.pillar].map((c) => (
                  <span key={c} className="chip">{c}</span>
                ))}
              </div>
            )}
            <p className="text-xs mt-3" style={{ color: 'var(--text-secondary)' }}>
              Type naturally. Use !high, #gym, 30m, tomorrow. Press Enter to add.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

/** Picks the single best task to do now: high priority first, then quickest. */
export function NextUpCard({
  tasks,
  overdue,
  onRollover,
  onCelebrations,
  onOpenFocusRoom,
  onNavigate,
}: {
  tasks: DailyTask[];
  overdue: number;
  onRollover: () => void;
  onCelebrations: (e: CelebrationEvent[]) => void;
  onOpenFocusRoom: () => void;
  onNavigate: () => void;
}) {
  const open = tasks.filter((t) => !t.completed);
  const rank = { high: 0, medium: 1, low: 2 } as const;
  const next = [...open].sort((a, b) => rank[a.priority] - rank[b.priority] || a.estimatedMinutes - b.estimatedMinutes)[0];
  const done = tasks.length - open.length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <section className="next-up">
      <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">Do this next</div>
      {next ? (
        <>
          <h2 className="text-xl sm:text-2xl font-bold mt-1 leading-snug">{next.title}</h2>
          <p className="text-sm opacity-80 mt-1">
            {next.estimatedMinutes} min · {next.priority} priority · {open.length - 1} more after this
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            <button className="nu-btn nu-primary" onClick={onOpenFocusRoom}>
              <Timer className="w-4 h-4" /> Start focus
            </button>
            <button className="nu-btn" onClick={async () => onCelebrations(await toggleDailyTask(next))}>
              <CheckCircle2 className="w-4 h-4" /> Mark done
            </button>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-xl sm:text-2xl font-bold mt-1">{tasks.length ? 'All clear. Great day.' : 'Nothing planned yet'}</h2>
          <p className="text-sm opacity-80 mt-1">Press C anywhere to capture a task in seconds.</p>
          <button className="nu-btn mt-4" onClick={onNavigate}>
            Open planner <ArrowRight className="w-4 h-4" />
          </button>
        </>
      )}
      {overdue > 0 && (
        <button className="nu-btn mt-3" onClick={onRollover}>
          <ArrowRight className="w-4 h-4" /> Move {overdue} overdue to today
        </button>
      )}
      <div className="nu-bar" aria-label={`${pct}% of today done`}>
        <div style={{ width: `${pct}%` }} />
      </div>
    </section>
  );
}
