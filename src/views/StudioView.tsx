import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Palette,
  RotateCcw,
  Sparkles,
  Upload,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AnimationIntensity,
  HomeWidgetId,
  InventoryItem,
  LevelInfo,
  StreakSnapshot,
  ThemeId,
  UserProfile,
  WallpaperId,
} from '../types/lifeOs';
import { THEMES } from '../data/pillars';
import { db, loadDemoJourneyData, resetToFreshStart } from '../db/database';
import { exportLifeOSData, importLifeOSData } from '../utils/exportImport';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PhonePermissionsPanel } from '../components/os/PhonePermissionsPanel';

interface StudioViewProps {
  profile: UserProfile;
  levelInfo: LevelInfo;
  snapshot: StreakSnapshot;
  inventory: InventoryItem[];
}

const WALLPAPERS: { id: WallpaperId; label: string }[] = [
  { id: 'none', label: 'Clean Canvas' },
  { id: 'botanical-dots', label: 'Botanical Dots' },
  { id: 'grid-lines', label: 'Studio Grid' },
  { id: 'warm-waves', label: 'Soft Glow' },
];

const ACCENT_PRESETS = [
  { label: 'Theme Default', value: '' },
  { label: 'Forest Green', value: '#244B3A' },
  { label: 'Terracotta', value: '#B85D43' },
  { label: 'Indigo', value: '#4F46E5' },
  { label: 'Teal', value: '#0F766E' },
];

const WIDGET_LABELS: Record<HomeWidgetId, string> = {
  progress: 'Hero & Daily Ring',
  pillars: '4 Botanical Pillar Tiles',
  schedule: 'Habits & Today’s Tasks',
  world: 'Evolution World Preview',
  focus: 'Daily & Weekly Challenges',
  achievements: 'Recent Milestones',
};

