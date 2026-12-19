import { Zap } from 'lucide-react';

export interface XpGainToast {
  id: string;
  amount: number;
  label: string;
}

interface XpToastStackProps {
  toasts: XpGainToast[];
  reducedMotion: boolean;
}

export function XpToastStack({ toasts, reducedMotion }: XpToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 z-40 flex flex-col items-end gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-3.5 py-2 rounded-xl border flex items-center gap-2 text-xs font-bold shadow-lg ${
            reducedMotion ? '' : 'xp-float-toast'
          }`}
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--accent-primary)',
            color: 'var(--text-primary)',
          }}
        >
          <Zap className="w-3.5 h-3.5" style={{ color: 'var(--reward)' }} />
          <span className="tabular-nums" style={{ color: 'var(--reward)' }}>
            +{t.amount} XP
          </span>
          <span className="truncate max-w-[160px]" style={{ color: 'var(--text-secondary)' }}>
            {t.label}
          </span>
        </div>
      ))}
    </div>
  );
}
