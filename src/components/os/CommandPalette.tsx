import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Code2,
  Compass,
  Feather,
  Flame,
  Home,
  LineChart,
  Search,
  Sliders,
  Timer,
  X,
} from 'lucide-react';
import type {
  CareerProject,
  DailyTask,
  Goal,
  Habit,
  JournalEntry,
  KnowledgeItem,
  WorkspaceId,
} from '../../types/lifeOs';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (ws: WorkspaceId) => void;
  onOpenFocusRoom: () => void;
  tasks: DailyTask[];
  habits: Habit[];
  goals: Goal[];
  projects: CareerProject[];
  knowledgeItems: KnowledgeItem[];
  journalEntries: JournalEntry[];
}

interface PaletteEntry {
  id: string;
  label: string;
  group: string;
  subtitle?: string;
  action: () => void;
  icon: typeof Home;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenFocusRoom,
  tasks,
  habits,
  goals,
  projects,
  knowledgeItems,
  journalEntries,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const workspaces: PaletteEntry[] = [
      { id: 'ws-home', label: 'Home — All-in-One Dashboard', group: 'Workspaces', action: () => onNavigate('home'), icon: Home },
      { id: 'ws-learn', label: 'Learn — Academy, Typing & Library', group: 'Workspaces', action: () => onNavigate('learn'), icon: BookOpen },
      { id: 'ws-ana', label: 'Analytics — Heatmaps, Charts & Reports', group: 'Workspaces', action: () => onNavigate('analytics'), icon: LineChart },
      { id: 'ws-goals', label: 'Goals — Habits, Projects, Fitness, Calendar & Journal', group: 'Workspaces', action: () => onNavigate('goals'), icon: Flame },
      { id: 'ws-ach', label: 'Achievements — Badges, Quests, Shop & 365 Journey', group: 'Workspaces', action: () => onNavigate('achievements'), icon: Compass },
      { id: 'ws-prof', label: 'Profile — Integrations, Permissions & Themes', group: 'Workspaces', action: () => onNavigate('profile'), icon: Sliders },
    ];

    const quickActions: PaletteEntry[] = [
      {
        id: 'act-focus',
        label: 'Open Focus Room (Pomodoro & Deep Work)',
        group: 'Quick Actions',
        subtitle: 'Start a timed focus session',
        action: onOpenFocusRoom,
        icon: Timer,
      },
      {
        id: 'act-journal',
        label: 'Write Today’s Journal Reflection',
        group: 'Quick Actions',
        action: () => onNavigate('goals'),
        icon: Feather,
      },
    ];

    const dynamic: PaletteEntry[] = [
      ...projects.map((p) => ({
        id: `p-${p.id}`,
        label: p.title,
        group: 'Projects',
        subtitle: p.techStack.join(', '),
        action: () => onNavigate('goals'),
        icon: Code2,
      })),
      ...goals.map((g) => ({
        id: `g-${g.id}`,
        label: g.title,
        group: 'Goals',
        subtitle: g.measurableTarget,
        action: () => onNavigate('goals'),
        icon: Flame,
      })),
      ...habits.slice(0, 8).map((h) => ({
        id: `h-${h.id}`,
        label: h.title,
        group: 'Habits',
        subtitle: h.normalTarget,
        action: () => onNavigate('goals'),
        icon: Flame,
      })),
      ...tasks.slice(0, 8).map((t) => ({
        id: `t-${t.id}`,
        label: t.title,
        group: 'Tasks',
        subtitle: t.date,
        action: () => onNavigate('home'),
        icon: Home,
      })),
      ...knowledgeItems.slice(0, 10).map((k) => ({
        id: `k-${k.id}`,
        label: k.title,
        group: 'Knowledge',
        subtitle: `${k.kind} · ${k.category}`,
        action: () => onNavigate('learn'),
        icon: BookOpen,
      })),
      ...journalEntries.slice(0, 6).map((j) => ({
        id: `j-${j.id}`,
        label: j.title || `Journal · ${j.date}`,
        group: 'Journal',
        subtitle: j.date,
        action: () => onNavigate('goals'),
        icon: Feather,
      })),
    ];

    return [...quickActions, ...workspaces, ...dynamic];
  }, [goals, habits, journalEntries, knowledgeItems, onNavigate, onOpenFocusRoom, projects, tasks]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = q
    ? entries.filter(
        (e) =>
          e.label.toLowerCase().includes(q) ||
          e.group.toLowerCase().includes(q) ||
          (e.subtitle?.toLowerCase().includes(q) ?? false)
      )
    : entries.slice(0, 12);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border overflow-hidden celebrate-pop"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-card)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search workspaces, tasks, projects, notes, or actions..."
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
              No matching results for “{query}”.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-colors hover:bg-black/5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{item.label}</div>
                      {item.subtitle && (
                        <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <span
                    className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md shrink-0"
                    style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                  >
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
