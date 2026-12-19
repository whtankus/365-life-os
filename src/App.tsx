import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Award,
  Bell,
  BookOpen,
  Flame,
  Home,
  LineChart,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Timer,
  User,
} from 'lucide-react';
import type { CelebrationEvent, WorkspaceId } from './types/lifeOs';
import { db, seedInitialDataIfEmpty } from './db/database';
import { computeMomentumSnapshot, getLevelInfo } from './engine/momentum';
import { diffDays, toDateKey } from './utils/date';
import { playSoundEffect } from './utils/sound';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { XpToastStack, type XpGainToast } from './components/ui/XpToast';
import { CommandPalette } from './components/os/CommandPalette';
import { PersonalizeDrawer } from './components/os/PersonalizeDrawer';
import { WelcomeSetupModal } from './components/os/WelcomeSetupModal';
import { FocusRoomDrawer } from './components/os/FocusRoomDrawer';
import { FxController, LivingClock, DynamicIsland } from './components/os/Fx';
import { PlanCard } from './components/os/PlanCard';
import { QuickCapture, NextUpCard } from './components/os/QuickCapture';
import { HomeView } from './views/HomeView';
import type { LearnTabId } from './views/LearnView';
import type { GoalsTabId } from './views/GoalsHubView';
import type { AchievementsTabId } from './views/AchievementsHubView';
import type { ProfileTabId } from './views/ProfileHubView';
import { rolloverOverdue } from './views/ReviewView';

const LearnView = lazy(() => import('./views/LearnView').then((m) => ({ default: m.LearnView })));
const AnalyticsView = lazy(() => import('./views/AnalyticsView').then((m) => ({ default: m.AnalyticsView })));
const GoalsHubView = lazy(() => import('./views/GoalsHubView').then((m) => ({ default: m.GoalsHubView })));
const AchievementsHubView = lazy(() => import('./views/AchievementsHubView').then((m) => ({ default: m.AchievementsHubView })));
const ProfileHubView = lazy(() => import('./views/ProfileHubView').then((m) => ({ default: m.ProfileHubView })));

interface NavGroup {
  label: string;
  items: { id: WorkspaceId; label: string; icon: typeof Home }[];
}

const WORKSPACE_GROUPS: NavGroup[] = [
  {
    label: 'Hub',
    items: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'learn', label: 'Learn', icon: BookOpen },
      { id: 'analytics', label: 'Analytics', icon: LineChart },
      { id: 'goals', label: 'Goals', icon: Flame },
      { id: 'achievements', label: 'Achievements', icon: Award },
    ],
  },
];

