import type {
  CalendarEvent,
  CareerProject,
  DailyTask,
  Goal,
  Habit,
  OnboardingTrackId,
  WorkspaceId,
} from '../types/lifeOs';
import { db } from '../db/database';
import { XP_CONFIG } from '../engine/rewards';
import { addDays, toDateKey } from '../utils/date';

export interface TrackPresetInfo {
  id: OnboardingTrackId;
  title: string;
  subtitle: string;
  hiddenWorkspaces: WorkspaceId[];
}

export const ONBOARDING_TRACKS: TrackPresetInfo[] = [
  {
    id: 'builder',
    title: 'Builder & Developer',
    subtitle: 'Coding projects, deep work, fitness, and steady growth',
    hiddenWorkspaces: [],
  },
  {
    id: 'student',
    title: 'Student & Learner',
    subtitle: 'Courses, flashcards, study blocks, and daily habits',
    hiddenWorkspaces: [],
  },
  {
    id: 'wellness',
    title: 'Fitness & Balance',
    subtitle: 'Workouts, sleep, journaling, and mindful routines',
    hiddenWorkspaces: [],
  },
  {
    id: 'creator',
    title: 'Creator & Maker',
    subtitle: 'Daily creation, writing, learning, and energy management',
    hiddenWorkspaces: [],
  },
  {
    id: 'custom',
    title: 'Clean Slate',
    subtitle: 'Start completely empty and add your own goals & habits',
    hiddenWorkspaces: [],
  },
];

