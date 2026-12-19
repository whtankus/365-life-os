import Dexie, { type Table } from 'dexie';
import type {
  AcademyCourse,
  AchievementUnlockRecord,
  BodyBenchmark,
  CalendarEvent,
  CareerProject,
  CelebrationEvent,
  CompletionLevel,
  DailyTask,
  DaySummary,
  DigitalWellbeingLog,
  ExternalIntegration,
  FileFolder,
  FitnessWorkout,
  FocusSessionRecord,
  Goal,
  Habit,
  HabitLog,
  InventoryItem,
  JournalEntry,
  KnowledgeItem,
  OsNotification,
  ShopItem,
  StoredFileRecord,
  SyncHistoryRecord,
  ThemeId,
  TypingSession,
  UserProfile,
  WellnessLog,
  XpSourceType,
  XpTransaction,
} from '../types/lifeOs';
import { buildStarterCourses } from '../data/starterCourses';
import {
  calculateHabitXpDelta,
  calculateTaskXpDelta,
  computeMomentumSnapshot,
  getEvolutionStage,
  getLevelInfo,
} from '../engine/momentum';
import { findNewlyUnlockedAchievements } from '../engine/achievements';
import { clampDailyActivityXp, XP_CONFIG } from '../engine/rewards';
import { SHOP_ITEM_MAP } from '../data/shopItems';
import { addDays, getStartOfWeek, toDateKey } from '../utils/date';

export class LifeOSDatabase extends Dexie {
  profile!: Table<UserProfile, string>;
  habits!: Table<Habit, string>;
  habitLogs!: Table<HabitLog, string>;
  tasks!: Table<DailyTask, string>;
  goals!: Table<Goal, string>;
  daySummaries!: Table<DaySummary, string>;
  xpTransactions!: Table<XpTransaction, string>;
  achievements!: Table<AchievementUnlockRecord, string>;
  inventory!: Table<InventoryItem, string>;
  projects!: Table<CareerProject, string>;
  knowledgeItems!: Table<KnowledgeItem, string>;
  focusSessions!: Table<FocusSessionRecord, string>;
  journalEntries!: Table<JournalEntry, string>;
  wellnessLogs!: Table<WellnessLog, string>;
  notifications!: Table<OsNotification, string>;
  digitalWellbeingLogs!: Table<DigitalWellbeingLog, string>;
  calendarEvents!: Table<CalendarEvent, string>;
  courses!: Table<AcademyCourse, string>;
  fitnessWorkouts!: Table<FitnessWorkout, string>;
  bodyBenchmarks!: Table<BodyBenchmark, string>;
  typingSessions!: Table<TypingSession, string>;
  integrations!: Table<ExternalIntegration, string>;
  fileFolders!: Table<FileFolder, string>;
  files!: Table<StoredFileRecord, string>;
  syncHistory!: Table<SyncHistoryRecord, string>;

