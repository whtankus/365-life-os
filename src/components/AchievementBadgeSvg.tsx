import type { AchievementRarity } from '../types/lifeOs';

const RARITY_COLORS: Record<AchievementRarity, { ring: string; bg: string; glow: string }> = {
  common: { ring: '#5A6B62', bg: '#EDE6D8', glow: 'rgba(37,53,45,0.12)' },
  rare: { ring: '#244B3A', bg: '#C6DFD7', glow: 'rgba(36,75,58,0.22)' },
  epic: { ring: '#6B5A9E', bg: '#D9D0ED', glow: 'rgba(107,90,158,0.25)' },
  legendary: { ring: '#A6822A', bg: '#E9DDA9', glow: 'rgba(166,130,42,0.3)' },
  mythic: { ring: '#B85D43', bg: '#E3B6A5', glow: 'rgba(184,93,67,0.35)' },
};

interface BadgeProps {
  artworkKey: string;
  rarity: AchievementRarity;
  unlocked: boolean;
  className?: string;
}

export function AchievementBadgeSvg({
  artworkKey,
  rarity,
  unlocked,
  className = 'w-12 h-12',
}: BadgeProps) {
  const palette = RARITY_COLORS[rarity];
  const stroke = unlocked ? palette.ring : '#8C9690';
  const fill = unlocked ? palette.bg : '#F5F0E6';

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      style={{ filter: unlocked ? `drop-shadow(0 0 8px ${palette.glow})` : 'grayscale(0.8)' }}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" fill={fill} stroke={stroke} strokeWidth="3" />
      <circle cx="32" cy="32" r="23" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />

      {artworkKey === 'lantern' && (
        <g stroke={stroke} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M29 17a3 3 0 0 1 6 0" />
          <path d="M24 21h16l-2 3H26l-2-3Z" fill={stroke} fillOpacity="0.2" />
          <path d="M26 24l-2 15h16l-2-15" />
          <path d="M22 41h20" />
          <path
            d="M32 27c2.4 2.4 3.2 4.5 3.2 6.2a3.2 3.2 0 1 1-6.4 0c0-1.7.8-3.8 3.2-6.2Z"
            fill={unlocked ? '#fbbf24' : 'none'}
            stroke={unlocked ? '#f59e0b' : stroke}
          />
          {unlocked && (
            <g stroke="#f59e0b" strokeWidth="1.6" opacity="0.85">
              <path d="M19 31h2M43 31h2M21 25l1.5 1M41.5 26l1.5-1" />
            </g>
          )}
        </g>
      )}
      {artworkKey === 'tree' && (
        <g stroke={stroke} strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M32 45V30" />
          <circle cx="32" cy="24" r="9" fill={unlocked ? '#22c55e' : 'none'} fillOpacity="0.25" />
        </g>
      )}
      {artworkKey === 'crown' && (
        <path
          d="M18 42h28l2-18-9 7-7-11-7 11-9-7 2 18Z"
          stroke={stroke}
          strokeWidth="2.4"
          fill={unlocked ? stroke : 'none'}
          fillOpacity="0.2"
          strokeLinejoin="round"
        />
      )}
      {artworkKey === 'knight' && (
        <path
          d="M23 44h18M25 40l2-9-5-2 4-8 6-3 5 4-2 6 4 12"
          stroke={stroke}
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {artworkKey === 'shield' || artworkKey === 'aegis' ? (
        <path
          d="M32 16l13 5v11c0 8-5.5 13.5-13 16-7.5-2.5-13-8-13-16V21l13-5Z"
          stroke={stroke}
          strokeWidth="2.4"
          fill={unlocked ? stroke : 'none'}
          fillOpacity="0.2"
        />
      ) : null}
      {artworkKey !== 'lantern' &&
        artworkKey !== 'tree' &&
        artworkKey !== 'crown' &&
        artworkKey !== 'knight' &&
        artworkKey !== 'shield' &&
        artworkKey !== 'aegis' && (
          <path
            d="M32 16l4.5 9.5 10.5 1.5-7.6 7.4 1.8 10.4L32 40l-9.2 4.8 1.8-10.4L17 27l10.5-1.5L32 16Z"
            stroke={stroke}
            strokeWidth="2.4"
            fill={unlocked ? stroke : 'none'}
            fillOpacity="0.25"
            strokeLinejoin="round"
          />
        )}
    </svg>
  );
}