function buildTrackData(track: OnboardingTrackId, today: string): {
  goals: Goal[];
  habits: Habit[];
  tasks: DailyTask[];
  projects: CareerProject[];
  events: CalendarEvent[];
} {
  const now = new Date().toISOString();

  if (track === 'custom') {
    return { goals: [], habits: [], tasks: [], projects: [], events: [] };
  }

  if (track === 'student') {
    return {
      goals: [
        {
          id: 'goal-study-1',
          title: 'Master Core Subjects & Exams',
          description: 'Build a daily study rhythm with active recall and practice problems.',
          pillar: 'knowledge',
          priority: 'high',
          startDate: today,
          targetDate: addDays(today, 90),
          measurableTarget: '90 days of consistent study & 100+ flashcards mastered',
          milestones: [
            { id: 'sm1', title: 'Complete first module', completed: false },
            { id: 'sm2', title: 'Review 50 flashcards', completed: false },
            { id: 'sm3', title: 'Finish practice exam', completed: false },
          ],
          createdAt: now,
        },
      ],
      habits: [
        {
          id: 'habit-study',
          title: 'Focused Study Block',
          description: 'Distraction-free reading, notes, and problem solving.',
          pillar: 'knowledge',
          type: 'duration',
          status: 'active',
          difficulty: 'hard',
          normalTarget: '60 mins study',
          normalMinutes: 60,
          minimumTarget: '15 mins review',
          minimumMinutes: 15,
          xpFull: XP_CONFIG.habit.hard.full,
          xpMinimum: XP_CONFIG.habit.hard.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
          goalId: 'goal-study-1',
        },
        {
          id: 'habit-math',
          title: 'Practice Problems',
          description: 'Daily math, science, or analytical exercises.',
          pillar: 'mathematics',
          type: 'duration',
          status: 'active',
          difficulty: 'medium',
          normalTarget: '30 mins practice',
          normalMinutes: 30,
          minimumTarget: '10 mins practice',
          minimumMinutes: 10,
          xpFull: XP_CONFIG.habit.medium.full,
          xpMinimum: XP_CONFIG.habit.medium.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
        },
        {
          id: 'habit-move',
          title: 'Daily Movement',
          description: 'Walk, stretch, or workout to keep energy high.',
          pillar: 'fitness',
          type: 'duration',
          status: 'active',
          difficulty: 'easy',
          normalTarget: '30 mins activity',
          normalMinutes: 30,
          minimumTarget: '10 mins walk',
          minimumMinutes: 10,
          xpFull: XP_CONFIG.habit.easy.full,
          xpMinimum: XP_CONFIG.habit.easy.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
        },
      ],
      tasks: [
        {
          id: `task-${Date.now()}-1`,
          title: 'Review today’s study notes & create 5 flashcards',
          date: today,
          pillar: 'knowledge',
          priority: 'high',
          estimatedMinutes: 30,
          actualMinutes: 0,
          completed: false,
          xpAwarded: 0,
          goalId: 'goal-study-1',
          createdAt: now,
        },
        {
          id: `task-${Date.now()}-2`,
          title: 'Complete one Academy lesson',
          date: today,
          pillar: 'science',
          priority: 'medium',
          estimatedMinutes: 25,
          actualMinutes: 0,
          completed: false,
          xpAwarded: 0,
          createdAt: now,
        },
      ],
      projects: [],
      events: [
        {
          id: `ev-${Date.now()}-1`,
          title: 'Weekly Study Review',
          date: addDays(today, 6),
          startTime: '18:00',
          endTime: '18:45',
          kind: 'time-block',
          recurrence: 'weekly',
          completed: false,
          createdAt: now,
        },
      ],
    };
  }

  if (track === 'wellness') {
    return {
      goals: [
        {
          id: 'goal-well-1',
          title: '90-Day Energy & Fitness Reset',
          description: 'Build sustainable sleep, movement, and mindfulness habits.',
          pillar: 'fitness',
          priority: 'high',
          startDate: today,
          targetDate: addDays(today, 90),
          measurableTarget: '5 workouts/week & 7.5h+ sleep average',
          milestones: [
            { id: 'wm1', title: 'Complete 7-day movement streak', completed: false },
            { id: 'wm2', title: 'Log 14 wellness check-ins', completed: false },
            { id: 'wm3', title: 'Hit 30 active days', completed: false },
          ],
          createdAt: now,
        },
      ],
      habits: [
        {
          id: 'habit-workout',
          title: 'Strength & Mobility',
          description: 'Full-body training, stretching, or cardio.',
          pillar: 'fitness',
          type: 'duration',
          status: 'active',
          difficulty: 'medium',
          normalTarget: '45 mins workout',
          normalMinutes: 45,
          minimumTarget: '10 mins stretch',
          minimumMinutes: 10,
          xpFull: XP_CONFIG.habit.medium.full,
          xpMinimum: XP_CONFIG.habit.medium.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
          goalId: 'goal-well-1',
        },
        {
          id: 'habit-mind',
          title: 'Evening Reflection & Wind-Down',
          description: 'Screen-free wind-down and 3-minute journal check-in.',
          pillar: 'personal-growth',
          type: 'duration',
          status: 'active',
          difficulty: 'easy',
          normalTarget: '15 mins reflection',
          normalMinutes: 15,
          minimumTarget: '3 mins check-in',
          minimumMinutes: 3,
          xpFull: XP_CONFIG.habit.easy.full,
          xpMinimum: XP_CONFIG.habit.easy.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
        },
        {
          id: 'habit-read-well',
          title: 'Mindful Reading',
          description: 'Read 15 pages before bed instead of scrolling.',
          pillar: 'knowledge',
          type: 'quantity',
          status: 'active',
          difficulty: 'easy',
          normalTarget: '15 pages',
          normalMinutes: 20,
          minimumTarget: '5 pages',
          minimumMinutes: 8,
          xpFull: XP_CONFIG.habit.easy.full,
          xpMinimum: XP_CONFIG.habit.easy.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
        },
      ],
      tasks: [
        {
          id: `task-${Date.now()}-1`,
          title: 'Log today’s sleep, mood & hydration in Wellness',
          date: today,
          pillar: 'fitness',
          priority: 'high',
          estimatedMinutes: 10,
          actualMinutes: 0,
          completed: false,
          xpAwarded: 0,
          goalId: 'goal-well-1',
          createdAt: now,
        },
        {
          id: `task-${Date.now()}-2`,
          title: '20-minute outdoor walk or mobility session',
          date: today,
          pillar: 'fitness',
          priority: 'medium',
          estimatedMinutes: 20,
          actualMinutes: 0,
          completed: false,
          xpAwarded: 0,
          createdAt: now,
        },
      ],
      projects: [],
      events: [],
    };
  }

  if (track === 'creator') {
    return {
      goals: [
        {
          id: 'goal-create-1',
          title: 'Ship Creative Work Consistently',
          description: 'Publish weekly projects, essays, or videos without burnout.',
          pillar: 'career',
          priority: 'high',
          startDate: today,
          targetDate: addDays(today, 180),
          measurableTarget: '24 shipped pieces in 6 months',
          milestones: [
            { id: 'cm1', title: 'Ship first creation', completed: false },
            { id: 'cm2', title: 'Reach 10-day creative streak', completed: false },
            { id: 'cm3', title: 'Publish 12 pieces', completed: false },
          ],
          createdAt: now,
        },
      ],
      habits: [
        {
          id: 'habit-create',
          title: 'Deep Creation Block',
          description: 'Draft, design, edit, or build your main project.',
          pillar: 'career',
          type: 'duration',
          status: 'active',
          difficulty: 'hard',
          normalTarget: '90 mins creating',
          normalMinutes: 90,
          minimumTarget: '20 mins draft',
          minimumMinutes: 20,
          xpFull: XP_CONFIG.habit.hard.full,
          xpMinimum: XP_CONFIG.habit.hard.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
          goalId: 'goal-create-1',
        },
        {
          id: 'habit-write',
          title: 'Idea Capture & Writing',
          description: 'Write notes, scripts, or journal prompts.',
          pillar: 'english',
          type: 'duration',
          status: 'active',
          difficulty: 'easy',
          normalTarget: '25 mins writing',
          normalMinutes: 25,
          minimumTarget: '5 mins outline',
          minimumMinutes: 5,
          xpFull: XP_CONFIG.habit.easy.full,
          xpMinimum: XP_CONFIG.habit.easy.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
        },
        {
          id: 'habit-move-c',
          title: 'Walk & Recharge',
          description: 'Step away from screens to clear your head.',
          pillar: 'fitness',
          type: 'duration',
          status: 'active',
          difficulty: 'easy',
          normalTarget: '30 mins walk',
          normalMinutes: 30,
          minimumTarget: '10 mins stretch',
          minimumMinutes: 10,
          xpFull: XP_CONFIG.habit.easy.full,
          xpMinimum: XP_CONFIG.habit.easy.minimum,
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
          createdAt: now,
        },
      ],
      tasks: [
        {
          id: `task-${Date.now()}-1`,
          title: 'Outline this week’s flagship piece',
          date: today,
          pillar: 'career',
          priority: 'high',
          estimatedMinutes: 40,
          actualMinutes: 0,
          completed: false,
          xpAwarded: 0,
          goalId: 'goal-create-1',
          createdAt: now,
        },
      ],
      projects: [
        {
          id: 'proj-create-1',
          title: 'Flagship Portfolio / Channel Launch',
          description: 'Plan, produce, and ship your core creative showcase.',
          status: 'in-progress',
          techStack: ['Writing', 'Design', 'Publishing'],
          codingMinutes: 0,
          milestones: [
            { id: 'pm1', title: 'Define core theme & audience', completed: false },
            { id: 'pm2', title: 'Publish first 3 pieces', completed: false },
          ],
          createdAt: now,
        },
      ],
      events: [],
    };
  }

  // Default: 'builder'
  return {
    goals: [
      {
        id: 'goal-builder-1',
        title: 'Ship High-Impact Engineering Projects',
        description: 'Build production-grade software, sharpen problem-solving, and stay consistent.',
        pillar: 'career',
        priority: 'high',
        startDate: today,
        targetDate: addDays(today, 364),
        measurableTarget: '5 shipped projects & 300+ deep-work hours',
        milestones: [
          { id: 'bm1', title: 'Core architecture & setup', completed: false },
          { id: 'bm2', title: 'Data Structures & Algorithms', completed: false },
          { id: 'bm3', title: 'API & database design', completed: false },
          { id: 'bm4', title: 'Deploy to production', completed: false },
        ],
        createdAt: now,
      },
    ],
    habits: [
      {
        id: 'habit-code',
        title: 'Deep Coding Session',
        description: 'Build projects, practice algorithms, or ship features.',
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
        createdAt: now,
        goalId: 'goal-builder-1',
      },
      {
        id: 'habit-fitness',
        title: 'Strength & Mobility Training',
        description: 'Calisthenics, strength, and core stability.',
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
        createdAt: now,
      },
      {
        id: 'habit-reading',
        title: 'Focused Reading',
        description: 'Engineering, science, or personal growth books.',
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
        createdAt: now,
      },
    ],
    tasks: [
      {
        id: `task-${Date.now()}-1`,
        title: 'Complete today’s primary build milestone',
        date: today,
        pillar: 'career',
        priority: 'high',
        estimatedMinutes: 45,
        actualMinutes: 0,
        completed: false,
        xpAwarded: 0,
        goalId: 'goal-builder-1',
        createdAt: now,
      },
      {
        id: `task-${Date.now()}-2`,
        title: '20-minute mobility or walk',
        date: today,
        pillar: 'fitness',
        priority: 'medium',
        estimatedMinutes: 20,
        actualMinutes: 0,
        completed: false,
        xpAwarded: 0,
        createdAt: now,
      },
    ],
    projects: [
      {
        id: 'proj-builder-1',
        title: 'Core Portfolio Project',
        description: 'Design, build, test, and deploy a flagship application.',
        status: 'in-progress',
        techStack: ['TypeScript', 'Backend API', 'Database'],
        codingMinutes: 0,
        milestones: [
          { id: 'pm1', title: 'Schema & API endpoints', completed: false },
          { id: 'pm2', title: 'Tests & deployment', completed: false },
        ],
        createdAt: now,
      },
    ],
    events: [],
  };
}

