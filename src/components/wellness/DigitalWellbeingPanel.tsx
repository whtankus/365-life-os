import { useEffect, useState } from 'react';
import { Info, Plus, Smartphone, Trash2 } from 'lucide-react';
import type { AppUsageCategory, AppUsageEntry, DigitalWellbeingLog } from '../../types/lifeOs';
import { db } from '../../db/database';
import {
  getAndroidUsageAccessStatus,
  syncAndroidUsageForDate,
  type UsageAccessStatus,
} from '../../utils/androidUsageBridge';
import { getWeekDates } from '../../utils/date';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { HourlyUsageChart } from './HourlyUsageChart';

interface DigitalWellbeingPanelProps {
  todayKey: string;
  logs: DigitalWellbeingLog[];
}

const APP_CATEGORIES: AppUsageCategory[] = [
  'Social',
  'Games',
  'Entertainment',
  'Productivity',
  'Education',
  'Communication',
  'Utilities',
  'Other',
];

export function DigitalWellbeingPanel({ todayKey, logs }: DigitalWellbeingPanelProps) {
  const todayLog = logs.find((l) => l.date === todayKey);
  const [accessStatus, setAccessStatus] = useState<UsageAccessStatus | null>(null);

  const [unlockCount, setUnlockCount] = useState(todayLog?.unlockCount ?? 0);
  const [firstUnlock, setFirstUnlock] = useState(todayLog?.firstUnlockTime ?? '');
  const [lastActivity, setLastActivity] = useState(todayLog?.lastActivityTime ?? '');
  const [dailyLimit, setDailyLimit] = useState(todayLog?.dailyLimitMinutes ?? 150);

  // Add app entry form
  const [appName, setAppName] = useState('');
  const [appCat, setAppCat] = useState<AppUsageCategory>('Social');
  const [appMinutes, setAppMinutes] = useState(20);
  const [appLaunches, setAppLaunches] = useState(4);
  const [appLongest, setAppLongest] = useState(12);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    getAndroidUsageAccessStatus().then(setAccessStatus);
  }, []);

  useEffect(() => {
    if (todayLog) {
      setUnlockCount(todayLog.unlockCount);
      setFirstUnlock(todayLog.firstUnlockTime ?? '');
      setLastActivity(todayLog.lastActivityTime ?? '');
      setDailyLimit(todayLog.dailyLimitMinutes);
    }
  }, [todayLog]);

  const apps = todayLog?.apps ?? [];
  const totalMinutes = apps.reduce((acc, a) => acc + a.minutes, 0);

  const saveLog = async (nextApps: AppUsageEntry[], overrides?: Partial<DigitalWellbeingLog>) => {
    const nextTotal = nextApps.reduce((acc, a) => acc + a.minutes, 0);
    await db.digitalWellbeingLogs.put({
      date: todayKey,
      source: 'manual',
      totalMinutes: nextTotal,
      unlockCount,
      firstUnlockTime: firstUnlock || undefined,
      lastActivityTime: lastActivity || undefined,
      dailyLimitMinutes: Math.max(15, dailyLimit),
      apps: nextApps,
      updatedAt: new Date().toISOString(),
      ...overrides,
    });
  };

  const handleSaveSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveLog(apps);
    setSavedNotice('Wellbeing summary saved locally.');
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleAddApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) return;
    const entry: AppUsageEntry = {
      appName: appName.trim(),
      category: appCat,
      minutes: Math.max(1, appMinutes),
      launches: Math.max(1, appLaunches),
      longestSessionMinutes: Math.max(1, Math.min(appMinutes, appLongest)),
    };
    const nextApps = [...apps, entry];
    await saveLog(nextApps);
    setAppName('');
    setSavedNotice(`Logged ${entry.appName}.`);
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleRemoveApp = async (idx: number) => {
    const nextApps = apps.filter((_, i) => i !== idx);
    await saveLog(nextApps);
  };

  const handleAndroidSync = async () => {
    const status = await getAndroidUsageAccessStatus();
    setAccessStatus(status);
    if (!status.available || !status.permissionGranted) {
      setSavedNotice(status.reason);
      return;
    }
    const synced = await syncAndroidUsageForDate(todayKey);
    if (synced) {
      await db.digitalWellbeingLogs.put(synced);
      setSavedNotice('Real Android usage synced successfully.');
    } else {
      setSavedNotice('No Android usage data returned. Check Usage Access and try again.');
    }
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const weekDates = getWeekDates(todayKey);
  const logByDate = new Map(logs.map((l) => [l.date, l]));
  const weeklyTotal = weekDates.reduce((acc, d) => acc + (logByDate.get(d)?.totalMinutes ?? 0), 0);
  const weeklyMax = Math.max(60, ...weekDates.map((d) => logByDate.get(d)?.totalMinutes ?? 0));

  const categoryTotals = new Map<AppUsageCategory, number>();
  for (const a of apps) {
    categoryTotals.set(a.category, (categoryTotals.get(a.category) ?? 0) + a.minutes);
  }
  const topApps = [...apps].sort((a, b) => b.minutes - a.minutes);
  const limitPct = Math.min(100, Math.round((totalMinutes / Math.max(1, dailyLimit)) * 100));

  return (
    <div className="space-y-6">
      {/* Android / PWA Bridge Notice */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)' }}>
        <div className="flex items-start gap-2.5 max-w-2xl">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="text-xs">
            <strong>Local-First Digital Wellbeing</strong> —{' '}
            {accessStatus?.reason ?? 'Checking platform usage permissions...'}
          </div>
        </div>
        {accessStatus?.available && (
          <Button size="sm" variant="primary" onClick={handleAndroidSync}>
            Sync Android Usage
          </Button>
        )}
      </Card>

      {savedNotice && (
        <div className="rounded-xl border px-3.5 py-2 text-xs font-semibold" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>
          {savedNotice}
        </div>
      )}

      <HourlyUsageChart log={todayLog} />

      {/* Top Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-butter)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">Today Screen Time</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{totalMinutes}m</div>
          <div className="text-[11px] opacity-80 mt-0.5 tabular-nums">{limitPct}% of {dailyLimit}m limit</div>
        </div>
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">Phone Unlocks</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{unlockCount}</div>
          <div className="text-[11px] opacity-80 mt-0.5 tabular-nums">
            {firstUnlock ? `First ${firstUnlock}` : 'Not recorded'}
          </div>
        </div>
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-terracotta)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">Weekly Total</div>
          <div className="text-3xl font-extrabold mt-1 tabular-nums">{(weeklyTotal / 60).toFixed(1)}h</div>
          <div className="text-[11px] opacity-80 mt-0.5 tabular-nums">{weeklyTotal}m this week</div>
        </div>
        <Card className="p-4">
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Last Activity</div>
          <div className="text-2xl font-extrabold mt-1 tabular-nums">{lastActivity || '—'}</div>
          <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {apps.length} apps logged today
          </div>
        </Card>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Log Daily Summary & App Usage */}
        <Card className="p-5 space-y-4">
          <h3 className="text-base font-bold flex items-center gap-2">
            <Smartphone className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            Record Today’s Phone Usage
          </h3>

          <form onSubmit={handleSaveSummary} className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <label className="space-y-1">
              <span style={{ color: 'var(--text-secondary)' }}>Unlocks</span>
              <input
                type="number"
                min={0}
                value={unlockCount}
                onChange={(e) => setUnlockCount(Number(e.target.value) || 0)}
                className="w-full min-h-[38px] px-2.5 rounded-xl border tabular-nums outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </label>
            <label className="space-y-1">
              <span style={{ color: 'var(--text-secondary)' }}>First Unlock</span>
              <input
                type="time"
                value={firstUnlock}
                onChange={(e) => setFirstUnlock(e.target.value)}
                className="w-full min-h-[38px] px-2 rounded-xl border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </label>
            <label className="space-y-1">
              <span style={{ color: 'var(--text-secondary)' }}>Last Activity</span>
              <input
                type="time"
                value={lastActivity}
                onChange={(e) => setLastActivity(e.target.value)}
                className="w-full min-h-[38px] px-2 rounded-xl border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </label>
            <label className="space-y-1">
              <span style={{ color: 'var(--text-secondary)' }}>Limit (m)</span>
              <input
                type="number"
                min={15}
                step={15}
                value={dailyLimit}
                onChange={(e) => setDailyLimit(Number(e.target.value) || 120)}
                className="w-full min-h-[38px] px-2.5 rounded-xl border tabular-nums outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </label>
            <div className="col-span-2 sm:col-span-4 flex justify-end">
              <Button type="submit" size="sm" variant="secondary">Save Daily Stats</Button>
            </div>
          </form>

          <form onSubmit={handleAddApp} className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Add App Usage</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="App name (e.g. YouTube, Instagram)"
                className="min-h-[38px] px-3 rounded-xl text-xs border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <select
                aria-label="App category"
                value={appCat}
                onChange={(e) => setAppCat(e.target.value as AppUsageCategory)}
                className="min-h-[38px] px-3 rounded-xl text-xs border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {APP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <label className="space-y-0.5">
                <span style={{ color: 'var(--text-secondary)' }}>Minutes</span>
                <input type="number" min={1} value={appMinutes} onChange={(e) => setAppMinutes(Number(e.target.value) || 1)} className="w-full min-h-[36px] px-2 rounded-lg border tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
              </label>
              <label className="space-y-0.5">
                <span style={{ color: 'var(--text-secondary)' }}>Launches</span>
                <input type="number" min={1} value={appLaunches} onChange={(e) => setAppLaunches(Number(e.target.value) || 1)} className="w-full min-h-[36px] px-2 rounded-lg border tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
              </label>
              <label className="space-y-0.5">
                <span style={{ color: 'var(--text-secondary)' }}>Longest (m)</span>
                <input type="number" min={1} value={appLongest} onChange={(e) => setAppLongest(Number(e.target.value) || 1)} className="w-full min-h-[36px] px-2 rounded-lg border tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
              </label>
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" variant="primary">
                <Plus className="w-3.5 h-3.5" /> Log App
              </Button>
            </div>
          </form>
        </Card>

        {/* Weekly Trend & Most-Used Apps */}
        <Card className="p-5 space-y-4">
          <h3 className="text-base font-bold">Weekly Screen Time Trend</h3>
          <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
            {weekDates.map((d, idx) => {
              const mins = logByDate.get(d)?.totalMinutes ?? 0;
              const h = Math.max(6, Math.round((mins / weeklyMax) * 100));
              const label = ['M', 'T', 'W', 'T', 'F', 'S', 'S'][idx];
              return (
                <div key={d} className="flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {mins > 0 ? `${mins}m` : ''}
                  </span>
                  <div
                    className="w-full max-w-[30px] rounded-t-lg"
                    style={{
                      height: `${h}%`,
                      backgroundColor: mins > dailyLimit ? 'var(--danger)' : 'var(--accent-primary)',
                      opacity: mins > 0 ? 1 : 0.2,
                    }}
                  />
                  <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{label}</span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Most-Used Apps Today
            </div>
            {topApps.length === 0 ? (
              <p className="text-xs py-2" style={{ color: 'var(--text-secondary)' }}>
                No app usage logged today.
              </p>
            ) : (
              topApps.map((app, i) => (
                <div key={`${app.appName}-${i}`} className="flex items-center justify-between text-xs rounded-xl px-3 py-2" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  <div>
                    <span className="font-semibold">{app.appName}</span>
                    <span className="ml-2 opacity-75">({app.category})</span>
                    <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                      {app.launches} launches · longest {app.longestSessionMinutes}m
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <strong className="tabular-nums">{app.minutes}m</strong>
                    <button onClick={() => handleRemoveApp(i)} aria-label={`Remove ${app.appName}`} className="p-1 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}

            {categoryTotals.size > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Array.from(categoryTotals.entries()).map(([cat, mins]) => (
                  <span key={cat} className="text-[10px] font-semibold px-2 py-0.5 rounded-md tabular-nums" style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)' }}>
                    {cat}: {mins}m
                  </span>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