  constructor() {
    super('life_os_365_db');
    this.version(1).stores({
      profile: 'id',
      habits: 'id, pillar, status, goalId',
      habitLogs: 'id, habitId, date',
      tasks: 'id, date, pillar, completed, goalId',
      goals: 'id, pillar, priority',
      daySummaries: 'date, status',
    });

    this.version(2)
      .stores({
        profile: 'id',
        habits: 'id, pillar, status, goalId',
        habitLogs: 'id, habitId, date',
        tasks: 'id, date, pillar, completed, goalId',
        goals: 'id, pillar, priority',
        daySummaries: 'date, status',
        xpTransactions: 'id, sourceKey, sourceType, date',
        achievements: 'id, unlockedAt',
        inventory: 'itemId, purchasedAt',
      })
      .upgrade(async (tx) => {
        await tx
          .table('profile')
          .toCollection()
          .modify((p: Partial<UserProfile>) => {
            if (typeof p.petals !== 'number') p.petals = 0;
            if (typeof p.tokens !== 'number') p.tokens = 0;
            if (!p.equippedFrame) p.equippedFrame = 'default';
            if (!p.equippedAvatar) p.equippedAvatar = 'default';
            if (!p.equippedBackground) p.equippedBackground = 'none';
            if (!p.equippedCelebration) p.equippedCelebration = 'confetti';
            if (!p.equippedIconPack) p.equippedIconPack = 'default';
            if (!Array.isArray(p.equippedWorldDecorations)) p.equippedWorldDecorations = [];
            if (typeof p.soundEnabled !== 'boolean') p.soundEnabled = true;
            if (!p.animationIntensity) p.animationIntensity = 'full';
          });
      });

    this.version(3)
      .stores({
        profile: 'id',
        habits: 'id, pillar, status, goalId',
        habitLogs: 'id, habitId, date',
        tasks: 'id, date, pillar, completed, goalId',
        goals: 'id, pillar, priority',
        daySummaries: 'date, status',
        xpTransactions: 'id, sourceKey, sourceType, date',
        achievements: 'id, unlockedAt',
        inventory: 'itemId, purchasedAt',
        projects: 'id, status, deadline',
        knowledgeItems: 'id, kind, category, nextReviewDate',
        focusSessions: 'id, date, createdAt',
        journalEntries: 'id, date, type',
        wellnessLogs: 'date',
        notifications: 'id, read, createdAt',
      })
      .upgrade(async (tx) => {
        await tx
          .table('profile')
          .toCollection()
          .modify((p: Partial<UserProfile>) => {
            if (typeof p.sidebarCollapsed !== 'boolean') p.sidebarCollapsed = false;
            if (!p.density) p.density = 'comfortable';
            if (!p.wallpaper) p.wallpaper = 'none';
            if (!Array.isArray(p.widgetOrder)) {
              p.widgetOrder = ['progress', 'pillars', 'schedule', 'focus', 'world', 'achievements'];
            }
            if (!Array.isArray(p.hiddenWidgets)) p.hiddenWidgets = [];
            if (typeof p.javaProgressPct !== 'number') p.javaProgressPct = 0;
            if (typeof p.springBootProgressPct !== 'number') p.springBootProgressPct = 0;
          });
      });

    this.version(5).stores({
      profile: 'id',
      habits: 'id, pillar, status, goalId',
      habitLogs: 'id, habitId, date',
      tasks: 'id, date, pillar, completed, goalId',
      goals: 'id, pillar, priority',
      daySummaries: 'date, status',
      xpTransactions: 'id, sourceKey, sourceType, date',
      achievements: 'id, unlockedAt',
      inventory: 'itemId, purchasedAt',
      projects: 'id, status, deadline',
      knowledgeItems: 'id, kind, category, nextReviewDate',
      focusSessions: 'id, date, createdAt',
      journalEntries: 'id, date, type',
      wellnessLogs: 'date',
      notifications: 'id, read, createdAt',
      digitalWellbeingLogs: 'date',
      calendarEvents: 'id, date, kind, completed',
      courses: 'id, subject',
      fitnessWorkouts: 'id, date, category',
      bodyBenchmarks: 'id, date',
      typingSessions: 'id, date, mode',
      integrations: 'id, category, connected',
    });

    this.version(6).stores({
      profile: 'id',
      habits: 'id, pillar, status, goalId',
      habitLogs: 'id, habitId, date',
      tasks: 'id, date, pillar, completed, goalId',
      goals: 'id, pillar, priority',
      daySummaries: 'date, status',
      xpTransactions: 'id, sourceKey, sourceType, date',
      achievements: 'id, unlockedAt',
      inventory: 'itemId, purchasedAt',
      projects: 'id, status, deadline',
      knowledgeItems: 'id, kind, category, nextReviewDate',
      focusSessions: 'id, date, createdAt',
      journalEntries: 'id, date, type',
      wellnessLogs: 'date',
      notifications: 'id, read, createdAt',
      digitalWellbeingLogs: 'date',
      calendarEvents: 'id, date, kind, completed',
      courses: 'id, subject',
      fitnessWorkouts: 'id, date, category',
      bodyBenchmarks: 'id, date',
      typingSessions: 'id, date, mode',
      integrations: 'id, category, connected',
      fileFolders: 'id, parentId, createdAt',
      files: 'id, folderId, category, favorite, lastOpenedAt, createdAt',
      syncHistory: 'id, integrationId, syncedAt',
    });
  }
}

export const db = new LifeOSDatabase();

function generateLifeId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `LIFE-${code}`;
}

export function createDefaultProfile(journeyStartDate: string, username = 'Explorer'): UserProfile {
  return {
    id: 'default',
    lifeId: generateLifeId(),
    username,
    journeyStartDate,
    theme: 'aurora-garden',
    reducedMotion: false,
    weeklyCommitmentDays: 5,
    shieldsEarned: 0,
    shieldsUsedDates: [],
    totalXp: 0,
    chessRatingStart: 900,
    chessRatingCurrent: 900,
    chessRatingTarget: 2000,
    petals: 0,
    tokens: 0,
    equippedFrame: 'default',
    equippedAvatar: 'default',
    equippedBackground: 'none',
    equippedCelebration: 'confetti',
    equippedIconPack: 'default',
    equippedWorldDecorations: [],
    soundEnabled: true,
    animationIntensity: 'full',
    dailyChallengeClaimedDates: [],
    weeklyChallengeClaimedWeeks: [],
    sidebarCollapsed: false,
    density: 'comfortable',
    wallpaper: 'none',
    customAccentColor: '',
    widgetOrder: ['progress', 'pillars', 'schedule', 'focus', 'world', 'achievements'],
    hiddenWidgets: [],
    javaProgressPct: 0,
    springBootProgressPct: 0,
  };
}

