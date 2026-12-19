import { createDefaultProfile, db } from '../db/database';
import type {
  AcademyCourse,
  AchievementUnlockRecord,
  BodyBenchmark,
  CalendarEvent,
  CareerProject,
  DailyTask,
  DaySummary,
  DigitalWellbeingLog,
  FitnessWorkout,
  FocusSessionRecord,
  Goal,
  Habit,
  HabitLog,
  InventoryItem,
  JournalEntry,
  KnowledgeItem,
  UserProfile,
  WellnessLog,
  XpTransaction,
} from '../types/lifeOs';
import { isValidDateKey } from './date';

export interface LifeOSBackup {
  version: 1 | 2 | 3 | 4;
  exportedAt: string;
  profile: UserProfile;
  goals: Goal[];
  habits: Habit[];
  habitLogs: HabitLog[];
  tasks: DailyTask[];
  daySummaries: DaySummary[];
  xpTransactions?: XpTransaction[];
  achievements?: AchievementUnlockRecord[];
  inventory?: InventoryItem[];
  projects?: CareerProject[];
  knowledgeItems?: KnowledgeItem[];
  focusSessions?: FocusSessionRecord[];
  journalEntries?: JournalEntry[];
  wellnessLogs?: WellnessLog[];
  digitalWellbeingLogs?: DigitalWellbeingLog[];
  calendarEvents?: CalendarEvent[];
  courses?: AcademyCourse[];
  fitnessWorkouts?: FitnessWorkout[];
  bodyBenchmarks?: BodyBenchmark[];
}

function deduplicateByKey<T>(items: T[], getKey: (item: T) => string): T[] {
  const map = new Map<string, T>();
  for (const item of items) {
    const k = getKey(item);
    if (k) map.set(k, item);
  }
  return Array.from(map.values());
}

