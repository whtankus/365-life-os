import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, Timer } from 'lucide-react';
import type { CelebrationEvent, DailyTask, UserProfile } from '../../types/lifeOs';
import { toggleDailyTask } from '../../db/database';

const lowEnd = () => (navigator.hardwareConcurrency ?? 8) <= 4;
export const fxOn = (p: UserProfile) => ({
  glass: p.fxGlass ?? !lowEnd(),
  ambient: p.fxAmbient ?? !lowEnd(),
  haptics: p.fxHaptics ?? true,
});
const timeOfDay = (h: number) => (h < 6 ? 'night' : h < 10 ? 'dawn' : h < 17 ? 'day' : h < 20 ? 'dusk' : 'night');

/** Applies effect settings, time-of-day colour and haptics to the whole app. */
export function FxController({ profile }: { profile: UserProfile }) {
  const { glass, ambient, haptics } = fxOn(profile);
  useEffect(() => {
    const root = document.documentElement;
    const calm = profile.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.dataset.fx = glass ? 'glass' : 'solid';
    root.dataset.ambient = ambient && !calm ? 'on' : 'off';
    const tick = () => (root.dataset.tod = timeOfDay(new Date().getHours()));
    tick();
    const id = setInterval(tick, 600000);
    return () => clearInterval(id);
  }, [glass, ambient, profile.reducedMotion]);
  useEffect(() => {
    if (!haptics || !('vibrate' in navigator)) return;
    const on = (e: Event) => {
      const el = (e.target as HTMLElement)?.closest('button, [role="switch"]');
      if (el) navigator.vibrate(el.getAttribute('role') === 'switch' ? 14 : 7);
    };
    document.addEventListener('click', on, true);
    return () => document.removeEventListener('click', on, true);
  }, [haptics]);
  return ambient ? <div className="ambient" aria-hidden /> : null;
}

export function LivingClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  const timeStr = now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const dateStr = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  return (
    <div className="flex items-center gap-2.5">
      <span className="clock tabular-nums">{timeStr}</span>
      <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        · {dateStr}
      </span>
    </div>
  );
}

export function DynamicIsland({ tasks, onFocus, onCelebrations }: {
  tasks: DailyTask[]; onFocus: () => void; onCelebrations: (e: CelebrationEvent[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const left = tasks.filter((t) => !t.completed);
  const rank = { high: 0, medium: 1, low: 2 } as const;
  const next = [...left].sort((a, b) => rank[a.priority] - rank[b.priority] || a.estimatedMinutes - b.estimatedMinutes)[0];
  const pct = tasks.length ? (tasks.length - left.length) / tasks.length : 0;
  const R = 11, C = 2 * Math.PI * R;
  return (
    <div className={`island ${open ? 'open' : ''}`}>
      <button className="island-bar" onClick={() => setOpen(!open)} aria-expanded={open}>
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
          <circle cx="14" cy="14" r={R} fill="none" stroke="var(--bg-hover)" strokeWidth="3" />
          <circle cx="14" cy="14" r={R} fill="none" stroke="var(--accent-primary)" strokeWidth="3" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 14 14)" style={{ transition: 'stroke-dashoffset .6s cubic-bezier(.22,1,.36,1)' }} />
        </svg>
        <span className="truncate text-sm font-semibold flex-1 text-left">{next ? next.title : tasks.length ? 'All clear for today' : 'Nothing planned. Press C to add'}</span>
        <span className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>{Math.round(pct * 100)}%</span>
        <ChevronDown className="w-4 h-4 chev" />
      </button>
      {open && next && (
        <div className="island-body">
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{next.estimatedMinutes} min · {next.priority} priority · {left.length - 1} more</span>
          <span className="flex gap-2">
            <button className="pill-btn" onClick={onFocus}><Timer className="w-4 h-4" /> Focus</button>
            <button className="pill-btn" onClick={async () => onCelebrations(await toggleDailyTask(next))}><CheckCircle2 className="w-4 h-4" /> Done</button>
          </span>
        </div>
      )}
    </div>
  );
}
