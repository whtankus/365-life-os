export type PillarId =
  | 'career'
  | 'fitness'
  | 'chess'
  | 'english'
  | 'mathematics'
  | 'science'
  | 'knowledge'
  | 'personal-growth';

export type HabitType =
  | 'yes-no'
  | 'duration'
  | 'quantity'
  | 'frequency'
  | 'numeric'
  | 'progress'
  | 'avoidance';

export type HabitStatus = 'active' | 'paused' | 'archived';

export type CompletionLevel = 'none' | 'minimum' | 'full';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type WorkspaceId =
  | 'home'
  | 'learn'
  | 'analytics'
  | 'goals'
  | 'achievements'
  | 'profile';

export type DataProvenance = 'auto-api' | 'import' | 'manual' | 'local' | 'unavailable';

export type IntegrationId =
  // Coding & Development
  | 'github'
  | 'gitlab'
  | 'leetcode'
  | 'hackerrank'
  | 'codeforces'
  | 'stackoverflow'
  | 'replit'
  // Typing & Learning
  | 'edclub'
  | 'typingcom'
  | 'monkeytype'
  | 'keybr'
  | 'duolingo'
  | 'khan-academy'
  | 'coursera'
  | 'udemy'
  | 'freecodecamp'
  | 'codecademy'
  | 'brilliant'
  // Chess & Gaming
  | 'chess'
  | 'lichess'
  | 'steam'
  // Productivity & Communication
  | 'google-calendar'
  | 'google-drive'
  | 'notion'
  | 'todoist'
  | 'onedrive'
  | 'google-tasks'
  | 'trello'
  // Health & Media
  | 'health-fit'
  | 'youtube'
  | 'spotify';

export interface ExternalIntegration {
  id: IntegrationId;
  name: string;
  category: 'coding' | 'gaming' | 'calendar' | 'learning' | 'typing' | 'fitness' | 'productivity' | 'media';
  sourceType: DataProvenance;
  connected: boolean;
  username?: string;
  profileUrl?: string;
  autoSync?: boolean;
  lastSyncedAt?: string;
  metrics: Record<string, string | number>;
  note?: string;
}

export interface SyncHistoryRecord {
  id: string;
  integrationId: IntegrationId;
  integrationName: string;
  sourceType: DataProvenance;
  status: 'success' | 'error';
  summary: string;
  syncedAt: string;
}

export type FileCategory =
  | 'Programming'
  | 'Java and Spring Boot'
  | 'Mathematics'
  | 'Physics'
  | 'Astronomy'
  | 'Chess'
  | 'English'
  | 'Personal documents'
  | 'Business'
  | 'Research'
  | 'Other';

export interface FileFolder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
}