export function validateAndNormalizeBackup(rawJson: string): LifeOSBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Backup file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file must be a JSON object.');
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.version !== 1 && obj.version !== 2 && obj.version !== 3 && obj.version !== 4) {
    throw new Error('Unsupported backup version.');
  }

  const profile = obj.profile as Partial<UserProfile> | undefined;
  if (
    !profile ||
    typeof profile !== 'object' ||
    typeof profile.username !== 'string' ||
    typeof profile.journeyStartDate !== 'string' ||
    !isValidDateKey(profile.journeyStartDate) ||
    typeof profile.totalXp !== 'number' ||
    profile.totalXp < 0
  ) {
    throw new Error('Backup profile data is invalid or corrupted.');
  }

  const normalizeArray = <T extends Record<string, unknown>>(
    val: unknown,
    requiredKey: string
  ): T[] => {
    if (!Array.isArray(val)) return [];
    return val.filter(
      (item): item is T =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as Record<string, unknown>)[requiredKey] === 'string'
    );
  };

  const goals = deduplicateByKey(normalizeArray<Goal & Record<string, unknown>>(obj.goals, 'id'), (g) => g.id);
  const habits = deduplicateByKey(normalizeArray<Habit & Record<string, unknown>>(obj.habits, 'id'), (h) => h.id);
  const habitLogs = deduplicateByKey(
    normalizeArray<HabitLog & Record<string, unknown>>(obj.habitLogs, 'id'),
    (l) => l.id
  );
  const tasks = deduplicateByKey(normalizeArray<DailyTask & Record<string, unknown>>(obj.tasks, 'id'), (t) => t.id);
  const daySummaries = deduplicateByKey(
    normalizeArray<DaySummary & Record<string, unknown>>(obj.daySummaries, 'date').filter((s) =>
      isValidDateKey(s.date)
    ),
    (s) => s.date
  );
  const xpTransactions = deduplicateByKey(
    normalizeArray<XpTransaction & Record<string, unknown>>(obj.xpTransactions, 'id'),
    (tx) => tx.id
  );
  const achievements = deduplicateByKey(
    normalizeArray<AchievementUnlockRecord & Record<string, unknown>>(obj.achievements, 'id'),
    (a) => a.id
  );
  const inventory = deduplicateByKey(
    normalizeArray<InventoryItem & Record<string, unknown>>(obj.inventory, 'itemId'),
    (i) => i.itemId
  );
  const projects = deduplicateByKey(
    normalizeArray<CareerProject & Record<string, unknown>>(obj.projects, 'id'),
    (p) => p.id
  );
  const knowledgeItems = deduplicateByKey(
    normalizeArray<KnowledgeItem & Record<string, unknown>>(obj.knowledgeItems, 'id'),
    (k) => k.id
  );
  const focusSessions = deduplicateByKey(
    normalizeArray<FocusSessionRecord & Record<string, unknown>>(obj.focusSessions, 'id'),
    (f) => f.id
  );
  const journalEntries = deduplicateByKey(
    normalizeArray<JournalEntry & Record<string, unknown>>(obj.journalEntries, 'id'),
    (j) => j.id
  );
  const wellnessLogs = deduplicateByKey(
    normalizeArray<WellnessLog & Record<string, unknown>>(obj.wellnessLogs, 'date').filter((w) =>
      isValidDateKey(w.date)
    ),
    (w) => w.date
  );
  const digitalWellbeingLogs = deduplicateByKey(
    normalizeArray<DigitalWellbeingLog & Record<string, unknown>>(obj.digitalWellbeingLogs, 'date').filter((d) =>
      isValidDateKey(d.date)
    ),
    (d) => d.date
  );
  const calendarEvents = deduplicateByKey(
    normalizeArray<CalendarEvent & Record<string, unknown>>(obj.calendarEvents, 'id'),
    (e) => e.id
  );
  const courses = deduplicateByKey(
    normalizeArray<AcademyCourse & Record<string, unknown>>(obj.courses, 'id'),
    (c) => c.id
  );
  const fitnessWorkouts = deduplicateByKey(
    normalizeArray<FitnessWorkout & Record<string, unknown>>(obj.fitnessWorkouts, 'id'),
    (w) => w.id
  );
  const bodyBenchmarks = deduplicateByKey(
    normalizeArray<BodyBenchmark & Record<string, unknown>>(obj.bodyBenchmarks, 'id'),
    (b) => b.id
  );

  const defaults = createDefaultProfile(profile.journeyStartDate, profile.username);

  const normalizedProfile: UserProfile = {
    ...defaults,
    id: 'default',
    lifeId: typeof profile.lifeId === 'string' ? profile.lifeId : 'LIFE-IMPORT',
    username: profile.username,
    journeyStartDate: profile.journeyStartDate,
    theme: profile.theme ?? 'midnight',
    reducedMotion: Boolean(profile.reducedMotion),
    weeklyCommitmentDays:
      typeof profile.weeklyCommitmentDays === 'number' && profile.weeklyCommitmentDays >= 1
        ? Math.min(7, profile.weeklyCommitmentDays)
        : 5,
    shieldsEarned: typeof profile.shieldsEarned === 'number' ? Math.max(0, profile.shieldsEarned) : 0,
    shieldsUsedDates: Array.isArray(profile.shieldsUsedDates)
      ? Array.from(
          new Set(
            profile.shieldsUsedDates.filter(
              (d): d is string => typeof d === 'string' && isValidDateKey(d)
            )
          )
        )
      : [],
    totalXp: Math.floor(profile.totalXp),
    chessRatingStart: typeof profile.chessRatingStart === 'number' ? profile.chessRatingStart : 900,
    chessRatingCurrent: typeof profile.chessRatingCurrent === 'number' ? profile.chessRatingCurrent : 900,
    chessRatingTarget: typeof profile.chessRatingTarget === 'number' ? profile.chessRatingTarget : 2000,
    petals: typeof profile.petals === 'number' ? Math.max(0, profile.petals) : 0,
    tokens: typeof profile.tokens === 'number' ? Math.max(0, profile.tokens) : 0,
    equippedFrame: typeof profile.equippedFrame === 'string' ? profile.equippedFrame : 'default',
    equippedAvatar: typeof profile.equippedAvatar === 'string' ? profile.equippedAvatar : 'default',
    equippedBackground: typeof profile.equippedBackground === 'string' ? profile.equippedBackground : 'none',
    equippedCelebration: typeof profile.equippedCelebration === 'string' ? profile.equippedCelebration : 'confetti',
    equippedIconPack: typeof profile.equippedIconPack === 'string' ? profile.equippedIconPack : 'default',
    equippedWorldDecorations: Array.isArray(profile.equippedWorldDecorations)
      ? profile.equippedWorldDecorations.filter((d): d is string => typeof d === 'string')
      : [],
    soundEnabled: typeof profile.soundEnabled === 'boolean' ? profile.soundEnabled : true,
    animationIntensity: profile.animationIntensity ?? 'full',
    dailyChallengeClaimedDates: Array.isArray(profile.dailyChallengeClaimedDates)
      ? profile.dailyChallengeClaimedDates.filter((d): d is string => typeof d === 'string')
      : [],
    weeklyChallengeClaimedWeeks: Array.isArray(profile.weeklyChallengeClaimedWeeks)
      ? profile.weeklyChallengeClaimedWeeks.filter((d): d is string => typeof d === 'string')
      : [],
  };

  return {
    version: 4,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    profile: normalizedProfile,
    goals,
    habits,
    habitLogs,
    tasks,
    daySummaries,
    xpTransactions,
    achievements,
    inventory,
    projects,
    knowledgeItems,
    focusSessions,
    journalEntries,
    wellnessLogs,
    digitalWellbeingLogs,
    calendarEvents,
    courses,
    fitnessWorkouts,
    bodyBenchmarks,
  };
}