function buildStarterGoals(journeyStart: string): Goal[] {
  return [
    {
      id: 'goal-backend',
      title: 'Become a Backend Developer',
      description: 'Build production-grade Java & Spring Boot services and a portfolio.',
      pillar: 'career',
      priority: 'high',
      startDate: journeyStart,
      targetDate: addDays(journeyStart, 364),
      measurableTarget: '5 deployed backend projects & 300+ coding hours',
      milestones: [
        { id: 'm1', title: 'Java fundamentals & OOP', completed: false },
        { id: 'm2', title: 'Data Structures & Algorithms', completed: false },
        { id: 'm3', title: 'Spring Boot & REST APIs', completed: false },
        { id: 'm4', title: 'PostgreSQL & Docker deployment', completed: false },
        { id: 'm5', title: 'Portfolio & applications', completed: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'goal-chess',
      title: 'Rapid Rating 900 → 2000',
      description: 'Daily tactics, calculation, and blunder review.',
      pillar: 'chess',
      priority: 'medium',
      startDate: journeyStart,
      targetDate: '2027-12-31',
      measurableTarget: '2000 Rapid Rating on Chess.com',
      milestones: [
        { id: 'cm1', title: 'Reach 1200 Rapid', completed: false },
        { id: 'cm2', title: 'Reach 1500 Rapid', completed: false },
        { id: 'cm3', title: 'Reach 1800 Rapid', completed: false },
        { id: 'cm4', title: 'Reach 2000 Rapid', completed: false },
      ],
      createdAt: new Date().toISOString(),
    },
  ];
}

function buildStarterHabits(): Habit[] {
  return [
    {
      id: 'habit-code',
      title: 'Deep Coding Session',
      description: 'Build backend projects, practice DSA, or study Java/Spring Boot.',
      pillar: 'career',
      type: 'duration',
      status: 'active',
      difficulty: 'hard',
      normalTarget: '90 mins coding',
      normalMinutes: 90,
      minimumTarget: '20 mins coding',
      minimumMinutes: 20,
      xpFull: XP_CONFIG.habit.hard.full,
      xpMinimum: XP_CONFIG.habit.hard.minimum,
      scheduleDays: [0, 1, 2, 3, 4, 5, 6],
      createdAt: new Date().toISOString(),
      goalId: 'goal-backend',
    },
    {
      id: 'habit-fitness',
      title: 'Strength & Mobility Training',
      description: 'Calisthenics, push-ups, pull-ups, and core stability.',
      pillar: 'fitness',
      type: 'duration',
      status: 'active',
      difficulty: 'medium',
      normalTarget: '45 mins workout',
      normalMinutes: 45,
      minimumTarget: '10 mins mobility',
      minimumMinutes: 10,
      xpFull: XP_CONFIG.habit.medium.full,
      xpMinimum: XP_CONFIG.habit.medium.minimum,
      scheduleDays: [0, 1, 2, 3, 4, 5, 6],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'habit-chess',
      title: 'Chess Tactics & Calculation',
      description: '15m tactics, 10m calculation, 5m game review.',
      pillar: 'chess',
      type: 'duration',
      status: 'active',
      difficulty: 'medium',
      normalTarget: '30 mins training',
      normalMinutes: 30,
      minimumTarget: '5 mins puzzles',
      minimumMinutes: 5,
      xpFull: XP_CONFIG.habit.medium.full,
      xpMinimum: XP_CONFIG.habit.medium.minimum,
      scheduleDays: [0, 1, 2, 3, 4, 5, 6],
      createdAt: new Date().toISOString(),
      goalId: 'goal-chess',
    },
    {
      id: 'habit-reading',
      title: 'Focused Reading',
      description: 'Science, history, psychology, or engineering literature.',
      pillar: 'knowledge',
      type: 'quantity',
      status: 'active',
      difficulty: 'easy',
      normalTarget: '20 pages',
      normalMinutes: 30,
      minimumTarget: '5 pages',
      minimumMinutes: 8,
      xpFull: XP_CONFIG.habit.easy.full,
      xpMinimum: XP_CONFIG.habit.easy.minimum,
      scheduleDays: [0, 1, 2, 3, 4, 5, 6],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'habit-english',
      title: 'English Speaking & Writing',
      description: 'Articulation, vocabulary, and structured writing.',
      pillar: 'english',
      type: 'duration',
      status: 'active',
      difficulty: 'easy',
      normalTarget: '30 mins practice',
      normalMinutes: 30,
      minimumTarget: '5 mins speaking',
      minimumMinutes: 5,
      xpFull: XP_CONFIG.habit.easy.full,
      xpMinimum: XP_CONFIG.habit.easy.minimum,
      scheduleDays: [0, 1, 2, 3, 4, 5, 6],
      createdAt: new Date().toISOString(),
    },
  ];
}

function buildStarterTasks(today: string): DailyTask[] {
  return [
    {
      id: 'task-today-1',
      title: 'Implement REST pagination endpoint in Spring Boot',
      date: today,
      pillar: 'career',
      priority: 'high',
      estimatedMinutes: 45,
      actualMinutes: 0,
      completed: false,
      xpAwarded: 0,
      goalId: 'goal-backend',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-today-2',
      title: 'Review 2 Rapid games & log blunders',
      date: today,
      pillar: 'chess',
      priority: 'medium',
      estimatedMinutes: 20,
      actualMinutes: 0,
      completed: false,
      xpAwarded: 0,
      goalId: 'goal-chess',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-today-3',
      title: 'Solve 10 calculus integration problems',
      date: today,
      pillar: 'mathematics',
      priority: 'medium',
      estimatedMinutes: 30,
      actualMinutes: 0,
      completed: false,
      xpAwarded: 0,
      createdAt: new Date().toISOString(),
    },
  ];
}

function buildStarterProjects(today: string): CareerProject[] {
  return [
    {
      id: 'proj-life-api',
      title: 'Spring Boot REST Service',
      description: 'Build a clean REST API with PostgreSQL, JWT auth, and Docker.',
      status: 'in-progress',
      techStack: ['Java', 'Spring Boot', 'PostgreSQL'],
      githubUrl: 'https://github.com/',
      deadline: addDays(today, 45),
      codingMinutes: 0,
      milestones: [
        { id: 'pm1', title: 'Domain models & JPA repositories', completed: false },
        { id: 'pm2', title: 'Pagination & validation', completed: false },
        { id: 'pm3', title: 'Integration tests & Docker', completed: false },
      ],
      createdAt: new Date().toISOString(),
    },
  ];
}

function buildStarterKnowledge(today: string): KnowledgeItem[] {
  return [
    {
      id: 'know-1',
      kind: 'course',
      category: 'programming',
      title: 'Java & Spring Boot Core Track',
      content: 'OOP, Collections, Streams, Concurrency, Spring Web & JPA.',
      tags: ['java', 'backend'],
      progressPct: 0,
      minutesStudied: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'know-2',
      kind: 'flashcard',
      category: 'mathematics',
      title: 'What is the derivative of sin(x)?',
      content: 'Calculus fundamentals',
      answer: 'cos(x)',
      tags: ['calculus'],
      progressPct: 0,
      minutesStudied: 0,
      nextReviewDate: today,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'know-3',
      kind: 'book',
      category: 'psychology',
      title: 'Atomic Habits — Reference Notes',
      content: 'Make cues obvious, cravings attractive, responses easy, and rewards satisfying.',
      tags: ['habits', 'reading'],
      progressPct: 0,
      minutesStudied: 0,
      createdAt: new Date().toISOString(),
    },
  ];
}

export async function seedInitialDataIfEmpty(): Promise<void> {
  const existingProfile = await db.profile.get('default');
  if (existingProfile) {
    // Non-destructively add any missing starter Academy courses on upgrade
    const existingIds = new Set((await db.courses.toArray()).map((c) => c.id));
    const missingCourses = buildStarterCourses().filter((c) => !existingIds.has(c.id));
    if (missingCourses.length > 0) {
      await db.courses.bulkPut(missingCourses);
    }
    return;
  }

  const today = toDateKey();
  const initialGoals = buildStarterGoals(today);
  const initialHabits = buildStarterHabits();
  const initialTasks = buildStarterTasks(today);
  const initialProjects = buildStarterProjects(today);
  const initialKnowledge = buildStarterKnowledge(today);
  const initialCourses = buildStarterCourses();
  const profile = createDefaultProfile(today);

  await db.transaction(
    'rw',
    [
      db.profile,
      db.goals,
      db.habits,
      db.habitLogs,
      db.tasks,
      db.daySummaries,
      db.projects,
      db.knowledgeItems,
      db.courses,
    ],
    async () => {
      await db.profile.put(profile);
      await db.goals.bulkPut(initialGoals);
      await db.habits.bulkPut(initialHabits);
      await db.tasks.bulkPut(initialTasks);
      await db.projects.bulkPut(initialProjects);
      await db.knowledgeItems.bulkPut(initialKnowledge);
      await db.courses.bulkPut(initialCourses);
    }
  );
}

export async function resetToFreshStart(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.profile,
      db.goals,
      db.habits,
      db.habitLogs,
      db.tasks,
      db.daySummaries,
      db.xpTransactions,
      db.achievements,
      db.inventory,
      db.projects,
      db.knowledgeItems,
      db.focusSessions,
      db.journalEntries,
      db.wellnessLogs,
      db.notifications,
      db.digitalWellbeingLogs,
      db.calendarEvents,
      db.courses,
      db.fitnessWorkouts,
      db.bodyBenchmarks,
      db.typingSessions,
      db.integrations,
      db.fileFolders,
      db.files,
      db.syncHistory,
    ],
    async () => {
      await Promise.all([
        db.profile.clear(),
        db.goals.clear(),
        db.habits.clear(),
        db.habitLogs.clear(),
        db.tasks.clear(),
        db.daySummaries.clear(),
        db.xpTransactions.clear(),
        db.achievements.clear(),
        db.inventory.clear(),
        db.projects.clear(),
        db.knowledgeItems.clear(),
        db.focusSessions.clear(),
        db.journalEntries.clear(),
        db.wellnessLogs.clear(),
        db.notifications.clear(),
        db.digitalWellbeingLogs.clear(),
        db.calendarEvents.clear(),
        db.courses.clear(),
        db.fitnessWorkouts.clear(),
        db.bodyBenchmarks.clear(),
        db.typingSessions.clear(),
        db.integrations.clear(),
        db.fileFolders.clear(),
        db.files.clear(),
        db.syncHistory.clear(),
      ]);
    }
  );
  await seedInitialDataIfEmpty();
}