export interface StoredFileRecord {
  id: string;
  name: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  folderId: string | null;
  category: FileCategory;
  suggestedCategory: FileCategory;
  tags: string[];
  favorite: boolean;
  textContent?: string;
  dataUrl?: string;
  linkedCourseId?: string;
  linkedGoalId?: string;
  linkedProjectId?: string;
  notes?: string;
  bookmarks?: number[];
  lastOpenedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TypingSession {
  id: string;
  date: string;
  mode: 'lesson' | 'timed' | 'challenge';
  lessonTitle: string;
  durationSeconds: number;
  wpm: number;
  cpm: number;
  accuracy: number;
  mistakes: number;
  keyStats: Record<string, { total: number; errors: number }>;
  createdAt: string;
}

export type WallpaperId = 'none' | 'botanical-dots' | 'grid-lines' | 'warm-waves';

export type HomeWidgetId =
  | 'progress'
  | 'schedule'
  | 'focus'
  | 'pillars'
  | 'world'
  | 'achievements';

export interface ProjectMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface CareerProject {
  id: string;
  title: string;
  description: string;
  status: 'in-progress' | 'todo' | 'completed' | 'archived';
  techStack: string[];
  githubUrl?: string;
  deadline?: string;
  codingMinutes: number;
  milestones: ProjectMilestone[];
  createdAt: string;
}

export type KnowledgeKind = 'note' | 'book' | 'course' | 'flashcard';

export type KnowledgeCategory =
  | 'mathematics'
  | 'science'
  | 'astronomy'
  | 'history'
  | 'psychology'
  | 'economics'
  | 'programming'
  | 'english';

export interface KnowledgeItem {
  id: string;
  kind: KnowledgeKind;
  category: KnowledgeCategory;
  title: string;
  content: string;
  answer?: string; // for flashcards
  tags: string[];
  progressPct: number;
  minutesStudied: number;
  nextReviewDate?: string;
  createdAt: string;
}

export interface FocusSessionRecord {
  id: string;
  date: string;
  goalLabel: string;
  durationMinutes: number;
  breakMinutes: number;
  completed: boolean;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  type: 'daily' | 'weekly';
  title: string;
  accomplished: string;
  learned: string;
  gratitude: string;
  improveTomorrow: string;
  mood?: 'calm' | 'focused' | 'energized' | 'tired' | 'grateful';
  energy?: number; // 1-5
  tags: string[];
  createdAt: string;
}

export interface WellnessLog {
  date: string; // primary key YYYY-MM-DD
  sleepHours: number;
  waterGlasses: number;
  workoutMinutes: number;
  workoutType: string;
  notes: string;
}

export interface OsNotificationPlaceholder {
  _unused?: never;
}

export type ThemeId =
  | 'aurora-garden'
  | 'midnight'
  | 'minimal'
  | 'forest'
  | 'aurora'
  | 'sakura'
  | 'ocean'
  | 'solar'
  | 'cyberpunk';

export type AnimationIntensity = 'full' | 'subtle' | 'none';

export type AchievementCategory =
  | 'career'
  | 'coding'
  | 'education'
  | 'fitness'
  | 'chess'
  | 'reading'
  | 'creativity'
  | 'habits'
  | 'consistency'
  | 'personal-growth'
  | 'comebacks'
  | 'secret';

export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface AchievementReward {
  xp: number;
  petals: number;
  tokens?: number;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  target: number;
  secret?: boolean;
  artworkKey: string;
  reward: AchievementReward;
}

export interface AchievementUnlockRecord {
  id: string; // matches AchievementDefinition.id
  unlockedAt: string; // ISO timestamp
  progress: number;
}

export type XpSourceType =
  | 'habit'
  | 'task'
  | 'milestone'
  | 'achievement'
  | 'daily-challenge'
  | 'weekly-challenge'
  | 'comeback';

export interface XpTransaction {
  id: string;
  sourceKey: string; // unique idempotency key per event
  sourceType: XpSourceType;
  label: string;
  xpDelta: number;
  petalsDelta: number;
  tokensDelta: number;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export type ShopCategory =
  | 'theme'
  | 'frame'
  | 'avatar'
  | 'background'
  | 'celebration'
  | 'world-decoration'
  | 'icon-pack';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: ShopCategory;
  rarity: AchievementRarity;
  costPetals: number;
  costTokens?: number;
  value: string; // e.g. themeId, frame style, decoration id
}

export interface InventoryItem {
  itemId: string;
  purchasedAt: string;
  costPetals: number;
  costTokens: number;
}

export interface PillarMeta {
  id: PillarId;
  name: string;
  subtitle: string;
  accentColor: string;
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  pillar: PillarId;
  type: HabitType;
  status: HabitStatus;
  difficulty: Difficulty;
  normalTarget: string;
  normalMinutes: number;
  minimumTarget: string;
  minimumMinutes: number;
  xpFull: number;
  xpMinimum: number;
  scheduleDays: number[]; // 0 (Sun) - 6 (Sat)
  reminderTime?: string;
  createdAt: string;
  goalId?: string;
}

export interface HabitLog {
  id: string; // `${habitId}_${date}`
  habitId: string;
  date: string; // YYYY-MM-DD
  level: CompletionLevel;
  minutesSpent: number;
  note?: string;
  xpAwarded: number;
  updatedAt: string;
}

export interface DailyTask {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  pillar: PillarId;
  priority: 'low' | 'medium' | 'high';
  estimatedMinutes: number;
  actualMinutes: number;
  completed: boolean;
  xpAwarded: number;
  goalId?: string;
  createdAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  pillar: PillarId;
  priority: 'low' | 'medium' | 'high';
  startDate: string;
  targetDate: string;
  measurableTarget: string;
  milestones: GoalMilestone[];
  createdAt: string;
}

export interface DaySummary {
  date: string; // YYYY-MM-DD
  status: 'empty' | 'minimum' | 'full' | 'shielded';
  xpEarned: number;
  productiveMinutes: number;
  habitsCompleted: number;
  tasksCompleted: number;
}

export interface OsNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export type AppUsageCategory =
  | 'Social'
  | 'Games'
  | 'Entertainment'
  | 'Productivity'
  | 'Education'
  | 'Communication'
  | 'Utilities'
  | 'Other';

export interface AppUsageEntry {
  appName: string;
  category: AppUsageCategory;
  minutes: number;
  launches: number;
  longestSessionMinutes: number;
}

export interface DigitalWellbeingLog {
  date: string; // primary key YYYY-MM-DD
  source: 'manual' | 'android-usage-stats';
  totalMinutes: number;
  unlockCount: number;
  firstUnlockTime?: string; // HH:mm
  lastActivityTime?: string; // HH:mm
  dailyLimitMinutes: number;
  apps: AppUsageEntry[];
  hourlyMinutes?: number[];
  hourlyUnlocks?: number[];
  updatedAt: string;
}

export type CalendarEventKind = 'time-block' | 'habit' | 'goal' | 'project' | 'course' | 'fitness' | 'personal';

export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'weekdays';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  kind: CalendarEventKind;
  recurrence: RecurrenceRule;
  reminderMinutesBefore?: number;
  completed: boolean;
  linkedId?: string;
  notes?: string;
  createdAt: string;
}

