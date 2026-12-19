import type {
  AcademyCourse,
  AchievementDefinition,
  AchievementUnlockRecord,
  CareerProject,
  DailyTask,
  DaySummary,
  FitnessWorkout,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  StreakSnapshot,
  UserProfile,
} from '../types/lifeOs';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // Consistency
  {
    id: 'first-light',
    name: 'First Light',
    description: 'Complete your first active day on the 365-day journey.',
    category: 'consistency',
    rarity: 'common',
    target: 1,
    artworkKey: 'lantern',
    reward: { xp: 20, petals: 10 },
  },
  {
    id: 'sapling-week',
    name: 'First Tree Grows',
    description: 'Reach a 7-day consistency streak.',
    category: 'consistency',
    rarity: 'rare',
    target: 7,
    artworkKey: 'tree',
    reward: { xp: 60, petals: 25, tokens: 1 },
  },
  {
    id: 'unstoppable-30',
    name: 'Unstoppable',
    description: 'Accumulate 30 active journey days.',
    category: 'consistency',
    rarity: 'rare',
    target: 30,
    artworkKey: 'village',
    reward: { xp: 120, petals: 50, tokens: 1 },
  },
  {
    id: 'century-club',
    name: 'Century Club',
    description: 'Reach 100 active journey days.',
    category: 'consistency',
    rarity: 'epic',
    target: 100,
    artworkKey: 'bridge',
    reward: { xp: 250, petals: 100, tokens: 2 },
  },
  {
    id: 'half-year-citadel',
    name: 'Half-Year Architect',
    description: 'Reach 180 active journey days.',
    category: 'consistency',
    rarity: 'legendary',
    target: 180,
    artworkKey: 'city',
    reward: { xp: 400, petals: 150, tokens: 3 },
  },
  {
    id: 'year-of-growth',
    name: 'Year of Growth',
    description: 'Complete all 365 days of your personal development journey.',
    category: 'consistency',
    rarity: 'mythic',
    target: 365,
    artworkKey: 'citadel',
    reward: { xp: 1000, petals: 500, tokens: 5 },
  },

  // Habits & Minimums
  {
    id: 'habit-spark',
    name: 'Habit Spark',
    description: 'Log 10 habit sessions (minimum or full).',
    category: 'habits',
    rarity: 'common',
    target: 10,
    artworkKey: 'spark',
    reward: { xp: 30, petals: 12 },
  },
  {
    id: 'minimum-master',
    name: 'Minimum Viable Hero',
    description: 'Protect momentum by logging 10 Minimum Viable Days.',
    category: 'habits',
    rarity: 'rare',
    target: 10,
    artworkKey: 'shield',
    reward: { xp: 50, petals: 20 },
  },

  // Career
  {
    id: 'code-apprentice',
    name: 'Code Apprentice',
    description: 'Log 5 Career sessions or tasks.',
    category: 'career',
    rarity: 'common',
    target: 5,
    artworkKey: 'terminal',
    reward: { xp: 35, petals: 15 },
  },
  {
    id: 'backend-builder',
    name: 'Backend Builder',
    description: 'Log 25 Career sessions or tasks.',
    category: 'career',
    rarity: 'epic',
    target: 25,
    artworkKey: 'server',
    reward: { xp: 120, petals: 45, tokens: 1 },
  },

  // Fitness
  {
    id: 'iron-foundation',
    name: 'Iron Foundation',
    description: 'Complete 5 Fitness sessions.',
    category: 'fitness',
    rarity: 'common',
    target: 5,
    artworkKey: 'dumbbell',
    reward: { xp: 35, petals: 15 },
  },
  {
    id: 'athletic-rhythm',
    name: 'Athletic Rhythm',
    description: 'Complete 30 Fitness sessions.',
    category: 'fitness',
    rarity: 'epic',
    target: 30,
    artworkKey: 'flame',
    reward: { xp: 150, petals: 55, tokens: 1 },
  },

  // Chess
  {
    id: 'tactical-eye',
    name: 'Tactical Eye',
    description: 'Complete 5 Chess training sessions.',
    category: 'chess',
    rarity: 'common',
    target: 5,
    artworkKey: 'knight',
    reward: { xp: 35, petals: 15 },
  },
  {
    id: 'elo-climber',
    name: 'Rating Climber',
    description: 'Gain at least 100 Rapid rating points from your starting rating.',
    category: 'chess',
    rarity: 'rare',
    target: 100,
    artworkKey: 'crown',
    reward: { xp: 100, petals: 40, tokens: 1 },
  },

  // Education (Math, Science, English, Courses)
  {
    id: 'polymath-initiate',
    name: 'Polymath Initiate',
    description: 'Complete 10 sessions across Mathematics, Science, or English.',
    category: 'education',
    rarity: 'rare',
    target: 10,
    artworkKey: 'atom',
    reward: { xp: 70, petals: 25 },
  },
  {
    id: 'academy-graduate',
    name: 'Academy Graduate',
    description: 'Complete all lessons in any Learning Academy course.',
    category: 'education',
    rarity: 'epic',
    target: 1,
    artworkKey: 'crown',
    reward: { xp: 150, petals: 50, tokens: 1 },
  },

  // Coding
  {
    id: 'deep-coder',
    name: 'Clean Architect',
    description: 'Log 120 minutes of project coding in Career Workspace.',
    category: 'coding',
    rarity: 'rare',
    target: 120,
    artworkKey: 'terminal',
    reward: { xp: 80, petals: 30, tokens: 1 },
  },

  // Creativity (Journal & Reflections)
  {
    id: 'reflective-mind',
    name: 'Reflective Mind',
    description: 'Write 5 entries in your Life Journal.',
    category: 'creativity',
    rarity: 'common',
    target: 5,
    artworkKey: 'star',
    reward: { xp: 40, petals: 18 },
  },

  // Reading / Knowledge
  {
    id: 'knowledge-seeker',
    name: 'Knowledge Seeker',
    description: 'Complete 15 Knowledge or Reading sessions.',
    category: 'reading',
    rarity: 'rare',
    target: 15,
    artworkKey: 'book',
    reward: { xp: 75, petals: 30 },
  },

  // Personal Growth
  {
    id: 'milestone-hunter',
    name: 'Milestone Hunter',
    description: 'Complete 3 goal milestones.',
    category: 'personal-growth',
    rarity: 'rare',
    target: 3,
    artworkKey: 'target',
    reward: { xp: 80, petals: 30, tokens: 1 },
  },

  // Comebacks
  {
    id: 'phoenix-return',
    name: 'Phoenix Return',
    description: 'Return and complete a session after 3+ inactive days.',
    category: 'comebacks',
    rarity: 'rare',
    target: 1,
    artworkKey: 'phoenix',
    reward: { xp: 50, petals: 25, tokens: 1 },
  },

  // Secret Achievements
  {
    id: 'secret-shield-guardian',
    name: 'Guardian of Momentum',
    description: 'Earn and use a Recovery Shield to protect your streak.',
    category: 'secret',
    rarity: 'epic',
    target: 1,
    secret: true,
    artworkKey: 'aegis',
    reward: { xp: 90, petals: 40, tokens: 1 },
  },
  {
    id: 'secret-balanced-day',
    name: 'Renaissance Day',
    description: 'Complete sessions in 4 different pillars in a single day.',
    category: 'secret',
    rarity: 'legendary',
    target: 4,
    secret: true,
    artworkKey: 'star',
    reward: { xp: 150, petals: 60, tokens: 2 },
  },
  {
    id: 'first-commit',
    name: 'First Commit',
    description: 'Log your first GitHub commit or coding session.',
    category: 'career',
    rarity: 'common',
    target: 1,
    artworkKey: 'spark',
    reward: { xp: 30, petals: 15 },
  },
  {
    id: 'chess-beginner',
    name: 'Chess Beginner',
    description: 'Reach 1000 Rapid rating in Chess.',
    category: 'chess',
    rarity: 'rare',
    target: 1000,
    artworkKey: 'knight',
    reward: { xp: 75, petals: 30, tokens: 1 },
  },
  {
    id: 'typist-50',
    name: 'Typist',
    description: 'Reach 50 WPM in a Typing Practice session.',
    category: 'education',
    rarity: 'rare',
    target: 50,
    artworkKey: 'spark',
    reward: { xp: 50, petals: 25, tokens: 1 },
  },
  {
    id: 'consistent-learner-30',
    name: 'Consistent Learner',
    description: 'Study or stay active for 30 consecutive days.',
    category: 'consistency',
    rarity: 'epic',
    target: 30,
    artworkKey: 'crown',
    reward: { xp: 200, petals: 80, tokens: 2 },
  },
  {
    id: 'fitness-starter-30',
    name: 'Fitness Starter',
    description: 'Complete 30 workouts.',
    category: 'fitness',
    rarity: 'epic',
    target: 30,
    artworkKey: 'shield',
    reward: { xp: 150, petals: 60, tokens: 2 },
  },
];

