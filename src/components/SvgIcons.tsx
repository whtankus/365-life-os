import type { PillarId } from '../types/lifeOs';

interface IconProps {
  className?: string;
  color?: string;
}

export function PillarSvgIcon({
  pillar,
  className = 'w-6 h-6',
  color = 'currentColor',
}: IconProps & { pillar: PillarId }) {
  switch (pillar) {
    case 'career':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="24" height="18" rx="4" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.1" />
          <path d="M10 13l3 2.5L10 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 18h5" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M12 27h8" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'fitness':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="17" r="9" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.12" />
          <path d="M11 8a5 5 0 0 1 10 0" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M16 13v8M12.5 17h7" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'chess':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M9 26h14M11 22l2-8-4-2 3-6 5-2 4 3-2 5 4 10H11Z"
            stroke={color}
            strokeWidth="2"
            fill={color}
            fillOpacity="0.14"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14.5" cy="9.5" r="1" fill={color} />
        </svg>
      );
    case 'english':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M6 8a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H13l-5 4v-4H9a3 3 0 0 1-3-3V8Z"
            stroke={color}
            strokeWidth="2"
            fill={color}
            fillOpacity="0.12"
            strokeLinejoin="round"
          />
          <path d="M11 11h10M11 15h6" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'mathematics':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="7" r="2.5" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.18" />
          <path d="M14.5 9.2L8 25M17.5 9.2L24 25" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M9.5 19a10 10 0 0 0 13 0" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'science':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="2.5" fill={color} />
          <ellipse cx="16" cy="16" rx="11" ry="4.5" transform="rotate(30 16 16)" stroke={color} strokeWidth="1.8" />
          <ellipse cx="16" cy="16" rx="11" ry="4.5" transform="rotate(-30 16 16)" stroke={color} strokeWidth="1.8" />
          <ellipse cx="16" cy="16" rx="11" ry="4.5" transform="rotate(90 16 16)" stroke={color} strokeWidth="1.8" opacity="0.55" />
        </svg>
      );
    case 'knowledge':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 7c3.5 0 7.5 1.2 11 3.5C19.5 8.2 23.5 7 27 7v17c-3.5 0-7.5 1.2-11 3.5C12.5 25.2 8.5 24 5 24V7Z"
            stroke={color}
            strokeWidth="2"
            fill={color}
            fillOpacity="0.12"
            strokeLinejoin="round"
          />
          <path d="M16 10.5v17" stroke={color} strokeWidth="2" />
        </svg>
      );
    case 'personal-growth':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26v-11" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M16 15C10 15 7 11 7 6c5 0 9 3.5 9 9Z"
            stroke={color}
            strokeWidth="2"
            fill={color}
            fillOpacity="0.18"
            strokeLinejoin="round"
          />
          <path
            d="M16 12c0-5 3.5-8 9-8 0 5-3.5 8-9 8Z"
            stroke={color}
            strokeWidth="2"
            fill={color}
            fillOpacity="0.18"
            strokeLinejoin="round"
          />
          <path d="M11 26h10" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function StreakFlameSvg({ active, className = 'w-5 h-5' }: { active: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`${className} ${active ? 'streak-flame-active' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
        fill={active ? 'var(--warning)' : 'none'}
        stroke={active ? 'var(--reward)' : 'currentColor'}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {active && (
        <path
          d="M12 19a3 3 0 0 0 3-3c0-1.4-.9-2.5-2-3.5-.3 1.2-.9 2-1.8 2.4-.7.4-1.2 1.1-1.2 2.1a2 2 0 0 0 2 2z"
          fill="#FFF3C4"
        />
      )}
    </svg>
  );
}
