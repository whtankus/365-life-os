import { Sparkles, X } from 'lucide-react';
import type { AnimationIntensity, CelebrationEvent } from '../types/lifeOs';
import { AchievementBadgeSvg } from './AchievementBadgeSvg';

interface CelebrationOverlayProps {
  event: CelebrationEvent | null;
  onDismiss: () => void;
  reducedMotion: boolean;
  animationIntensity: AnimationIntensity;
}

const CONFETTI_PIECES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 19) % 90)}%`,
  delay: `${(i % 6) * 0.08}s`,
  color: ['#38bdf8', '#34d399', '#fbbf24', '#c084fc', '#f472b6'][i % 5],
}));

export function CelebrationOverlay({
  event,
  onDismiss,
  reducedMotion,
  animationIntensity,
}: CelebrationOverlayProps) {
  if (!event) return null;

  const showParticles = !reducedMotion && animationIntensity === 'full';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      onClick={onDismiss}
    >
      {showParticles && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {CONFETTI_PIECES.map((c) => (
            <span
              key={c.id}
              className="confetti-piece"
              style={{
                left: c.left,
                animationDelay: c.delay,
                backgroundColor: c.color,
              }}
            />
          ))}
        </div>
      )}

      <div
        className={`relative w-full max-w-sm rounded-2xl border p-6 text-center space-y-4 ${
          !reducedMotion && animationIntensity !== 'none' ? 'celebrate-pop' : ''
        }`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--accent-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1.5 rounded-lg cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Close celebration"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex justify-center">
          {event.kind === 'achievement' && event.rarity ? (
            <AchievementBadgeSvg
              artworkKey={event.artworkKey ?? 'star'}
              rarity={event.rarity}
              unlocked={true}
              className="w-20 h-20"
            />
          ) : (
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--accent-primary)',
                color: 'var(--accent-primary)',
              }}
            >
              <Sparkles className="w-8 h-8" />
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--accent-primary)' }}
          >
            {event.kind.replace('-', ' ')}
            {event.rarity ? ` · ${event.rarity}` : ''}
          </div>
          <h2 className="text-xl font-bold">{event.title}</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {event.subtitle}
          </p>
        </div>

        {(event.xpBonus || event.petalsBonus) && (
          <div className="flex items-center justify-center gap-3 text-xs font-semibold">
            {event.xpBonus ? (
              <span className="px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-primary)' }}>
                +{event.xpBonus} XP
              </span>
            ) : null}
            {event.petalsBonus ? (
              <span className="px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--reward)' }}>
                +{event.petalsBonus} Petals
              </span>
            ) : null}
          </div>
        )}

        <button
          onClick={onDismiss}
          className="w-full min-h-[44px] py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98]"
          style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
        >
          Continue Journey
        </button>
      </div>
    </div>
  );
}
