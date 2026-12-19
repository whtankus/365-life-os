import { Zap } from 'lucide-react';
import type { LevelInfo, UserProfile, XpTransaction } from '../types/lifeOs';
import { XP_CONFIG } from '../engine/rewards';

interface XpLedgerPanelProps {
  profile: UserProfile;
  levelInfo: LevelInfo;
  transactions: XpTransaction[];
}

export function XpLedgerPanel({ profile, levelInfo, transactions }: XpLedgerPanelProps) {
  const recent = [...transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 30);

  return (
    <div className="space-y-4">
      {/* Level Overview */}
      <div
        className="rounded-2xl border p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
              Level & XP Progression
            </div>
            <h2 className="text-xl font-bold mt-0.5">
              Level {levelInfo.level} · {levelInfo.title}
            </h2>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black" style={{ color: 'var(--accent-primary)' }}>
              {profile.totalXp} XP
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {levelInfo.nextLevelXp - levelInfo.currentLevelXp} XP until Level {levelInfo.level + 1}
            </div>
          </div>
        </div>

        <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${levelInfo.progressPercent}%`, backgroundColor: 'var(--accent-primary)' }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
          <div className="rounded-xl p-2.5 border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
            <div style={{ color: 'var(--text-secondary)' }}>Habits (Min/Full)</div>
            <div className="font-bold mt-0.5">4–8 / 10–25 XP</div>
          </div>
          <div className="rounded-xl p-2.5 border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
            <div style={{ color: 'var(--text-secondary)' }}>Tasks</div>
            <div className="font-bold mt-0.5">10 / 15 / 25 XP</div>
          </div>
          <div className="rounded-xl p-2.5 border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
            <div style={{ color: 'var(--text-secondary)' }}>Daily / Weekly</div>
            <div className="font-bold mt-0.5">{XP_CONFIG.dailyChallenge.xp} / {XP_CONFIG.weeklyChallenge.xp} XP</div>
          </div>
          <div className="rounded-xl p-2.5 border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
            <div style={{ color: 'var(--text-secondary)' }}>Daily Activity Cap</div>
            <div className="font-bold mt-0.5">{XP_CONFIG.dailyActivityXpCap} XP/day</div>
          </div>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div
        className="rounded-2xl border p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold flex items-center gap-2">
            <Zap className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            XP Transaction Ledger
          </h3>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {transactions.length} recorded events
          </span>
        </div>

        {recent.length === 0 ? (
          <p className="text-xs py-4 text-center" style={{ color: 'var(--text-secondary)' }}>
            No XP transactions yet. Complete a habit, task, or milestone to start earning XP.
          </p>
        ) : (
          <div className="space-y-2">
            {recent.map((tx) => (
              <div
                key={tx.id}
                className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-xs"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{tx.label}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>
                    {tx.date} · {tx.sourceType}
                  </div>
                </div>
                <div className="text-right shrink-0 font-semibold">
                  <span style={{ color: tx.xpDelta >= 0 ? 'var(--success)' : '#f87171' }}>
                    {tx.xpDelta >= 0 ? `+${tx.xpDelta}` : tx.xpDelta} XP
                  </span>
                  {tx.petalsDelta > 0 && (
                    <span className="ml-2" style={{ color: '#f472b6' }}>
                      +{tx.petalsDelta}P
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