export async function loadDemoJourneyData(): Promise<void> {
  const today = toDateKey();
  const journeyStart = addDays(today, -6);
  const initialGoals = buildStarterGoals(journeyStart);
  initialGoals[0].milestones[0].completed = true;
  const initialHabits = buildStarterHabits();
  const initialTasks = buildStarterTasks(today);

  const seedLogs: HabitLog[] = [];
  const seedSummaries: DaySummary[] = [];
  const seedTxs: XpTransaction[] = [];
  let totalXp = 0;

  for (let offset = -6; offset <= -1; offset++) {
    const d = addDays(today, offset);
    const isMinDay = offset === -3;
    let dayXp = 0;
    let dayMins = 0;
    let habitsDone = 0;

    for (const h of initialHabits.slice(0, isMinDay ? 2 : 4)) {
      const level: CompletionLevel = isMinDay ? 'minimum' : 'full';
      const xp = level === 'full' ? h.xpFull : h.xpMinimum;
      const mins = level === 'full' ? h.normalMinutes : h.minimumMinutes;
      seedLogs.push({
        id: `${h.id}_${d}`,
        habitId: h.id,
        date: d,
        level,
        minutesSpent: mins,
        xpAwarded: xp,
        updatedAt: new Date().toISOString(),
      });
      seedTxs.push({
        id: `tx-demo-${h.id}-${d}`,
        sourceKey: `habit:${h.id}:${d}:${level}`,
        sourceType: 'habit',
        label: `${h.title} (${level})`,
        xpDelta: xp,
        petalsDelta: 0,
        tokensDelta: 0,
        date: d,
        createdAt: new Date().toISOString(),
      });
      dayXp += xp;
      dayMins += mins;
      habitsDone += 1;
    }

    totalXp += dayXp;
    seedSummaries.push({
      date: d,
      status: isMinDay ? 'minimum' : 'full',
      xpEarned: dayXp,
      productiveMinutes: dayMins,
      habitsCompleted: habitsDone,
      tasksCompleted: isMinDay ? 0 : 1,
    });
  }

  const profile: UserProfile = {
    ...createDefaultProfile(journeyStart, 'Demo Explorer'),
    shieldsEarned: 1,
    totalXp,
    petals: 65,
    tokens: 1,
    chessRatingCurrent: 940,
  };

  await db.transaction(
    'rw',
    [
      db.profile,
      db.goals,
      db.habits,
      db.habitLogs,
      db.tasks,
      db.daySummaries,
      db.xpTransactions,
      db.achievements,
      db.inventory,
    ],
    async () => {
      await Promise.all([
        db.profile.clear(),
        db.goals.clear(),
        db.habits.clear(),
        db.habitLogs.clear(),
        db.tasks.clear(),
        db.daySummaries.clear(),
        db.xpTransactions.clear(),
        db.achievements.clear(),
        db.inventory.clear(),
      ]);
      await db.profile.put(profile);
      await db.goals.bulkPut(initialGoals);
      await db.habits.bulkPut(initialHabits);
      await db.habitLogs.bulkPut(seedLogs);
      await db.tasks.bulkPut(initialTasks);
      await db.daySummaries.bulkPut(seedSummaries);
      await db.xpTransactions.bulkPut(seedTxs);
    }
  );
  await evaluateAndUnlockAchievements(today);
}

