import type { PillarId } from '../types/lifeOs';

export interface PlanBlock { id: string; title: string; pillar: PillarId; minutes: number }

/** The user's own daily commitments (365 plan). */
export const DAILY_BLOCKS: PlanBlock[] = [
  { id: 'java', title: 'Java / Backend development', pillar: 'career', minutes: 300 },
  { id: 'train', title: 'Physical training', pillar: 'fitness', minutes: 60 },
  { id: 'chess', title: 'Chess practice', pillar: 'chess', minutes: 30 },
  { id: 'math', title: 'Mathematics', pillar: 'mathematics', minutes: 30 },
  { id: 'english', title: 'English practice', pillar: 'english', minutes: 30 },
  { id: 'physics', title: 'Physics / Astronomy', pillar: 'science', minutes: 30 },
  { id: 'gk', title: 'History / Psychology / Economics', pillar: 'knowledge', minutes: 30 },
  { id: 'reading', title: 'Reading', pillar: 'personal-growth', minutes: 30 },
];

export const PHASES = [
  { from: 1, to: 30, goal: 'Establish habits and measure baseline' },
  { from: 31, to: 90, goal: 'Build consistency and strengthen fundamentals' },
  { from: 91, to: 180, goal: 'Develop professional skills and projects' },
  { from: 181, to: 270, goal: 'Become job-ready and intensify applications' },
  { from: 271, to: 365, goal: 'Secure employment and build independence' },
];

export const phaseFor = (day: number) => {
  const i = PHASES.findIndex((p) => day >= p.from && day <= p.to);
  return { n: i + 1, ...PHASES[Math.max(0, i)] };
};