export async function exportLifeOSData(): Promise<string> {
  const [
    profile,
    goals,
    habits,
    habitLogs,
    tasks,
    daySummaries,
    xpTransactions,
    achievements,
    inventory,
    projects,
    knowledgeItems,
    focusSessions,
    journalEntries,
    wellnessLogs,
    digitalWellbeingLogs,
    calendarEvents,
    courses,
    fitnessWorkouts,
    bodyBenchmarks,
  ] = await Promise.all([
    db.profile.get('default'),
    db.goals.toArray(),
    db.habits.toArray(),
    db.habitLogs.toArray(),
    db.tasks.toArray(),
    db.daySummaries.toArray(),
    db.xpTransactions.toArray(),
    db.achievements.toArray(),
    db.inventory.toArray(),
    db.projects.toArray(),
    db.knowledgeItems.toArray(),
    db.focusSessions.toArray(),
    db.journalEntries.toArray(),
    db.wellnessLogs.toArray(),
    db.digitalWellbeingLogs.toArray(),
    db.calendarEvents.toArray(),
    db.courses.toArray(),
    db.fitnessWorkouts.toArray(),
    db.bodyBenchmarks.toArray(),
  ]);

  if (!profile) {
    throw new Error('No profile found to export.');
  }

  const payload: LifeOSBackup = {
    version: 4,
    exportedAt: new Date().toISOString(),
    profile,
    goals,
    habits,
    habitLogs,
    tasks,
    daySummaries,
    xpTransactions,
    achievements,
    inventory,
    projects,
    knowledgeItems,
    focusSessions,
    journalEntries,
    wellnessLogs,
    digitalWellbeingLogs,
    calendarEvents,
    courses,
    fitnessWorkouts,
    bodyBenchmarks,
  };

  return JSON.stringify(payload, null, 2);
}

export async function importLifeOSData(rawJson: string): Promise<void> {
  const backup = validateAndNormalizeBackup(rawJson);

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
      db.digitalWellbeingLogs,
      db.calendarEvents,
      db.courses,
      db.fitnessWorkouts,
      db.bodyBenchmarks,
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
        db.digitalWellbeingLogs.clear(),
        db.calendarEvents.clear(),
        db.courses.clear(),
        db.fitnessWorkouts.clear(),
        db.bodyBenchmarks.clear(),
      ]);

      await db.profile.put(backup.profile);
      if (backup.goals.length) await db.goals.bulkPut(backup.goals);
      if (backup.habits.length) await db.habits.bulkPut(backup.habits);
      if (backup.habitLogs.length) await db.habitLogs.bulkPut(backup.habitLogs);
      if (backup.tasks.length) await db.tasks.bulkPut(backup.tasks);
      if (backup.daySummaries.length) await db.daySummaries.bulkPut(backup.daySummaries);
      if (backup.xpTransactions?.length) await db.xpTransactions.bulkPut(backup.xpTransactions);
      if (backup.achievements?.length) await db.achievements.bulkPut(backup.achievements);
      if (backup.inventory?.length) await db.inventory.bulkPut(backup.inventory);
      if (backup.projects?.length) await db.projects.bulkPut(backup.projects);
      if (backup.knowledgeItems?.length) await db.knowledgeItems.bulkPut(backup.knowledgeItems);
      if (backup.focusSessions?.length) await db.focusSessions.bulkPut(backup.focusSessions);
      if (backup.journalEntries?.length) await db.journalEntries.bulkPut(backup.journalEntries);
      if (backup.wellnessLogs?.length) await db.wellnessLogs.bulkPut(backup.wellnessLogs);
      if (backup.digitalWellbeingLogs?.length) await db.digitalWellbeingLogs.bulkPut(backup.digitalWellbeingLogs);
      if (backup.calendarEvents?.length) await db.calendarEvents.bulkPut(backup.calendarEvents);
      if (backup.courses?.length) await db.courses.bulkPut(backup.courses);
      if (backup.fitnessWorkouts?.length) await db.fitnessWorkouts.bulkPut(backup.fitnessWorkouts);
      if (backup.bodyBenchmarks?.length) await db.bodyBenchmarks.bulkPut(backup.bodyBenchmarks);
    }
  );
}