export async function recomputeDaySummary(dateKey: string): Promise<void> {
  const [logs, tasks, profile] = await Promise.all([
    db.habitLogs.where('date').equals(dateKey).toArray(),
    db.tasks.where('date').equals(dateKey).toArray(),
    db.profile.get('default'),
  ]);

  const activeLogs = logs.filter((l) => l.level !== 'none');
  const completedTasks = tasks.filter((t) => t.completed);

  const xpEarned =
    activeLogs.reduce((acc, l) => acc + l.xpAwarded, 0) +
    completedTasks.reduce((acc, t) => acc + t.xpAwarded, 0);

  const productiveMinutes =
    activeLogs.reduce((acc, l) => acc + l.minutesSpent, 0) +
    completedTasks.reduce((acc, t) => acc + (t.actualMinutes || t.estimatedMinutes), 0);

  const hasFullHabit = activeLogs.some((l) => l.level === 'full');
  const isShielded = profile?.shieldsUsedDates.includes(dateKey) ?? false;

  let status: DaySummary['status'] = 'empty';
  if (hasFullHabit || completedTasks.length > 0) {
    status = 'full';
  } else if (activeLogs.length > 0) {
    status = 'minimum';
  } else if (isShielded) {
    status = 'shielded';
  }

  await db.daySummaries.put({
    date: dateKey,
    status,
    xpEarned,
    productiveMinutes,
    habitsCompleted: activeLogs.length,
    tasksCompleted: completedTasks.length,
  });
}

