import type {
  AcademyCourse,
  CalendarEvent,
  CareerProject,
  DailyTask,
  DataProvenance,
  DigitalWellbeingLog,
  ExternalIntegration,
  FitnessWorkout,
  Habit,
  HabitLog,
  StoredFileRecord,
  TypingSession,
  UserProfile,
} from '../types/lifeOs';

export interface UnifiedProgressMetric {
  id: string;
  label: string;
  value: string;
  detail: string;
  provenance: DataProvenance;
  lastSyncedAt?: string;
}

export function computeUnifiedProgress(params: {
  todayKey: string;
  profile: UserProfile;
  habits: Habit[];
  todayLogs: HabitLog[];
  todayTasks: DailyTask[];
  courses: AcademyCourse[];
  projects: CareerProject[];
  workouts: FitnessWorkout[];
  wellbeingLogs: DigitalWellbeingLog[];
  typingSessions: TypingSession[];
  calendarEvents: CalendarEvent[];
  files: StoredFileRecord[];
  integrations: ExternalIntegration[];
}): UnifiedProgressMetric[] {
  const {
    todayKey,
    profile,
    habits,
    todayLogs,
    todayTasks,
    courses,
    projects,
    workouts,
    wellbeingLogs,
    typingSessions,
    calendarEvents,
    files,
    integrations,
  } = params;

  const byId = new Map(integrations.map((i) => [i.id, i]));
  const github = byId.get('github');
  const chess = byId.get('chess');
  const lichess = byId.get('lichess');
  const edclub = byId.get('edclub');
  const monkeytype = byId.get('monkeytype');
  const healthFit = byId.get('health-fit');

  const activeHabits = habits.filter((h) => h.status === 'active');
  const doneHabits = activeHabits.filter((h) => {
    const l = todayLogs.find((x) => x.habitId === h.id);
    return l && l.level !== 'none';
  }).length;
  const doneTasks = todayTasks.filter((t) => t.completed).length;
  const totalToday = activeHabits.length + todayTasks.length;
  const prodPct = totalToday > 0 ? Math.round(((doneHabits + doneTasks) / totalToday) * 100) : 0;

  const todayScreen = wellbeingLogs.find((w) => w.date === todayKey);
  const distMins = todayScreen
    ? todayScreen.apps
        .filter((a) => a.category === 'Social' || a.category === 'Games' || a.category === 'Entertainment')
        .reduce((s, a) => s + a.minutes, 0)
    : 0;
  const prodScreenMins = todayScreen ? Math.max(0, todayScreen.totalMinutes - distMins) : 0;

  const academyLessons = courses.reduce(
    (a, c) => a + c.modules.flatMap((m) => m.lessons).filter((l) => l.completed).length,
    0
  );
  const academyMins = courses.reduce((a, c) => a + c.studyMinutes, 0);
  const localCodingMins = projects.reduce((a, p) => a + p.codingMinutes, 0);

  const localBestWpm = typingSessions.reduce((m, s) => Math.max(m, s.wpm), 0);
  const externalWpm = Number(edclub?.metrics?.wpm ?? monkeytype?.metrics?.wpm ?? 0);
  const bestWpm = Math.max(localBestWpm, externalWpm);

  const chessRating = Number(
    chess?.metrics?.rapidRating ?? lichess?.metrics?.rapidRating ?? profile.chessRatingCurrent
  );

  return [
    {
      id: 'productivity',
      label: 'Productivity Score',
      value: `${prodPct}%`,
      detail: `${doneHabits + doneTasks}/${totalToday} today`,
      provenance: 'local',
    },
    {
      id: 'coding',
      label: 'Coding Progress',
      value: github ? `${github.metrics.recentCommits ?? 0} commits` : `${Math.round((localCodingMins / 60) * 10) / 10}h`,
      detail: github
        ? `${github.metrics.publicRepos ?? 0} repos · @${github.username}`
        : `${projects.length} local projects`,
      provenance: github ? github.sourceType : 'local',
      lastSyncedAt: github?.lastSyncedAt,
    },
    {
      id: 'chess',
      label: 'Chess Rating',
      value: `${chessRating}`,
      detail: chess
        ? `Chess.com · ${chess.metrics.winRatePct ?? 0}% win`
        : lichess
        ? `Lichess · ${lichess.metrics.gamesPlayed ?? 0} games`
        : 'Manual / Local',
      provenance: chess ? chess.sourceType : lichess ? lichess.sourceType : 'manual',
      lastSyncedAt: chess?.lastSyncedAt ?? lichess?.lastSyncedAt,
    },
    {
      id: 'typing',
      label: 'Typing Speed',
      value: bestWpm > 0 ? `${bestWpm} WPM` : 'Not tested',
      detail: edclub
        ? `EdClub: ${edclub.metrics.lessonsCompleted ?? 0} lessons`
        : `${typingSessions.length} local tests`,
      provenance: localBestWpm >= externalWpm && localBestWpm > 0 ? 'local' : edclub ? edclub.sourceType : monkeytype ? monkeytype.sourceType : 'unavailable',
      lastSyncedAt: edclub?.lastSyncedAt ?? monkeytype?.lastSyncedAt,
    },
    {
      id: 'learning',
      label: 'Learning & Academy',
      value: `${Math.round((academyMins / 60) * 10) / 10}h`,
      detail: `${academyLessons} lessons · ${courses.length} courses`,
      provenance: 'local',
    },
    {
      id: 'fitness',
      label: 'Fitness & Activity',
      value: `${workouts.length} workouts`,
      detail: healthFit
        ? `${healthFit.metrics.dailySteps ?? 0} steps synced`
        : `${workouts.reduce((a, w) => a + w.totalMinutes, 0)}m logged`,
      provenance: healthFit ? healthFit.sourceType : 'local',
      lastSyncedAt: healthFit?.lastSyncedAt,
    },
    {
      id: 'screentime',
      label: 'Screen Time',
      value: todayScreen ? `${todayScreen.totalMinutes}m` : 'Not logged',
      detail: todayScreen ? `${prodScreenMins}m productive` : 'Unavailable without log',
      provenance: todayScreen ? (todayScreen.source === 'android-usage-stats' ? 'auto-api' : 'manual') : 'unavailable',
    },
    {
      id: 'files-calendar',
      label: 'Files & Schedule',
      value: `${files.length} files`,
      detail: `${calendarEvents.filter((e) => e.date >= todayKey).length} upcoming events`,
      provenance: 'local',
    },
  ];
}