export function StudioView({ profile, levelInfo, snapshot, inventory }: StudioViewProps) {
  const [username, setUsername] = useState(profile.username);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUsername(profile.username);
  }, [profile.lifeId, profile.username]);

  const showStatus = (text: string, isError = false) => {
    setStatusMessage({ text, isError });
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const ownedThemeValues = new Set(inventory.map((i) => i.itemId.replace('theme-', '')));
  const widgetOrder: HomeWidgetId[] = profile.widgetOrder ?? [
    'progress',
    'pillars',
    'schedule',
    'focus',
    'world',
  ];
  const hiddenSet = new Set(profile.hiddenWidgets ?? []);

  const moveWidget = async (idx: number, dir: -1 | 1) => {
    const next = [...widgetOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    await db.profile.update('default', { widgetOrder: next });
  };

  const toggleWidgetVisibility = async (id: HomeWidgetId) => {
    const next = hiddenSet.has(id)
      ? Array.from(hiddenSet).filter((w) => w !== id)
      : [...hiddenSet, id];
    await db.profile.update('default', { hiddenWidgets: next });
  };

  const handleExport = async () => {
    try {
      const json = await exportLifeOSData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `365-life-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showStatus('Backup exported.');
    } catch (err) {
      showStatus(err instanceof Error ? err.message : 'Export failed.', true);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importLifeOSData(text);
      showStatus('Backup restored.');
    } catch (err) {
      showStatus(err instanceof Error ? err.message : 'Import failed.', true);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customisation Studio & Profile</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Personalise your OS identity, themes, wallpapers, accents, widgets, and backups.
        </p>
      </div>

      {statusMessage && (
        <div
          className="rounded-xl border px-4 py-2.5 text-sm font-medium"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: statusMessage.isError ? 'var(--danger)' : 'var(--accent-primary)',
            color: statusMessage.isError ? 'var(--danger)' : 'var(--accent-primary)',
          }}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Identity */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center border-2"
              style={{
                backgroundColor: 'var(--tint-sage)',
                borderColor: 'var(--accent-primary)',
                color: 'var(--ink-on-tint)',
              }}
            >
              <User className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-mono" style={{ color: 'var(--accent-primary)' }}>
                {profile.lifeId}
              </div>
              <h2 className="text-xl font-bold">{profile.username}</h2>
              <div className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                Lv.{levelInfo.level} {levelInfo.title} · {profile.totalXp} XP · {snapshot.activeDaysCount} Active Days
              </div>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await db.profile.update('default', { username: username.trim() || 'Explorer' });
              showStatus('Identity saved.');
            }}
            className="flex gap-2"
          >
            <input
              aria-label="Display Name"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl text-sm border outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <Button type="submit">Save</Button>
          </form>
        </div>
      </Card>

      {/* Themes, Wallpapers & Accent */}
      <Card className="p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-base font-bold">Themes, Wallpapers & Accents</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEMES.map((t) => {
            const active = profile.theme === t.id;
            const unlocked = t.unlockByDefault || ownedThemeValues.has(t.id);
            return (
              <button
                key={t.id}
                onClick={() => {
                  if (!unlocked) {
                    showStatus('Unlock this theme in Playground → Reward Shop first.', true);
                    return;
                  }
                  db.profile.update('default', { theme: t.id as ThemeId });
                }}
                className="rounded-xl border p-3.5 text-left cursor-pointer transition-all"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  opacity: unlocked ? 1 : 0.6,
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border" style={{ backgroundColor: t.previewBg, borderColor: 'var(--border-subtle)' }} />
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: t.previewAccent }} />
                  </div>
                  {active && <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--accent-primary)' }}>Active</span>}
                </div>
                <div className="font-semibold text-sm">{t.name}</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{t.description}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              OS Wallpaper
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WALLPAPERS.map((w) => (
                <Button
                  key={w.id}
                  size="sm"
                  variant={(profile.wallpaper ?? 'none') === w.id ? 'primary' : 'secondary'}
                  onClick={() => db.profile.update('default', { wallpaper: w.id })}
                >
                  {w.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Accent Override
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ACCENT_PRESETS.map((a) => (
                <Button
                  key={a.label}
                  size="sm"
                  variant={(profile.customAccentColor ?? '') === a.value ? 'primary' : 'secondary'}
                  onClick={() => db.profile.update('default', { customAccentColor: a.value })}
                >
                  {a.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Phone & Device Permissions */}
      <Card className="p-5 space-y-3">
        <div>
          <h2 className="text-base font-bold">Phone & Device Permissions</h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Connect notifications, clock reminders, screen wake lock, phone usage, calendar (.ics), and notes.
          </p>
        </div>
        <PhonePermissionsPanel dailyReminderTime={profile.dailyReminderTime ?? '08:30'} />
      </Card>

      {/* Dashboard Widget Customisation + Sound/Motion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <h2 className="text-base font-bold">Home Widget Layout</h2>
          <div className="space-y-2">
            {widgetOrder.map((wId, idx) => {
              const hidden = hiddenSet.has(wId);
              return (
                <div
                  key={wId}
                  className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', opacity: hidden ? 0.55 : 1 }}
                >
                  <span className="font-semibold">{WIDGET_LABELS[wId] ?? wId}</span>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" aria-label={`Move ${wId} up`} onClick={() => moveWidget(idx, -1)}>
                      <ArrowUp className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" aria-label={`Move ${wId} down`} onClick={() => moveWidget(idx, 1)}>
                      <ArrowDown className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" aria-label={`Toggle ${wId} visibility`} onClick={() => toggleWidgetVisibility(wId)}>
                      {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="text-base font-bold">Sound, Motion & Navigation</h2>
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div className="flex items-center gap-2 text-sm font-medium">
              {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              Sound Effects
            </div>
            <input
              type="checkbox"
              checked={profile.soundEnabled}
              onChange={() => db.profile.update('default', { soundEnabled: !profile.soundEnabled })}
              className="w-4 h-4 accent-[#244B3A]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-sm font-medium">Reduced Motion</span>
            <input
              type="checkbox"
              checked={profile.reducedMotion}
              onChange={() => db.profile.update('default', { reducedMotion: !profile.reducedMotion })}
              className="w-4 h-4 accent-[#244B3A]"
            />
          </label>

          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">Interface Density</span>
            <div className="flex gap-1.5">
              {(['comfortable', 'compact'] as const).map((d) => (
                <Button
                  key={d}
                  size="sm"
                  variant={(profile.density ?? 'comfortable') === d ? 'primary' : 'secondary'}
                  onClick={() => db.profile.update('default', { density: d })}
                  className="capitalize"
                >
                  {d}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">Animation Intensity</span>
            <div className="flex gap-1.5">
              {(['full', 'subtle', 'none'] as AnimationIntensity[]).map((lvl) => (
                <Button
                  key={lvl}
                  size="sm"
                  variant={profile.animationIntensity === lvl ? 'primary' : 'secondary'}
                  onClick={() => db.profile.update('default', { animationIntensity: lvl })}
                  className="capitalize"
                >
                  {lvl}
                </Button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t flex flex-wrap gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <Button size="sm" variant="secondary" onClick={handleExport}>
              <Download className="w-4 h-4" /> Export JSON
            </Button>
            <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4" /> Restore JSON
            </Button>
            <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
            <Button
              size="sm"
              variant="tertiary"
              onClick={async () => {
                await resetToFreshStart();
                showStatus('Reset to Day 1 fresh start.');
              }}
            >
              <RotateCcw className="w-4 h-4" /> Fresh Start
            </Button>
            <Button
              size="sm"
              variant="tertiary"
              onClick={async () => {
                await loadDemoJourneyData();
                showStatus('Loaded 6-day demo preview.');
              }}
            >
              <Sparkles className="w-4 h-4" /> Demo Data
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