async function applyXpAndRewards(
  sourceKey: string,
  sourceType: XpSourceType,
  label: string,
  xpDelta: number,
  petalsDelta: number,
  tokensDelta: number,
  dateKey: string,
  enforceUniqueSourceKey: boolean
): Promise<CelebrationEvent[]> {
  const events: CelebrationEvent[] = [];
  if (enforceUniqueSourceKey) {
    const existingTx = await db.xpTransactions.where('sourceKey').equals(sourceKey).first();
    if (existingTx) return events;
  }

  const profile = await db.profile.get('default');
  if (!profile) return events;

  const prevLevel = getLevelInfo(profile.totalXp).level;
  const nextXp = Math.max(0, profile.totalXp + xpDelta);
  const nextLevelInfo = getLevelInfo(nextXp);

  let levelUpPetals = 0;
  let levelUpTokens = 0;
  if (nextLevelInfo.level > prevLevel) {
    const levelsGained = nextLevelInfo.level - prevLevel;
    levelUpPetals = levelsGained * XP_CONFIG.levelUpBonus.petalsPerLevel;
    if (nextLevelInfo.level % 5 === 0) {
      levelUpTokens = XP_CONFIG.levelUpBonus.tokensEveryFiveLevels;
    }
    events.push({
      id: `lvl-${nextLevelInfo.level}-${Date.now()}`,
      kind: 'level-up',
      title: `Level ${nextLevelInfo.level} · ${nextLevelInfo.title}`,
      subtitle: `You reached Level ${nextLevelInfo.level}!`,
      petalsBonus: levelUpPetals,
    });
  }

  await db.profile.update('default', {
    totalXp: nextXp,
    petals: Math.max(0, (profile.petals ?? 0) + petalsDelta + levelUpPetals),
    tokens: Math.max(0, (profile.tokens ?? 0) + tokensDelta + levelUpTokens),
  });

  if (xpDelta !== 0 || petalsDelta !== 0 || tokensDelta !== 0) {
    await db.xpTransactions.add({
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sourceKey,
      sourceType,
      label,
      xpDelta,
      petalsDelta: petalsDelta + levelUpPetals,
      tokensDelta: tokensDelta + levelUpTokens,
      date: dateKey,
      createdAt: new Date().toISOString(),
    });
  }

  return events;
}

export async function evaluateAndUnlockAchievements(todayKey: string): Promise<CelebrationEvent[]> {
  const [profile, habits, habitLogs, tasks, goals, daySummaries, existingRecords] =
    await Promise.all([
      db.profile.get('default'),
      db.habits.toArray(),
      db.habitLogs.toArray(),
      db.tasks.toArray(),
      db.goals.toArray(),
      db.daySummaries.toArray(),
      db.achievements.toArray(),
    ]);

  if (!profile) return [];

  const snapshot = computeMomentumSnapshot(
    daySummaries,
    todayKey,
    profile.weeklyCommitmentDays,
    profile.shieldsUsedDates
  );

  const newlyUnlocked = findNewlyUnlockedAchievements(
    { profile, habits, habitLogs, tasks, goals, daySummaries, snapshot, todayKey },
    existingRecords
  );

  const events: CelebrationEvent[] = [];
  for (const ach of newlyUnlocked) {
    await db.achievements.put({
      id: ach.id,
      unlockedAt: new Date().toISOString(),
      progress: ach.target,
    });

    const lvlEvents = await applyXpAndRewards(
      `achievement:${ach.id}`,
      'achievement',
      `Achievement: ${ach.name}`,
      ach.reward.xp,
      ach.reward.petals,
      ach.reward.tokens ?? 0,
      todayKey,
      true
    );

    events.push({
      id: `ach-${ach.id}`,
      kind: 'achievement',
      title: ach.name,
      subtitle: ach.description,
      xpBonus: ach.reward.xp,
      petalsBonus: ach.reward.petals,
      rarity: ach.rarity,
      artworkKey: ach.artworkKey,
    });
    events.push(...lvlEvents);
  }

  return events;
}