export async function provisionUserWorkspace(opts: {
  username: string;
  track: OnboardingTrackId;
  weeklyCommitmentDays: number;
  dailyReminderTime?: string;
}): Promise<void> {
  const today = toDateKey();
  const trackPreset = ONBOARDING_TRACKS.find((t) => t.id === opts.track) ?? ONBOARDING_TRACKS[0];
  const data = buildTrackData(opts.track, today);

  await db.transaction(
    'rw',
    [db.profile, db.goals, db.habits, db.tasks, db.projects, db.calendarEvents, db.notifications],
    async () => {
      await Promise.all([
        db.goals.clear(),
        db.habits.clear(),
        db.tasks.clear(),
        db.projects.clear(),
      ]);

      if (data.goals.length) await db.goals.bulkPut(data.goals);
      if (data.habits.length) await db.habits.bulkPut(data.habits);
      if (data.tasks.length) await db.tasks.bulkPut(data.tasks);
      if (data.projects.length) await db.projects.bulkPut(data.projects);
      if (data.events.length) await db.calendarEvents.bulkPut(data.events);

      await db.notifications.put({
        id: `welcome-${Date.now()}`,
        title: `Welcome, ${opts.username.trim() || 'Explorer'}!`,
        body: `Your ${trackPreset.title} workspace is ready. Complete any habit or task to start your Day 1 streak.`,
        createdAt: new Date().toISOString(),
        read: false,
      });

      await db.profile.update('default', {
        username: opts.username.trim() || 'Explorer',
        track: opts.track,
        weeklyCommitmentDays: opts.weeklyCommitmentDays,
        dailyReminderTime: opts.dailyReminderTime || '08:30',
        hiddenWorkspaces: trackPreset.hiddenWorkspaces,
        onboarded: true,
      });
    }
  );
}
