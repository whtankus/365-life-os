import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { HomeWidgetId, UserProfile, WorkspaceId } from '../../types/lifeOs';
import { db } from '../../db/database';
import { fxOn } from './Fx';

const MODULES: { id: WorkspaceId; label: string; hint: string }[] = [
  { id: 'learn', label: 'Learn', hint: 'Courses, typing practice & flashcards' },
  { id: 'analytics', label: 'Analytics', hint: 'Heatmaps, charts & reports' },
  { id: 'goals', label: 'Goals', hint: 'Habits, projects, fitness, calendar & journal' },
  { id: 'achievements', label: 'Achievements', hint: 'Badges, quests, shop & 365 journey' },
];
const SECTIONS: { id: HomeWidgetId; label: string }[] = [
  { id: 'progress', label: 'Progress & streak' },
  { id: 'schedule', label: 'Schedule & tasks' },
  { id: 'focus', label: 'Focus time' },
  { id: 'pillars', label: 'Life areas' },
  { id: 'world', label: 'Evolution world' },
  { id: 'achievements', label: 'Achievements' },
];
const PRESETS: { name: string; desc: string; show: WorkspaceId[]; hideSections: HomeWidgetId[] }[] = [
  { name: 'Essentials', desc: 'Just plan, do, review', show: ['analytics', 'goals'], hideSections: ['world', 'achievements', 'pillars'] },
  { name: 'Student', desc: 'Study and track', show: ['learn', 'analytics', 'goals'], hideSections: ['world'] },
  { name: 'Builder', desc: 'Projects and health', show: ['learn', 'analytics', 'goals', 'achievements'], hideSections: [] },
  { name: 'Everything', desc: 'All modules', show: MODULES.map((m) => m.id), hideSections: [] },
];

function Switch({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return <button role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`switch ${on ? 'on' : ''}`}><i /></button>;
}

export function PersonalizeDrawer({ profile, open, onClose }: { profile: UserProfile; open: boolean; onClose: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);
  if (!open) return null;
  const hiddenWs = new Set(profile.hiddenWorkspaces ?? []);
  const hiddenSec = new Set(profile.hiddenWidgets ?? []);

  const toggleWs = (id: WorkspaceId) => {
    const s = new Set(hiddenWs);
    s.has(id) ? s.delete(id) : s.add(id);
    db.profile.update('default', { hiddenWorkspaces: [...s] });
  };
  const toggleSec = (id: HomeWidgetId) => {
    const s = new Set(hiddenSec);
    s.has(id) ? s.delete(id) : s.add(id);
    db.profile.update('default', { hiddenWidgets: [...s] });
  };
  const applyPreset = (p: (typeof PRESETS)[number]) =>
    db.profile.update('default', {
      hiddenWorkspaces: MODULES.map((m) => m.id).filter((id) => !p.show.includes(id)),
      hiddenWidgets: p.hideSections,
    });
  const clearSamples = async () => {
    await Promise.all([db.goals.clear(), db.habits.clear(), db.habitLogs.clear(), db.tasks.clear(), db.projects.clear(), db.knowledgeItems.clear()]);
    setConfirm(false);
    setCleared(true);
  };
  const finish = async () => {
    await db.profile.update('default', { onboarded: true });
    onClose();
  };

  return (
    <div className="capture-backdrop" style={{ alignItems: 'center', padding: '1.25rem' }} onClick={finish}>
      <div className="capture-card" style={{ maxWidth: 640, maxHeight: '84vh', overflowY: 'auto', padding: '1.25rem' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Make it yours</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Show only what you will actually use. Change this anytime.</p>
          </div>
          <button onClick={finish} aria-label="Close" className="p-2 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <h3 className="mt-5 mb-2">Quick setup</h3>
        <div className="grid grid-cols-2 gap-2">
          {PRESETS.map((p) => (
            <button key={p.name} onClick={() => applyPreset(p)} className="preset">
              <b>{p.name}</b><span>{p.desc}</span>
            </button>
          ))}
        </div>

        <h3 className="mt-5 mb-2">Menu modules</h3>
        <div className="space-y-1.5">
          {MODULES.map((m) => (
            <div key={m.id} className="row">
              <div><div className="text-sm font-semibold">{m.label}</div><div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{m.hint}</div></div>
              <Switch on={!hiddenWs.has(m.id)} onClick={() => toggleWs(m.id)} label={m.label} />
            </div>
          ))}
        </div>

        <h3 className="mt-5 mb-2">Home sections</h3>
        <div className="space-y-1.5">
          {SECTIONS.map((s) => (
            <div key={s.id} className="row">
              <span className="text-sm font-semibold">{s.label}</span>
              <Switch on={!hiddenSec.has(s.id)} onClick={() => toggleSec(s.id)} label={s.label} />
            </div>
          ))}
        </div>

        <h3 className="mt-5 mb-2">Effects</h3>
        <div className="space-y-1.5">
          {([
            ['fxGlass', 'Glass surfaces', 'Frosted cards and floating navigation', fxOn(profile).glass],
            ['fxAmbient', 'Ambient background', 'Slow colour glow that follows the time of day', fxOn(profile).ambient],
            ['fxHaptics', 'Haptic feedback', 'Short vibration on taps (Android phones)', fxOn(profile).haptics],
          ] as const).map(([key, label, hint, on]) => (
            <div key={key} className="row">
              <div><div className="text-sm font-semibold">{label}</div><div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{hint}</div></div>
              <Switch on={on} onClick={() => db.profile.update('default', { [key]: !on } as Partial<UserProfile>)} label={label} />
            </div>
          ))}
        </div>

        <h3 className="mt-5 mb-2">Your journey</h3>
        <div className="row">
          <div><div className="text-sm font-semibold">Day 1 is</div><div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Adjust when Day 1 of your 365-day plan begins</div></div>
          <input type="date" value={profile.journeyStartDate} onChange={(e) => e.target.value && db.profile.update('default', { journeyStartDate: e.target.value })} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 12, padding: '.4rem .6rem', color: 'inherit' }} />
        </div>

        <h3 className="mt-5 mb-1">Starter content</h3>
        <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>
          The app ships with starter goals, habits, tasks and projects. Keep them if they match your plan; remove them to start empty.
        </p>
        {cleared ? (
          <p className="text-sm font-semibold" style={{ color: 'var(--success)' }}>✓ Cleared. You are starting with a clean slate.</p>
        ) : confirm ? (
          <div className="flex gap-2">
            <button className="pill-btn" style={{ background: 'var(--danger)' }} onClick={clearSamples}>Yes, delete all goals, habits, tasks & projects</button>
            <button className="pill-btn" style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)' }} onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        ) : (
          <button className="pill-btn" style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)' }} onClick={() => setConfirm(true)}>Remove starter content</button>
        )}

        <button className="pill-btn mt-6 w-full justify-center" style={{ minHeight: 44 }} onClick={finish}><Check className="w-4 h-4" /> Done</button>
      </div>
    </div>
  );
}
