import type { PillarId, PillarMeta, ThemeId } from '../types/lifeOs';

export const PILLARS: PillarMeta[] = [
  {
    id: 'career',
    name: 'Career',
    subtitle: 'Engineering & craft',
    accentColor: '#244B3A',
  },
  {
    id: 'fitness',
    name: 'Fitness',
    subtitle: 'Strength & vitality',
    accentColor: '#B85D43',
  },
  {
    id: 'chess',
    name: 'Chess',
    subtitle: 'Tactics & rating',
    accentColor: '#A6822A',
  },
  {
    id: 'english',
    name: 'English',
    subtitle: 'Expression & fluency',
    accentColor: '#6B5A9E',
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    subtitle: 'Logic & analysis',
    accentColor: '#6B5A9E',
  },
  {
    id: 'science',
    name: 'Science',
    subtitle: 'Physics & cosmos',
    accentColor: '#2C6E63',
  },
  {
    id: 'knowledge',
    name: 'Reading',
    subtitle: 'Books & ideas',
    accentColor: '#B85D43',
  },
  {
    id: 'personal-growth',
    name: 'Growth',
    subtitle: 'Discipline & calm',
    accentColor: '#244B3A',
  },
];

export const PILLAR_MAP: Record<PillarId, PillarMeta> = Object.fromEntries(
  PILLARS.map((p) => [p.id, p])
) as Record<PillarId, PillarMeta>;

export const PILLAR_SURFACE_TOKENS: Record<
  PillarId,
  { bg: string; ink: string }
> = {
  career: { bg: 'var(--tint-sage)', ink: 'var(--ink-on-tint)' },
  fitness: { bg: 'var(--tint-terracotta)', ink: 'var(--ink-on-tint)' },
  chess: { bg: 'var(--tint-butter)', ink: 'var(--ink-on-tint)' },
  english: { bg: 'var(--tint-lavender)', ink: 'var(--ink-on-tint)' },
  mathematics: { bg: 'var(--tint-lavender)', ink: 'var(--ink-on-tint)' },
  science: { bg: 'var(--tint-sage)', ink: 'var(--ink-on-tint)' },
  knowledge: { bg: 'var(--tint-terracotta)', ink: 'var(--ink-on-tint)' },
  'personal-growth': { bg: 'var(--tint-butter)', ink: 'var(--ink-on-tint)' },
};

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  description: string;
  previewBg: string;
  previewAccent: string;
  unlockByDefault: boolean;
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'aurora-garden',
    name: 'Aurora Garden',
    description: 'Warm cream, forest green & botanical tints',
    previewBg: '#F5F0E6',
    previewAccent: '#244B3A',
    unlockByDefault: true,
  },
  {
    id: 'midnight',
    name: 'Forest Night (Dark)',
    description: 'Deep evening navy & calm sky',
    previewBg: '#0b1120',
    previewAccent: '#38bdf8',
    unlockByDefault: true,
  },
  {
    id: 'minimal',
    name: 'Paper Minimal',
    description: 'Crisp white & ink clarity',
    previewBg: '#f8fafc',
    previewAccent: '#244B3A',
    unlockByDefault: true,
  },
  {
    id: 'forest',
    name: 'Deep Moss (Dark)',
    description: 'Rich evergreen & sage',
    previewBg: '#071712',
    previewAccent: '#34d399',
    unlockByDefault: true,
  },
  {
    id: 'aurora',
    name: 'Twilight Indigo',
    description: 'Deep navy & violet dusk',
    previewBg: '#080d1a',
    previewAccent: '#6366f1',
    unlockByDefault: true,
  },
  {
    id: 'sakura',
    name: 'Sakura',
    description: 'Blossom pink & twilight plum',
    previewBg: '#1f1021',
    previewAccent: '#f472b6',
    unlockByDefault: false,
  },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Deep trench & turquoise tide',
    previewBg: '#071b26',
    previewAccent: '#22d3ee',
    unlockByDefault: false,
  },
  {
    id: 'solar',
    name: 'Solar',
    description: 'Warm amber & sunlit obsidian',
    previewBg: '#1a1408',
    previewAccent: '#fbbf24',
    unlockByDefault: false,
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    description: 'Neon magenta & electric cyan',
    previewBg: '#0b0816',
    previewAccent: '#e879f9',
    unlockByDefault: false,
  },
];