export async function setHabitCompletion(
  habit: Habit,
  dateKey: string,
  nextLevel: CompletionLevel
): Promise<CelebrationEvent[]> {
  let events: CelebrationEvent[] = [];

  await db.transaction(
    'rw',
    [db.habitLogs, db.profile, db.daySummaries, db.tasks, db.xpTransactions],
    async () => {
      const prevSummaries = await db.daySummaries.toArray();
      const prevActiveDays = prevSummaries.filter(
        (s) => s.status === 'full' || s.status === 'minimum'
      ).length;
      const prevWorldStage = getEvolutionStage(prevActiveDays).stage;

      const logId = `${habit.id}_${dateKey}`;
      const existing = await db.habitLogs.get(logId);
      const prevXp = existing?.xpAwarded ?? 0;

      const { delta } = calculateHabitXpDelta(habit, prevXp, nextLevel);
      const daySummary = await db.daySummaries.get(dateKey);
      const clampedDelta = clampDailyActivityXp(daySummary?.xpEarned ?? 0, delta);
      const effectiveXpAwarded = Math.max(0, prevXp + clampedDelta);

      const minutesSpent =
        nextLevel === 'full'
          ? habit.normalMinutes
          : nextLevel === 'minimum'
            ? habit.minimumMinutes
            : 0;

      await db.habitLogs.put({
        id: logId,
        habitId: habit.id,
        date: dateKey,
        level: nextLevel,
        minutesSpent,
        xpAwarded: effectiveXpAwarded,
        updatedAt: new Date().toISOString(),
      });

      if (clampedDelta !== 0) {
        const lvlEvents = await applyXpAndRewards(
          `habit:${habit.id}:${dateKey}:${Date.now()}`,
          'habit',
          `${habit.title} (${nextLevel})`,
          clampedDelta,
          clampedDelta > 0 && nextLevel === 'full' ? 2 : 0,
          0,
          dateKey,
          false
        );
        events.push(...lvlEvents);
      }

      await recomputeDaySummary(dateKey);

      const nextSummaries = await db.daySummaries.toArray();
      const nextActiveDays = nextSummaries.filter(
        (s) => s.status === 'full' || s.status === 'minimum'
      ).length;
      const nextStageInfo = getEvolutionStage(nextActiveDays);
      if (nextStageInfo.stage > prevWorldStage) {
        events.push({
          id: `world-${nextStageInfo.stage}`,
          kind: 'world-evolution',
          title: `World Evolved: ${nextStageInfo.title}`,
          subtitle: nextStageInfo.description,
        });
      }
    }
  );

  const achEvents = await evaluateAndUnlockAchievements(dateKey);
  events = [...events, ...achEvents];
  return events;
}

export async function toggleDailyTask(task: DailyTask): Promise<CelebrationEvent[]> {
  let events: CelebrationEvent[] = [];

  await db.transaction(
    'rw',
    [db.tasks, db.profile, db.daySummaries, db.habitLogs, db.xpTransactions],
    async () => {
      const nextCompleted = !task.completed;
      const { delta } = calculateTaskXpDelta(task.xpAwarded, nextCompleted, task.priority);
      const daySummary = await db.daySummaries.get(task.date);
      const clampedDelta = clampDailyActivityXp(daySummary?.xpEarned ?? 0, delta);
      const effectiveXp = Math.max(0, task.xpAwarded + clampedDelta);

      await db.tasks.update(task.id, {
        completed: nextCompleted,
        xpAwarded: effectiveXp,
        actualMinutes: nextCompleted
          ? task.actualMinutes || task.estimatedMinutes
          : task.actualMinutes,
      });

      if (clampedDelta !== 0) {
        const lvlEvents = await applyXpAndRewards(
          `task:${task.id}:${Date.now()}`,
          'task',
          `Task: ${task.title}`,
          clampedDelta,
          clampedDelta > 0 ? 2 : 0,
          0,
          task.date,
          false
        );
        events.push(...lvlEvents);
      }

      await recomputeDaySummary(task.date);
    }
  );

  const achEvents = await evaluateAndUnlockAchievements(task.date);
  events = [...events, ...achEvents];
  return events;
}

export async function toggleGoalMilestoneWithReward(
  goal: Goal,
  milestoneId: string,
  todayKey: string
): Promise<CelebrationEvent[]> {
  let events: CelebrationEvent[] = [];
  const targetMs = goal.milestones.find((m) => m.id === milestoneId);
  if (!targetMs) return events;

  const nextCompleted = !targetMs.completed;
  const updated = goal.milestones.map((m) =>
    m.id === milestoneId ? { ...m, completed: nextCompleted } : m
  );
  await db.goals.update(goal.id, { milestones: updated });

  if (nextCompleted) {
    const sourceKey = `milestone:${goal.id}:${milestoneId}`;
    const lvlEvents = await applyXpAndRewards(
      sourceKey,
      'milestone',
      `Milestone: ${targetMs.title}`,
      XP_CONFIG.milestone.xp,
      XP_CONFIG.milestone.petals,
      XP_CONFIG.milestone.tokens,
      todayKey,
      true
    );
    events.push(...lvlEvents);
    const achEvents = await evaluateAndUnlockAchievements(todayKey);
    events = [...events, ...achEvents];
  }

  return events;
}

