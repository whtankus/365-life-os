import { useEffect, useState } from 'react';
import { Calendar, Code2, Feather, Flame } from 'lucide-react';
import type {
  AcademyCourse,
  BodyBenchmark,
  CalendarEvent,
  CareerProject,
  CelebrationEvent,
  DigitalWellbeingLog,
  FitnessWorkout,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  UserProfile,
  WellnessLog,
} from '../types/lifeOs';
import { Button } from '../components/ui/Button';
import { WellnessView } from './WellnessView';
import { WorkspaceView } from './WorkspaceView';
import { CalendarView } from './CalendarView';
import { JournalView } from './JournalView';

export type GoalsTabId = 'habits' | 'projects' | 'calendar' | 'journal';

interface GoalsHubViewProps {
  todayKey: string;
  profile: UserProfile;
  goals: Goal[];
  habits: Habit[];
  habitLogs: HabitLog[];
  wellnessLog?: WellnessLog;
  workouts: FitnessWorkout[];
  benchmarks: BodyBenchmark[];
  wellbeingLogs: DigitalWellbeingLog[];
  projects: CareerProject[];
  calendarEvents: CalendarEvent[];
  courses: AcademyCourse[];
  journalEntries: JournalEntry[];
  initialTab?: GoalsTabId;
  onCelebrations: (events: CelebrationEvent[]) => void;
  onXpGain?: (amount: number, label: string) => void;
  onOpenFocusRoom: () => void;
}

export function GoalsHubView({
  todayKey,
  profile,
  goals,
  habits,
  habitLogs,
  wellnessLog,
  workouts,
  benchmarks,
  wellbeingLogs,
  projects,
  calendarEvents,
  courses,
  journalEntries,
  initialTab = 'habits',
  onCelebrations,
  onXpGain,
  onOpenFocusRoom,
}: GoalsHubViewProps) {
  const [tab, setTab] = useState<GoalsTabId>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Goals, Habits & Projects</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Manage your targets, fitness workouts, coding projects, schedule, and daily journal.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={tab === 'habits' ? 'primary' : 'secondary'} onClick={() => setTab('habits')}>
            <Flame className="w-4 h-4" /> Goals & Wellness
          </Button>
          <Button size="sm" variant={tab === 'projects' ? 'primary' : 'secondary'} onClick={() => setTab('projects')}>
            <Code2 className="w-4 h-4" /> Projects ({projects.length})
          </Button>
          <Button size="sm" variant={tab === 'calendar' ? 'primary' : 'secondary'} onClick={() => setTab('calendar')}>
            <Calendar className="w-4 h-4" /> Calendar
          </Button>
          <Button size="sm" variant={tab === 'journal' ? 'primary' : 'secondary'} onClick={() => setTab('journal')}>
            <Feather className="w-4 h-4" /> Journal ({journalEntries.length})
          </Button>
        </div>
      </div>

      {tab === 'habits' && (
        <WellnessView
          todayKey={todayKey}
          goals={goals}
          habits={habits}
          habitLogs={habitLogs}
          wellnessLog={wellnessLog}
          workouts={workouts}
          benchmarks={benchmarks}
          wellbeingLogs={wellbeingLogs}
          soundEnabled={profile.soundEnabled}
          onCelebrations={onCelebrations}
          onXpGain={onXpGain}
        />
      )}
      {tab === 'projects' && (
        <WorkspaceView profile={profile} projects={projects} onOpenFocusRoom={onOpenFocusRoom} />
      )}
      {tab === 'calendar' && (
        <CalendarView
          todayKey={todayKey}
          events={calendarEvents}
          goals={goals}
          projects={projects}
          courses={courses}
          habits={habits}
        />
      )}
      {tab === 'journal' && <JournalView todayKey={todayKey} entries={journalEntries} />}
    </div>
  );
}
