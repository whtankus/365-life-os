import { useState } from 'react';
import { Lock, CheckCircle2 } from 'lucide-react';
import { getEvolutionStage } from '../engine/momentum';
import { Card } from './ui/Card';

interface EvolutionWorldSvgProps {
  activeDays: number;
  unlockedAchievementIds?: string[];
  equippedDecorations?: string[];
  compact?: boolean;
}

interface WorldElement {
  id: string;
  name: string;
  condition: string;
  unlocked: boolean;
}

export function EvolutionWorldSvg({
  activeDays,
  unlockedAchievementIds = [],
  equippedDecorations = [],
  compact = false,
}: EvolutionWorldSvgProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const stage = getEvolutionStage(activeDays);
  const achSet = new Set(unlockedAchievementIds);

  const elements: WorldElement[] = [
    {
      id: 'lantern',
      name: 'Lantern Camp',
      condition: 'Complete Day 1 (First Light)',
      unlocked: activeDays >= 1 || achSet.has('first-light'),
    },
    {
      id: 'trees',
      name: 'Sapling Grove',
      condition: 'Reach 7 active days or 7-day streak',
      unlocked: activeDays >= 7 || achSet.has('sapling-week'),
    },
    {
      id: 'garden',
      name: 'Scholar’s Garden',
      condition: 'Log 10 habit sessions (Habit Spark)',
      unlocked: achSet.has('habit-spark'),
    },
    {
      id: 'houses',
      name: 'Terracotta Cottage',
      condition: 'Reach 14 active days',
      unlocked: activeDays >= 14,
    },
    {
      id: 'village',
      name: 'Founders Village',
      condition: 'Reach 30 active days (Unstoppable)',
      unlocked: activeDays >= 30 || achSet.has('unstoppable-30'),
    },
    {
      id: 'library',
      name: 'Grand Library',
      condition: 'Unlock Knowledge Seeker (15 reading sessions)',
      unlocked: achSet.has('knowledge-seeker'),
    },
    {
      id: 'learning-centre',
      name: 'Learning Centre',
      condition: 'Unlock Polymath Initiate (10 academic sessions)',
      unlocked: achSet.has('polymath-initiate'),
    },
    {
      id: 'bridge',
      name: 'Highland Bridge',
      condition: 'Reach 90 active days (Semester 1)',
      unlocked: activeDays >= 90 || achSet.has('century-club'),
    },
    {
      id: 'city',
      name: 'Botanical City',
      condition: 'Reach 180 active days (Half-Year Architect)',
      unlocked: activeDays >= 180 || achSet.has('half-year-citadel'),
    },
    {
      id: 'monument',
      name: '365 Citadel',
      condition: 'Complete 365 active days (Year of Growth)',
      unlocked: activeDays >= 365 || achSet.has('year-of-growth'),
    },
  ];

  const isUnlocked = (id: string) => elements.find((e) => e.id === id)?.unlocked ?? false;
  const selectedEl = elements.find((e) => e.id === selectedId);
  const unlockedCount = elements.filter((e) => e.unlocked).length;

  return (
    <Card className="p-4 md:p-5 overflow-hidden space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-primary)' }}
          >
            Evolution World · Stage {stage.stage}/6 · {unlockedCount}/{elements.length} Built
          </span>
          <h3 className="text-lg font-bold tracking-tight">{stage.title}</h3>
        </div>
        <div
          className="px-3 py-1.5 rounded-xl text-xs font-semibold tabular-nums"
          style={{
            backgroundColor: 'var(--tint-sage)',
            color: 'var(--ink-on-tint)',
          }}
        >
          {stage.nextMilestoneDays
            ? `Next at ${stage.nextMilestoneDays}d`
            : 'World Complete'}
        </div>
      </div>

      {/* Cosy Botanical Storybook World SVG */}
      <svg
        viewBox="0 0 800 250"
        className={`w-full rounded-xl ${compact ? 'h-40 sm:h-48' : 'h-48 md:h-64'}`}
        role="img"
        aria-label={`Evolution World at stage ${stage.stage}: ${stage.title}`}
      >
        <defs>
          <linearGradient id="gardenSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stage.stage >= 1 ? '#D9D0ED' : '#E7E0D3'} />
            <stop offset="55%" stopColor="#F5F0E6" />
            <stop offset="100%" stopColor="#E9DDA9" />
          </linearGradient>
          <radialGradient id="sunWarmth" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E9DDA9" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#E9DDA9" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="800" height="250" fill="url(#gardenSky)" rx="14" />

        {/* Warm Sun */}
        <circle cx="660" cy="62" r="54" fill="url(#sunWarmth)" />
        <circle cx="660" cy="62" r="22" fill="#E9DDA9" />

        {/* Soft Clouds */}
        <g fill="#FFFEFA" opacity="0.75">
          <ellipse cx="150" cy="54" rx="34" ry="12" />
          <ellipse cx="174" cy="48" rx="22" ry="10" />
          <ellipse cx="430" cy="44" rx="40" ry="13" />
          <ellipse cx="458" cy="38" rx="24" ry="10" />
        </g>

        {/* Distant Hills */}
        <path
          d="M0 185 Q140 120 290 168 T580 145 T800 170 L800 250 L0 250 Z"
          fill={isUnlocked('bridge') ? '#8EB6A7' : '#C6DFD7'}
          opacity="0.85"
        />

        {/* Foreground Meadow */}
        <path
          d="M0 198 Q220 172 440 192 T800 184 L800 250 L0 250 Z"
          fill={isUnlocked('trees') ? '#5F8A78' : '#A9C8BC'}
        />

        {/* Winding Cream Path */}
        <path
          d="M40 250 Q180 212 340 215 T690 195"
          stroke="#F5F0E6"
          strokeWidth="12"
          fill="none"
          opacity="0.7"
          strokeLinecap="round"
        />

        {/* Lantern Camp */}
        {isUnlocked('lantern') && (
          <g transform="translate(76, 174)">
            <circle cx="0" cy="0" r="24" fill="#E9DDA9" opacity="0.65" />
            <line x1="0" y1="0" x2="0" y2="26" stroke="#25352D" strokeWidth="3" strokeLinecap="round" />
            <circle cx="0" cy="-2" r="6" fill="#E3B6A5" stroke="#25352D" strokeWidth="1.5" />
          </g>
        )}

        {/* Sapling Grove (Trees) */}
        {isUnlocked('trees') && (
          <g transform="translate(145, 138)">
            <rect x="-4" y="26" width="8" height="28" fill="#5C4438" rx="2" />
            <circle cx="0" cy="18" r="20" fill="#244B3A" />
            <circle cx="-12" cy="25" r="13" fill="#376953" />
            <circle cx="13" cy="24" r="13" fill="#2E5B47" />
          </g>
        )}

        {/* Scholar's Garden */}
        {isUnlocked('garden') && (
          <g transform="translate(195, 186)">
            <ellipse cx="24" cy="9" rx="26" ry="9" fill="#244B3A" />
            <circle cx="12" cy="6" r="3.5" fill="#E3B6A5" />
            <circle cx="24" cy="4" r="3.5" fill="#E9DDA9" />
            <circle cx="36" cy="7" r="3.5" fill="#D9D0ED" />
          </g>
        )}

        {/* Terracotta Cottage */}
        {isUnlocked('houses') && (
          <g transform="translate(256, 156)">
            <rect x="0" y="15" width="32" height="24" fill="#FFFEFA" rx="3" stroke="#25352D" strokeWidth="1.2" />
            <polygon points="-3,15 16,1 35,15" fill="#E3B6A5" stroke="#25352D" strokeWidth="1.2" />
            <rect x="11" y="25" width="9" height="14" fill="#244B3A" rx="1" />
          </g>
        )}

        {/* Founders Village */}
        {isUnlocked('village') && (
          <g transform="translate(302, 160)">
            <rect x="0" y="14" width="28" height="22" fill="#FFFEFA" rx="3" stroke="#25352D" strokeWidth="1.2" />
            <polygon points="-3,14 14,1 31,14" fill="#244B3A" />
            <rect x="10" y="21" width="7" height="7" fill="#E9DDA9" />
          </g>
        )}

        {/* Grand Library */}
        {isUnlocked('library') && (
          <g transform="translate(352, 144)">
            <rect x="0" y="16" width="44" height="34" fill="#FFFEFA" rx="3" stroke="#25352D" strokeWidth="1.2" />
            <polygon points="-4,16 22,2 48,16" fill="#D9D0ED" stroke="#25352D" strokeWidth="1.2" />
            <rect x="8" y="24" width="6" height="26" fill="#C6DFD7" />
            <rect x="19" y="24" width="6" height="26" fill="#C6DFD7" />
            <rect x="30" y="24" width="6" height="26" fill="#C6DFD7" />
          </g>
        )}

        {/* Learning Centre */}
        {isUnlocked('learning-centre') && (
          <g transform="translate(412, 146)">
            <rect x="0" y="14" width="42" height="34" fill="#C6DFD7" rx="4" stroke="#25352D" strokeWidth="1.2" />
            <circle cx="21" cy="14" r="14" fill="#244B3A" />
            <rect x="16" y="30" width="10" height="18" fill="#FFFEFA" rx="1" />
          </g>
        )}

        {/* Highland Bridge */}
        {isUnlocked('bridge') && (
          <g transform="translate(470, 166)">
            <path d="M0 24 Q42 4 84 24" stroke="#244B3A" strokeWidth="4" fill="none" />
            <line x1="0" y1="24" x2="84" y2="24" stroke="#5C4438" strokeWidth="3" />
          </g>
        )}

        {/* Botanical City */}
        {isUnlocked('city') && (
          <g transform="translate(570, 118)">
            <rect x="0" y="25" width="26" height="52" fill="#FFFEFA" rx="3" stroke="#25352D" strokeWidth="1.2" />
            <rect x="32" y="10" width="32" height="67" fill="#C6DFD7" rx="3" stroke="#25352D" strokeWidth="1.2" />
            <rect x="70" y="32" width="24" height="45" fill="#D9D0ED" rx="3" stroke="#25352D" strokeWidth="1.2" />
            <rect x="40" y="20" width="6" height="6" fill="#E9DDA9" />
            <rect x="52" y="20" width="6" height="6" fill="#E9DDA9" />
            <rect x="40" y="34" width="6" height="6" fill="#244B3A" />
          </g>
        )}

        {/* 365 Citadel Monument */}
        {isUnlocked('monument') && (
          <g transform="translate(690, 92)">
            <polygon points="24,0 44,44 4,44" fill="#E9DDA9" stroke="#25352D" strokeWidth="1.5" />
            <rect x="10" y="44" width="28" height="56" fill="#FFFEFA" stroke="#25352D" strokeWidth="1.5" />
          </g>
        )}

        {/* Equipped Reward Shop Decorations */}
        {equippedDecorations.includes('cherry-grove') && (
          <g transform="translate(110, 152)">
            <rect x="-3" y="20" width="6" height="20" fill="#5C4438" />
            <circle cx="0" cy="14" r="14" fill="#E3B6A5" />
            <circle cx="10" cy="18" r="10" fill="#D9D0ED" />
          </g>
        )}
        {equippedDecorations.includes('astral-fountain') && (
          <g transform="translate(515, 186)">
            <ellipse cx="16" cy="14" rx="18" ry="6" fill="#C6DFD7" stroke="#244B3A" strokeWidth="1.2" />
            <path d="M16 14 V-4 M16 -2 Q8 4 6 12 M16 -2 Q24 4 26 12" stroke="#244B3A" strokeWidth="2" fill="none" />
          </g>
        )}
        {equippedDecorations.includes('lantern-path') && (
          <g>
            <circle cx="180" cy="208" r="3.5" fill="#E9DDA9" stroke="#25352D" strokeWidth="1" />
            <circle cx="240" cy="206" r="3.5" fill="#E9DDA9" stroke="#25352D" strokeWidth="1" />
            <circle cx="300" cy="204" r="3.5" fill="#E9DDA9" stroke="#25352D" strokeWidth="1" />
            <circle cx="360" cy="206" r="3.5" fill="#E9DDA9" stroke="#25352D" strokeWidth="1" />
          </g>
        )}
      </svg>

      {!compact && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {elements.map((el) => (
              <button
                key={el.id}
                onClick={() => setSelectedId(el.id === selectedId ? null : el.id)}
                className="px-2.5 py-1.5 rounded-xl text-xs border flex items-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: el.unlocked ? 'var(--tint-sage)' : 'var(--bg-elevated)',
                  borderColor: el.id === selectedId ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: el.unlocked ? 'var(--ink-on-tint)' : 'var(--text-secondary)',
                  opacity: el.unlocked ? 1 : 0.72,
                }}
              >
                {el.unlocked ? (
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                ) : (
                  <Lock className="w-3 h-3" />
                )}
                <span>{el.name}</span>
              </button>
            ))}
          </div>

          {selectedEl && (
            <div
              className="rounded-xl border p-3 text-xs flex flex-wrap items-center justify-between gap-2"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <strong>{selectedEl.name}</strong> — {selectedEl.unlocked ? 'Unlocked' : 'Locked'}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>{selectedEl.condition}</div>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