export function App() {
  const [activeWs, setActiveWs] = useState<WorkspaceId>('home');
  const [learnTab, setLearnTab] = useState<LearnTabId>('academy');
  const [goalsTab, setGoalsTab] = useState<GoalsTabId>('habits');
  const [achTab, setAchTab] = useState<AchievementsTabId>('badges');
  const [profileTab, setProfileTab] = useState<ProfileTabId>('integrations');
  const [seeded, setSeeded] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [celebrationQueue, setCelebrationQueue] = useState<CelebrationEvent[]>([]);
  const [xpToasts, setXpToasts] = useState<XpGainToast[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [focusOpen, setFocusOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const todayKey = toDateKey();

  useEffect(() => {
    seedInitialDataIfEmpty()
      .then(() => setSeeded(true))
      .catch((err) => {
        setDbError(err instanceof Error ? err.message : 'Failed to initialize local database.');
      });
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [notifOpen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeWs]);

  const navigateTo = (ws: WorkspaceId, subTab?: string) => {
    setActiveWs(ws);
    if (ws === 'learn' && subTab) setLearnTab(subTab as LearnTabId);
    if (ws === 'goals' && subTab) setGoalsTab(subTab as GoalsTabId);
    if (ws === 'achievements' && subTab) setAchTab(subTab as AchievementsTabId);
    if (ws === 'profile' && subTab) setProfileTab(subTab as ProfileTabId);
  };

  // Global Ctrl+K / Cmd+K shortcut for Command Palette + Alt+1..6 / Alt+F
  useEffect(() => {
    const wsByKey: Record<string, WorkspaceId> = {
      '1': 'home',
      '2': 'learn',
      '3': 'analytics',
      '4': 'goals',
      '5': 'achievements',
      '6': 'profile',
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.altKey && wsByKey[e.key]) {
        e.preventDefault();
        setActiveWs(wsByKey[e.key]);
      } else if (e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFocusOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const profile = useLiveQuery(() => db.profile.get('default'), []);
  const habits = useLiveQuery(() => db.habits.toArray(), []) ?? [];
  const habitLogs = useLiveQuery(() => db.habitLogs.toArray(), []) ?? [];
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const goals = useLiveQuery(() => db.goals.toArray(), []) ?? [];
  const daySummaries = useLiveQuery(() => db.daySummaries.toArray(), []) ?? [];
  const achievements = useLiveQuery(() => db.achievements.toArray(), []) ?? [];
  const inventory = useLiveQuery(() => db.inventory.toArray(), []) ?? [];
  const xpTransactions = useLiveQuery(() => db.xpTransactions.toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const knowledgeItems = useLiveQuery(() => db.knowledgeItems.toArray(), []) ?? [];
  const focusSessions = useLiveQuery(() => db.focusSessions.toArray(), []) ?? [];
  const journalEntries = useLiveQuery(() => db.journalEntries.toArray(), []) ?? [];
  const wellnessLog = useLiveQuery(() => db.wellnessLogs.get(todayKey), [todayKey]);
  const notifications = useLiveQuery(() => db.notifications.toArray(), []) ?? [];
  const digitalWellbeingLogs = useLiveQuery(() => db.digitalWellbeingLogs.toArray(), []) ?? [];
  const calendarEvents = useLiveQuery(() => db.calendarEvents.toArray(), []) ?? [];
  const courses = useLiveQuery(() => db.courses.toArray(), []) ?? [];
  const fitnessWorkouts = useLiveQuery(() => db.fitnessWorkouts.toArray(), []) ?? [];
  const bodyBenchmarks = useLiveQuery(() => db.bodyBenchmarks.toArray(), []) ?? [];
  const typingSessions = useLiveQuery(() => db.typingSessions.toArray(), []) ?? [];
  const integrations = useLiveQuery(() => db.integrations.toArray(), []) ?? [];
  const storedFiles = useLiveQuery(() => db.files.toArray(), []) ?? [];
  const fileFolders = useLiveQuery(() => db.fileFolders.toArray(), []) ?? [];
  const syncHistory = useLiveQuery(() => db.syncHistory.toArray(), []) ?? [];

  useEffect(() => {
    if (!profile) return;
    document.documentElement.setAttribute('data-theme', profile.theme);
    document.documentElement.classList.toggle('reduced-motion', profile.reducedMotion);
    if (profile.customAccentColor) {
      document.documentElement.style.setProperty('--accent-primary', profile.customAccentColor);
    } else {
      document.documentElement.style.removeProperty('--accent-primary');
    }
  }, [profile]);

  const triggerXpToast = (amount: number, label: string) => {
    if (amount <= 0) return;
    const id = `xp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setXpToasts((prev) => [...prev.slice(-2), { id, amount, label }]);
    setTimeout(() => {
      setXpToasts((prev) => prev.filter((t) => t.id !== id));
    }, 1850);
  };

  const handleCelebrations = (events: CelebrationEvent[]) => {
    if (!events.length) return;
    const first = events[0];
    if (profile?.soundEnabled) {
      if (first.kind === 'level-up') playSoundEffect('levelUp', true);
      else if (first.kind === 'achievement') playSoundEffect('achievement', true);
      else playSoundEffect('streak', true);
    }
    for (const ev of events) {
      db.notifications.put({
        id: ev.id,
        title: ev.title,
        body: ev.subtitle,
        createdAt: new Date().toISOString(),
        read: false,
      });
    }
    setCelebrationQueue((prev) => [...prev, ...events]);
  };

  if (dbError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div
          className="max-w-md rounded-2xl border p-6 space-y-2"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--danger)' }}
        >
          <h1 className="text-lg font-bold">Database Unavailable</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{dbError}</p>
        </div>
      </div>
    );
  }

  if (!seeded || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm" style={{ color: 'var(--text-secondary)' }}>
        Loading your day…
      </div>
    );
  }

  const todayLogs = habitLogs.filter((l) => l.date === todayKey);
  const todayTasks = tasks.filter((t) => t.date === todayKey);
  const snapshot = computeMomentumSnapshot(
    daySummaries,
    todayKey,
    profile.weeklyCommitmentDays,
    profile.shieldsUsedDates
  );
  const levelInfo = getLevelInfo(profile.totalXp);
  const journeyDay = Math.max(1, Math.min(365, diffDays(profile.journeyStartDate, todayKey) + 1));
  const collapsed = Boolean(profile.sidebarCollapsed);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const wallpaperClass =
    profile.wallpaper && profile.wallpaper !== 'none' ? `wallpaper-${profile.wallpaper}` : '';
  const densityClass = profile.density === 'compact' ? 'density-compact' : '';

  return (
    <div className={`min-h-screen flex overflow-x-clip ${wallpaperClass} ${densityClass}`}>
      <CelebrationOverlay
        event={celebrationQueue[0] ?? null}
        onDismiss={() => setCelebrationQueue((q) => q.slice(1))}
        reducedMotion={profile.reducedMotion}
        animationIntensity={profile.animationIntensity ?? 'full'}
      />

      <FxController profile={profile} />
      <QuickCapture open={captureOpen} onOpenChange={setCaptureOpen} />
      <PersonalizeDrawer profile={profile} open={personalizeOpen} onClose={() => setPersonalizeOpen(false)} />
      <WelcomeSetupModal profile={profile} open={!profile.onboarded} onClose={() => {}} />
      <XpToastStack toasts={xpToasts} reducedMotion={profile.reducedMotion} />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={(ws) => setActiveWs(ws)}
        onOpenFocusRoom={() => setFocusOpen(true)}
        tasks={tasks}
        habits={habits}
        goals={goals}
        projects={projects}
        knowledgeItems={knowledgeItems}
        journalEntries={journalEntries}
      />

      <FocusRoomDrawer
        open={focusOpen}
        onClose={() => setFocusOpen(false)}
        todayKey={todayKey}
        sessions={focusSessions}
        soundEnabled={profile.soundEnabled}
      />

      {/* Collapsible Desktop OS Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 border-r sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        aria-label="Workspaces Sidebar"
      >
        <div className="h-16 px-3.5 flex items-center justify-between border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 tabular-nums"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              365
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-bold text-sm tracking-tight truncate">365 LIFE OS</div>
                <div className="text-[11px] truncate tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  Day {journeyDay} · Lv.{levelInfo.level}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={() => db.profile.update('default', { sidebarCollapsed: !collapsed })}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
          {WORKSPACE_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => !(profile.hiddenWorkspaces ?? []).includes(i.id)) })).filter((g) => g.items.length).map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <div className="px-2.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                  {group.label}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeWs === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveWs(item.id)}
                    aria-current={active ? 'page' : undefined}
                    title={item.label}
                    className={`w-full min-h-[40px] px-2.5 py-2 rounded-xl text-sm font-medium flex items-center gap-3 cursor-pointer transition-colors ${
                      collapsed ? 'justify-center' : ''
                    }`}
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="p-2.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            onClick={() => navigateTo('profile')}
            aria-current={activeWs === 'profile' ? 'page' : undefined}
            title="Profile, Integrations & Settings"
            className={`w-full min-h-[42px] px-2.5 py-2 rounded-xl text-sm font-medium flex items-center gap-3 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
            style={{
              backgroundColor: activeWs === 'profile' ? 'var(--accent-primary)' : 'var(--bg-elevated)',
              color: activeWs === 'profile' ? 'var(--accent-contrast)' : 'var(--text-primary)',
            }}
          >
            <User className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">Profile</span>}
          </button>
        </div>
      </aside>

      {/* Right OS Shell */}
      <div className="flex-1 min-w-0 flex flex-col pb-28 md:pb-8">
        {/* Top OS Bar */}
        <header
          className="sticky top-0 z-20 h-14 border-b backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="md:hidden w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              365
            </div>
            <button
              onClick={() => {
                setNotifOpen(false);
                setPaletteOpen(true);
              }}
              aria-label="Search or jump (Ctrl+K)"
              className="min-h-[36px] px-3 py-1.5 rounded-xl border text-xs flex items-center gap-2 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] rounded border" style={{ borderColor: 'var(--border-subtle)' }}>
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => {
                setNotifOpen(false);
                setCaptureOpen(true);
              }}
              className="inline-flex min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              title="Quick capture task (C)"
              aria-label="Quick Add"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Quick Add</span>
            </button>

            <button
              onClick={() => {
                setNotifOpen(false);
                setFocusOpen(true);
              }}
              aria-label="Focus Room"
              className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
            >
              <Timer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Focus</span>
            </button>

            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="min-w-[36px] min-h-[36px] p-2 rounded-xl border flex items-center justify-center cursor-pointer relative"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--danger)' }}
                  />
                )}
              </button>

              {notifOpen && (
                <div
                  className="fixed left-3 right-3 top-[3.75rem] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-72 rounded-2xl border p-3 space-y-2 z-30"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Notifications</span>
                    {unreadNotifs > 0 && (
                      <button
                        onClick={() =>
                          db.notifications.toCollection().modify({ read: true })
                        }
                        className="underline cursor-pointer"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs py-3 text-center" style={{ color: 'var(--text-secondary)' }}>
                      All caught up.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                      {[...notifications]
                        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                        .slice(0, 6)
                        .map((n) => (
                          <div key={n.id} className="rounded-xl p-2 text-xs" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                            <div className="font-semibold">{n.title}</div>
                            <div style={{ color: 'var(--text-secondary)' }}>{n.body}</div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => navigateTo('achievements')}
              className="min-h-[36px] text-xs font-semibold px-2.5 py-1.5 rounded-xl border tabular-nums cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              title="View XP & Achievements"
            >
              {profile.totalXp} XP
            </button>
          </div>
        </header>

        {/* Active Workspace Content */}
        <main key={activeWs} className="max-w-[1600px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-5 ws-enter">
          {activeWs === 'home' && (
            <>
              <div className="day-strip">
                <LivingClock />
                <span className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                  <b>Day {journeyDay}/365</b>
                  <b>Lv.{levelInfo.level}</b>
                </span>
              </div>
              <DynamicIsland tasks={todayTasks} onFocus={() => setFocusOpen(true)} onCelebrations={handleCelebrations} />
            </>
          )}
          {activeWs === 'home' && (
            <HomeView
              todayKey={todayKey}
              profile={profile}
              habits={habits}
              todayLogs={todayLogs}
              todayTasks={todayTasks}
              daySummaries={daySummaries}
              snapshot={snapshot}
              levelInfo={levelInfo}
              achievements={achievements}
              courses={courses}
              projects={projects}
              workouts={fitnessWorkouts}
              wellbeingLogs={digitalWellbeingLogs}
              typingSessions={typingSessions}
              integrations={integrations}
              onCelebrations={handleCelebrations}
              onXpGain={triggerXpToast}
              onNavigate={navigateTo}
              onOpenFocusRoom={() => setFocusOpen(true)}
              topSlot={
                <>
                  <NextUpCard
                    tasks={todayTasks}
                    overdue={tasks.filter((t) => !t.completed && t.date < todayKey).length}
                    onRollover={() => rolloverOverdue(todayKey)}
                    onCelebrations={handleCelebrations}
                    onOpenFocusRoom={() => setFocusOpen(true)}
                    onNavigate={() => navigateTo('goals', 'projects')}
                  />
                  <PlanCard todayKey={todayKey} tasks={todayTasks} journeyDay={journeyDay} onReview={() => navigateTo('analytics')} />
                </>
              }
            />
          )}
          <Suspense
            fallback={
              <div className="py-12 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                Loading workspace...
              </div>
            }
          >
            {activeWs === 'learn' && (
              <LearnView
                todayKey={todayKey}
                courses={courses}
                items={knowledgeItems}
                typingSessions={typingSessions}
                files={storedFiles}
                folders={fileFolders}
                goals={goals}
                projects={projects}
                dailyStudyTargetMinutes={profile.dailyStudyTargetMinutes ?? 60}
                initialTab={learnTab}
                onXpGain={triggerXpToast}
                onCelebrations={handleCelebrations}
              />
            )}
            {activeWs === 'analytics' && (
              <AnalyticsView
                todayKey={todayKey}
                profile={profile}
                habits={habits}
                habitLogs={habitLogs}
                tasks={tasks}
                goals={goals}
                daySummaries={daySummaries}
                snapshot={snapshot}
                courses={courses}
                workouts={fitnessWorkouts}
                wellbeingLogs={digitalWellbeingLogs}
                focusSessions={focusSessions}
                typingSessions={typingSessions}
                achievements={achievements}
                integrations={integrations}
              />
            )}
            {activeWs === 'goals' && (
              <GoalsHubView
                todayKey={todayKey}
                profile={profile}
                goals={goals}
                habits={habits}
                habitLogs={habitLogs}
                wellnessLog={wellnessLog}
                workouts={fitnessWorkouts}
                benchmarks={bodyBenchmarks}
                wellbeingLogs={digitalWellbeingLogs}
                projects={projects}
                calendarEvents={calendarEvents}
                courses={courses}
                journalEntries={journalEntries}
                initialTab={goalsTab}
                onCelebrations={handleCelebrations}
                onXpGain={triggerXpToast}
                onOpenFocusRoom={() => setFocusOpen(true)}
              />
            )}
            {activeWs === 'achievements' && (
              <AchievementsHubView
                todayKey={todayKey}
                profile={profile}
                levelInfo={levelInfo}
                snapshot={snapshot}
                habits={habits}
                habitLogs={habitLogs}
                tasks={tasks}
                goals={goals}
                daySummaries={daySummaries}
                achievements={achievements}
                inventory={inventory}
                xpTransactions={xpTransactions}
                typingSessions={typingSessions}
                initialTab={achTab}
              />
            )}
            {activeWs === 'profile' && (
              <ProfileHubView
                profile={profile}
                levelInfo={levelInfo}
                snapshot={snapshot}
                inventory={inventory}
                integrations={integrations}
                syncHistory={syncHistory}
                initialTab={profileTab}
              />
            )}
          </Suspense>
        </main>
      </div>

      {/* Floating Glass 6-Tab Mobile Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t grid grid-cols-6 h-16"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        aria-label="Mobile Navigation"
      >
        {(
          [
            { id: 'home', label: 'Home', icon: Home },
            { id: 'learn', label: 'Learn', icon: BookOpen },
            { id: 'analytics', label: 'Stats', icon: LineChart },
            { id: 'goals', label: 'Goals', icon: Flame },
            { id: 'achievements', label: 'Awards', icon: Award },
            { id: 'profile', label: 'Profile', icon: User },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeWs === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer min-w-0"
              style={{ color: active ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