export interface AchievementEvalContext {
  profile: UserProfile;
  habits: Habit[];
  habitLogs: HabitLog[];
  tasks: DailyTask[];
  goals: Goal[];
  daySummaries: DaySummary[];
  snapshot: StreakSnapshot;
  todayKey: string;
  projects?: CareerProject[];
  courses?: AcademyCourse[];
  journalEntries?: JournalEntry[];
  fitnessWorkouts?: FitnessWorkout[];
}

export function evaluateAchievementProgress(
  ctx: AchievementEvalContext
): Map<string, number> {
  const habitById = new Map(ctx.habits.map((h) => [h.id, h]));
  const activeLogs = ctx.habitLogs.filter((l) => l.level !== 'none');
  const completedTasks = ctx.tasks.filter((t) => t.completed);

  const countByPillars = (pillars: string[]): number => {
    const logCount = activeLogs.filter((l) => {
      const h = habitById.get(l.habitId);
      return h && pillars.includes(h.pillar);
    }).length;
    const taskCount = completedTasks.filter((t) => pillars.includes(t.pillar)).length;
    return logCount + taskCount;
  };

  const completedMilestones = ctx.goals.reduce(
    (acc, g) => acc + g.milestones.filter((m) => m.completed).length,
    0
  );

  // Max distinct pillars completed in any single day
  const pillarsPerDay = new Map<string, Set<string>>();
  for (const l of activeLogs) {
    const h = habitById.get(l.habitId);
    if (!h) continue;
    if (!pillarsPerDay.has(l.date)) pillarsPerDay.set(l.date, new Set());
    pillarsPerDay.get(l.date)!.add(h.pillar);
  }
  for (const t of completedTasks) {
    if (!pillarsPerDay.has(t.date)) pillarsPerDay.set(t.date, new Set());
    pillarsPerDay.get(t.date)!.add(t.pillar);
  }
  let maxPillarsOneDay = 0;
  for (const set of pillarsPerDay.values()) {
    if (set.size > maxPillarsOneDay) maxPillarsOneDay = set.size;
  }

  const comebackCount =
    ctx.snapshot.isComebackActive &&
    ctx.daySummaries.some((s) => s.date === ctx.todayKey && (s.status === 'full' || s.status === 'minimum'))
      ? 1
      : 0;

  const completedCourses = (ctx.courses ?? []).filter((c) => Boolean(c.certificateIssuedAt)).length;
  const projectCodingMins = (ctx.projects ?? []).reduce((acc, p) => acc + p.codingMinutes, 0);
  const journalCount = (ctx.journalEntries ?? []).length;
  const workoutCount = (ctx.fitnessWorkouts ?? []).length;

  const progressMap = new Map<string, number>();
  progressMap.set('first-light', ctx.snapshot.activeDaysCount);
  progressMap.set('sapling-week', ctx.snapshot.longestDailyStreak);
  progressMap.set('unstoppable-30', ctx.snapshot.activeDaysCount);
  progressMap.set('century-club', ctx.snapshot.activeDaysCount);
  progressMap.set('half-year-citadel', ctx.snapshot.activeDaysCount);
  progressMap.set('year-of-growth', ctx.snapshot.activeDaysCount);
  progressMap.set('habit-spark', activeLogs.length);
  progressMap.set('minimum-master', ctx.snapshot.minimumDaysCount);
  progressMap.set('code-apprentice', countByPillars(['career']));
  progressMap.set('backend-builder', countByPillars(['career']));
  progressMap.set('iron-foundation', countByPillars(['fitness']) + workoutCount);
  progressMap.set('athletic-rhythm', countByPillars(['fitness']) + workoutCount);
  progressMap.set('tactical-eye', countByPillars(['chess']));
  progressMap.set(
    'elo-climber',
    Math.max(0, ctx.profile.chessRatingCurrent - ctx.profile.chessRatingStart)
  );
  progressMap.set('polymath-initiate', countByPillars(['mathematics', 'science', 'english']));
  progressMap.set('academy-graduate', completedCourses);
  progressMap.set('deep-coder', projectCodingMins);
  progressMap.set('reflective-mind', journalCount);
  progressMap.set('knowledge-seeker', countByPillars(['knowledge']));
  progressMap.set('milestone-hunter', completedMilestones);
  progressMap.set('phoenix-return', comebackCount);
  progressMap.set('secret-shield-guardian', ctx.profile.shieldsUsedDates.length > 0 ? 1 : 0);
  progressMap.set('secret-balanced-day', maxPillarsOneDay);
  progressMap.set('first-commit', countByPillars(['career']) + (projectCodingMins > 0 ? 1 : 0));
  progressMap.set('chess-beginner', ctx.profile.chessRatingCurrent);
  progressMap.set('typist-50', 0);
  progressMap.set('consistent-learner-30', ctx.snapshot.longestDailyStreak);
  progressMap.set('fitness-starter-30', workoutCount);

  return progressMap;
}

export function findNewlyUnlockedAchievements(
  ctx: AchievementEvalContext,
  existingRecords: AchievementUnlockRecord[]
): AchievementDefinition[] {
  const alreadyUnlocked = new Set(existingRecords.map((r) => r.id));
  const progressMap = evaluateAchievementProgress(ctx);

  const newlyUnlocked: AchievementDefinition[] = [];
  for (const def of ACHIEVEMENTS) {
    if (alreadyUnlocked.has(def.id)) continue;
    const progress = progressMap.get(def.id) ?? 0;
    if (progress >= def.target) {
      newlyUnlocked.push(def);
    }
  }
  return newlyUnlocked;
}