export type AcademySubject =
  | 'Java'
  | 'Spring Boot'
  | 'SQL'
  | 'DSA'
  | 'OOP'
  | 'Computer Networks'
  | 'Git & GitHub'
  | 'Arithmetic'
  | 'Algebra'
  | 'Geometry'
  | 'Trigonometry'
  | 'Calculus'
  | 'Probability'
  | 'Statistics'
  | 'Mathematics'
  | 'Physics'
  | 'Thermodynamics'
  | 'Quantum Mechanics'
  | 'Relativity'
  | 'Astronomy'
  | 'Cosmology'
  | 'English'
  | 'Writing'
  | 'Speaking'
  | 'Economics'
  | 'Finance'
  | 'Entrepreneurship'
  | 'Psychology'
  | 'Critical Thinking'
  | 'History'
  | 'Archaeology'
  | 'Other';

export interface CourseLesson {
  id: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
  videoUrl?: string;
  readingSummary?: string;
  bookmarked?: boolean;
  notes?: string;
  quizQuestion?: string;
  quizAnswer?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export interface AcademyCourse {
  id: string;
  title: string;
  subject: AcademySubject;
  description: string;
  externalUrl?: string;
  studyMinutes: number;
  modules: CourseModule[];
  certificateIssuedAt?: string;
  createdAt: string;
}

export type FitnessCategory =
  | 'Strength'
  | 'Mobility'
  | 'Flexibility'
  | 'Calisthenics'
  | 'Cardio'
  | 'Balance';

export interface WorkoutExerciseLog {
  name: string;
  category: FitnessCategory;
  sets: number;
  reps: string;
  durationMinutes: number;
  restSeconds: number;
}

export interface FitnessWorkout {
  id: string;
  date: string;
  title: string;
  category: FitnessCategory;
  totalMinutes: number;
  exercises: WorkoutExerciseLog[];
  completed: boolean;
  createdAt: string;
}

export interface BodyBenchmark {
  id: string;
  date: string;
  weightKg?: number;
  pushUpsMax?: number;
  pullUpsMax?: number;
  squatsMax?: number;
  plankSeconds?: number;
  notes?: string;
  createdAt: string;
}

export type OnboardingTrackId = 'builder' | 'student' | 'wellness' | 'creator' | 'custom';

export interface DevicePermissionsState {
  notifications: 'granted' | 'denied' | 'default' | 'unsupported';
  persistentStorage: boolean;
  wakeLock: boolean;
  phoneUsage: 'granted' | 'prompt' | 'unavailable';
  calendarSync: boolean;
  notesSync: boolean;
  clockReminders: boolean;
  lastSyncedAt?: string;
}

export interface UserProfile {
  id: string; // 'default'
  lifeId: string; // e.g. LIFE-7K29X4
  username: string;
  track?: OnboardingTrackId;
  dailyReminderTime?: string;
  devicePermissions?: DevicePermissionsState;
  journeyStartDate: string; // YYYY-MM-DD
  theme: ThemeId;
  reducedMotion: boolean;
  weeklyCommitmentDays: number;
  shieldsEarned: number;
  shieldsUsedDates: string[];
  totalXp: number;
  chessRatingStart: number;
  chessRatingCurrent: number;
  chessRatingTarget: number;
  // Phase 2 Gamification fields
  petals: number;
  tokens: number;
  equippedFrame: string;
  equippedAvatar: string;
  equippedBackground: string;
  equippedCelebration: string;
  equippedIconPack: string;
  equippedWorldDecorations: string[];
  soundEnabled: boolean;
  animationIntensity: AnimationIntensity;
  dailyChallengeClaimedDates?: string[];
  weeklyChallengeClaimedWeeks?: string[];
  // 2.0 OS Preferences & Career Trackers
  sidebarCollapsed?: boolean;
  density?: 'comfortable' | 'compact';
  wallpaper?: WallpaperId;
  customAccentColor?: string;
  widgetOrder?: HomeWidgetId[];
  hiddenWidgets?: HomeWidgetId[];
  hiddenWorkspaces?: WorkspaceId[];
  onboarded?: boolean;
  fxGlass?: boolean;
  fxAmbient?: boolean;
  fxHaptics?: boolean;
  javaProgressPct?: number;
  springBootProgressPct?: number;
  dailyStudyTargetMinutes?: number;
}

export interface StreakSnapshot {
  dailyStreak: number;
  longestDailyStreak: number;
  weeklyConsistentWeeks: number;
  availableShields: number;
  activeDaysCount: number;
  minimumDaysCount: number;
  fullDaysCount: number;
  isComebackActive: boolean;
  daysSinceLastActive: number;
}

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface CelebrationEvent {
  id: string;
  kind: 'level-up' | 'achievement' | 'streak' | 'world-evolution' | 'comeback';
  title: string;
  subtitle: string;
  xpBonus?: number;
  petalsBonus?: number;
  rarity?: AchievementRarity;
  artworkKey?: string;
}