export async function claimDailyChallenge(dateKey: string): Promise<CelebrationEvent[]> {
  const sourceKey = `daily-challenge:${dateKey}`;
  const events = await applyXpAndRewards(
    sourceKey,
    'daily-challenge',
    'Daily Challenge Complete',
    XP_CONFIG.dailyChallenge.xp,
    XP_CONFIG.dailyChallenge.petals,
    XP_CONFIG.dailyChallenge.tokens,
    dateKey,
    true
  );
  const profile = await db.profile.get('default');
  if (profile && !profile.dailyChallengeClaimedDates?.includes(dateKey)) {
    await db.profile.update('default', {
      dailyChallengeClaimedDates: [...(profile.dailyChallengeClaimedDates ?? []), dateKey],
    });
  }
  return events;
}

export async function claimWeeklyChallenge(todayKey: string): Promise<CelebrationEvent[]> {
  const weekStart = getStartOfWeek(todayKey);
  const sourceKey = `weekly-challenge:${weekStart}`;
  const events = await applyXpAndRewards(
    sourceKey,
    'weekly-challenge',
    'Weekly Consistency Challenge',
    XP_CONFIG.weeklyChallenge.xp,
    XP_CONFIG.weeklyChallenge.petals,
    XP_CONFIG.weeklyChallenge.tokens,
    todayKey,
    true
  );
  const profile = await db.profile.get('default');
  if (profile && !profile.weeklyChallengeClaimedWeeks?.includes(weekStart)) {
    await db.profile.update('default', {
      weeklyChallengeClaimedWeeks: [...(profile.weeklyChallengeClaimedWeeks ?? []), weekStart],
    });
  }
  return events;
}

export async function applyRecoveryShield(dateKey: string): Promise<boolean> {
  const applied = await db.transaction(
    'rw',
    [db.profile, db.daySummaries, db.habitLogs, db.tasks],
    async () => {
      const profile = await db.profile.get('default');
      if (!profile) return false;
      if (profile.shieldsUsedDates.includes(dateKey)) return false;

      const updated = [...profile.shieldsUsedDates, dateKey];
      await db.profile.update('default', { shieldsUsedDates: updated });
      await recomputeDaySummary(dateKey);
      return true;
    }
  );
  if (applied) {
    await evaluateAndUnlockAchievements(toDateKey());
  }
  return applied;
}

export async function purchaseShopItem(item: ShopItem): Promise<void> {
  await db.transaction('rw', [db.profile, db.inventory], async () => {
    const profile = await db.profile.get('default');
    if (!profile) throw new Error('Profile not found.');

    const existing = await db.inventory.get(item.id);
    if (existing) throw new Error('You already own this item.');

    const costTokens = item.costTokens ?? 0;
    if ((profile.petals ?? 0) < item.costPetals) {
      throw new Error(`Not enough Petals (need ${item.costPetals}).`);
    }
    if ((profile.tokens ?? 0) < costTokens) {
      throw new Error(`Not enough Achievement Tokens (need ${costTokens}).`);
    }

    await db.profile.update('default', {
      petals: profile.petals - item.costPetals,
      tokens: profile.tokens - costTokens,
    });

    await db.inventory.put({
      itemId: item.id,
      purchasedAt: new Date().toISOString(),
      costPetals: item.costPetals,
      costTokens,
    });
  });
}

export async function toggleEquipShopItem(itemId: string): Promise<void> {
  const item = SHOP_ITEM_MAP[itemId];
  if (!item) throw new Error('Unknown shop item.');

  const owned = await db.inventory.get(itemId);
  if (!owned) throw new Error('You must purchase this item first.');

  const profile = await db.profile.get('default');
  if (!profile) return;

  switch (item.category) {
    case 'theme':
      await db.profile.update('default', {
        theme: (profile.theme === item.value ? 'midnight' : item.value) as ThemeId,
      });
      break;
    case 'frame':
      await db.profile.update('default', {
        equippedFrame: profile.equippedFrame === item.value ? 'default' : item.value,
      });
      break;
    case 'avatar':
      await db.profile.update('default', {
        equippedAvatar: profile.equippedAvatar === item.value ? 'default' : item.value,
      });
      break;
    case 'background':
      await db.profile.update('default', {
        equippedBackground: profile.equippedBackground === item.value ? 'none' : item.value,
      });
      break;
    case 'celebration':
      await db.profile.update('default', {
        equippedCelebration: profile.equippedCelebration === item.value ? 'confetti' : item.value,
      });
      break;
    case 'icon-pack':
      await db.profile.update('default', {
        equippedIconPack: profile.equippedIconPack === item.value ? 'default' : item.value,
      });
      break;
    case 'world-decoration': {
      const current = profile.equippedWorldDecorations ?? [];
      const exists = current.includes(item.value);
      await db.profile.update('default', {
        equippedWorldDecorations: exists
          ? current.filter((v) => v !== item.value)
          : [...current, item.value],
      });
      break;
    }
  }
}
