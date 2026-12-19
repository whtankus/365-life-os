import type { ShopItem } from '../types/lifeOs';

export const SHOP_ITEMS: ShopItem[] = [
  // Unlockable Themes (no pay-to-win, purely cosmetic)
  {
    id: 'theme-sakura',
    name: 'Sakura Twilight Theme',
    description: 'Blossom pink & plum surface palette.',
    category: 'theme',
    rarity: 'rare',
    costPetals: 40,
    value: 'sakura',
  },
  {
    id: 'theme-ocean',
    name: 'Ocean Trench Theme',
    description: 'Deep ocean blue & turquoise highlights.',
    category: 'theme',
    rarity: 'rare',
    costPetals: 40,
    value: 'ocean',
  },
  {
    id: 'theme-solar',
    name: 'Solar Obsidian Theme',
    description: 'Warm amber gold on dark slate.',
    category: 'theme',
    rarity: 'epic',
    costPetals: 75,
    costTokens: 1,
    value: 'solar',
  },
  {
    id: 'theme-cyberpunk',
    name: 'Cyberpunk Neon Theme',
    description: 'Electric magenta & cyan accents.',
    category: 'theme',
    rarity: 'legendary',
    costPetals: 120,
    costTokens: 2,
    value: 'cyberpunk',
  },

  // Profile Frames
  {
    id: 'frame-emerald',
    name: 'Emerald Ring Frame',
    description: 'Crisp emerald border for your profile avatar.',
    category: 'frame',
    rarity: 'common',
    costPetals: 25,
    value: 'emerald',
  },
  {
    id: 'frame-gold',
    name: 'Solar Laurels Frame',
    description: 'Golden double-ring frame for dedicated builders.',
    category: 'frame',
    rarity: 'epic',
    costPetals: 65,
    costTokens: 1,
    value: 'gold',
  },
  {
    id: 'frame-prism',
    name: 'Aurora Prism Frame',
    description: 'Gradient prism border earned by consistent explorers.',
    category: 'frame',
    rarity: 'legendary',
    costPetals: 110,
    costTokens: 2,
    value: 'prism',
  },

  // Avatar Cosmetics
  {
    id: 'avatar-knight',
    name: 'Grandmaster Knight Crest',
    description: 'Custom SVG chess knight emblem avatar.',
    category: 'avatar',
    rarity: 'rare',
    costPetals: 35,
    value: 'knight',
  },
  {
    id: 'avatar-compass',
    name: 'Voyager Compass Crest',
    description: 'Custom SVG compass emblem avatar.',
    category: 'avatar',
    rarity: 'common',
    costPetals: 20,
    value: 'compass',
  },
  {
    id: 'avatar-phoenix',
    name: 'Phoenix Crest',
    description: 'Symbol of resilience and comebacks.',
    category: 'avatar',
    rarity: 'epic',
    costPetals: 80,
    costTokens: 1,
    value: 'phoenix',
  },

  // Dashboard Backgrounds
  {
    id: 'bg-grid',
    name: 'Blueprint Grid',
    description: 'Subtle architectural coordinate grid.',
    category: 'background',
    rarity: 'common',
    costPetals: 20,
    value: 'grid',
  },
  {
    id: 'bg-starfield',
    name: 'Astral Starfield',
    description: 'Soft ambient starlight backdrop.',
    category: 'background',
    rarity: 'rare',
    costPetals: 50,
    value: 'starfield',
  },

  // Celebration Effects
  {
    id: 'celeb-confetti',
    name: 'Prism Confetti Burst',
    description: 'Multi-hue celebration particles on milestones.',
    category: 'celebration',
    rarity: 'rare',
    costPetals: 30,
    value: 'confetti',
  },
  {
    id: 'celeb-aurora',
    name: 'Aurora Pulse Wave',
    description: 'Luminous radial pulse on level-ups.',
    category: 'celebration',
    rarity: 'epic',
    costPetals: 60,
    value: 'aurora-pulse',
  },

  // Evolution World Decorations
  {
    id: 'world-cherry-grove',
    name: 'Cherry Blossom Grove',
    description: 'Adds blooming sakura trees to your Evolution World.',
    category: 'world-decoration',
    rarity: 'rare',
    costPetals: 45,
    value: 'cherry-grove',
  },
  {
    id: 'world-astral-fountain',
    name: 'Astral Fountain',
    description: 'Adds a glowing monument fountain to your Evolution World.',
    category: 'world-decoration',
    rarity: 'epic',
    costPetals: 85,
    costTokens: 1,
    value: 'astral-fountain',
  },
  {
    id: 'world-lantern-path',
    name: 'Lantern Pathway',
    description: 'Lines your world terrain with warm guiding lanterns.',
    category: 'world-decoration',
    rarity: 'common',
    costPetals: 25,
    value: 'lantern-path',
  },

  // SVG Icon Packs
  {
    id: 'icons-duotone',
    name: 'Duotone Pillar Pack',
    description: 'Enhanced duotone styling for pillar icons.',
    category: 'icon-pack',
    rarity: 'rare',
    costPetals: 40,
    value: 'duotone',
  },
];

export const SHOP_ITEM_MAP = Object.fromEntries(SHOP_ITEMS.map((i) => [i.id, i]));
