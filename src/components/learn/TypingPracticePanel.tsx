import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Flame, Keyboard, RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';
import type { CelebrationEvent, TypingSession } from '../../types/lifeOs';
import { db } from '../../db/database';
import { toDateKey } from '../../utils/date';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface TypingLesson {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Code';
  text: string;
}

const TYPING_LESSONS: TypingLesson[] = [
  {
    id: 'beg-1',
    title: 'Home Row Rhythm',
    level: 'Beginner',
    text: 'asdf jkl; fjdk slaj ask all fall salad flask half dash glad sad lad add dad',
  },
  {
    id: 'beg-2',
    title: 'Top & Bottom Reach',
    level: 'Beginner',
    text: 'the quick brown fox jumps over the lazy dog while calm minds build steady habits every single day',
  },
  {
    id: 'int-1',
    title: 'Deep Focus Prose',
    level: 'Intermediate',
    text: 'Consistency beats intensity when building real skill. Small daily blocks of deliberate practice compound into mastery over 365 days.',
  },
  {
    id: 'adv-1',
    title: 'Systems & Punctuation',
    level: 'Advanced',
    text: 'In 2026, distributed systems balance latency, throughput, and fault-tolerance; clean abstractions keep teams moving fast without breaking invariants.',
  },
  {
    id: 'code-1',
    title: 'Java & TypeScript Syntax',
    level: 'Code',
    text: 'public List<Task> filterActive(List<Task> items) { return items.stream().filter(t -> !t.isDone()).toList(); }',
  },
];

const DAILY_CHALLENGE_TEXT =
  'Discipline is choosing between what you want now and what you want most. Track your progress honestly, ship meaningful work, and protect your daily streak.';

const QWERTY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

interface TypingPracticePanelProps {
  todayKey: string;
  sessions: TypingSession[];
  onXpGain?: (amount: number, label: string) => void;
  onCelebrations?: (events: CelebrationEvent[]) => void;
}

export function TypingPracticePanel({
  todayKey,
  sessions,
  onXpGain,
  onCelebrations,
}: TypingPracticePanelProps) {
  const [mode, setMode] = useState<'lesson' | 'timed' | 'challenge'>('lesson');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(TYPING_LESSONS[1].id);
  const [timedMinutes, setTimedMinutes] = useState<1 | 3 | 5 | 10>(1);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [keyStats, setKeyStats] = useState<Record<string, { total: number; errors: number }>>({});
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const activeLesson = TYPING_LESSONS.find((l) => l.id === selectedLessonId) ?? TYPING_LESSONS[0];
  const basePrompt =
    mode === 'challenge'
      ? DAILY_CHALLENGE_TEXT
      : mode === 'timed'
      ? `${TYPING_LESSONS[2].text} ${TYPING_LESSONS[3].text} ${DAILY_CHALLENGE_TEXT}`
      : activeLesson.text;

  // Repeat prompt for long timed tests if needed
  const promptText = useMemo(() => {
    if (mode !== 'timed') return basePrompt;
    const repeats = timedMinutes >= 5 ? 4 : 2;
    return Array.from({ length: repeats }, () => basePrompt).join(' ');
  }, [basePrompt, mode, timedMinutes]);

  const resetSession = () => {
    setTyped('');
    setStartedAt(null);
    setElapsedSec(0);
    setFinished(false);
    setMistakes(0);
    setKeyStats({});
    setTimeout(() => inputRef.current?.focus(), 20);
  };

  useEffect(() => {
    if (!startedAt || finished) return;
    const id = window.setInterval(() => {
      const sec = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
      setElapsedSec(sec);
      if (mode === 'timed' && sec >= timedMinutes * 60) {
        completeSession(typed, sec, mistakes, keyStats);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [startedAt, finished, mode, timedMinutes, typed, mistakes, keyStats]);

  const completeSession = async (
    finalTyped: string,
    secs: number,
    totalMistakes: number,
    finalKeyStats: Record<string, { total: number; errors: number }>
  ) => {
    if (finished) return;
    setFinished(true);
    const mins = Math.max(secs / 60, 0.08);
    const correctChars = finalTyped.split('').filter((ch, idx) => ch === promptText[idx]).length;
    const wpm = Math.max(0, Math.round(correctChars / 5 / mins));
    const cpm = Math.max(0, Math.round(correctChars / mins));
    const totalAttempts = Math.max(1, finalTyped.length);
    const accuracy = Math.max(0, Math.min(100, Math.round(((totalAttempts - totalMistakes) / totalAttempts) * 100)));

    const session: TypingSession = {
      id: `type-${Date.now()}`,
      date: todayKey || toDateKey(),
      mode,
      lessonTitle:
        mode === 'challenge'
          ? 'Daily Typing Challenge'
          : mode === 'timed'
          ? `${timedMinutes}m Timed Test`
          : activeLesson.title,
      durationSeconds: secs,
      wpm,
      cpm,
      accuracy,
      mistakes: totalMistakes,
      keyStats: finalKeyStats,
      createdAt: new Date().toISOString(),
    };

    await db.typingSessions.add(session);
    const xpEarned = Math.min(40, Math.max(10, Math.round(wpm * 0.35)));
    const prof = await db.profile.get('default');
    if (prof) {
      await db.profile.update('default', { totalXp: prof.totalXp + xpEarned });
      onXpGain?.(xpEarned, `Typing (${wpm} WPM)`);
    }

    // Unlock Typist achievement at >= 50 WPM
    if (wpm >= 50) {
      const existing = await db.achievements.get('typist-50');
      if (!existing) {
        await db.achievements.put({
          id: 'typist-50',
          unlockedAt: new Date().toISOString(),
          progress: wpm,
        });
        onCelebrations?.([
          {
            id: `ach-typist-${Date.now()}`,
            kind: 'achievement',
            title: 'Typist Unlocked!',
            subtitle: `Reached ${wpm} WPM with ${accuracy}% accuracy.`,
            rarity: 'rare',
            artworkKey: 'spark',
            xpBonus: 50,
          },
        ]);
      }
    }
  };

  const handleInputChange = (next: string) => {
    if (finished) return;
    if (!startedAt && next.length > 0) {
      setStartedAt(Date.now());
    }

    // Track newly typed character
    if (next.length > typed.length) {
      const idx = next.length - 1;
      const typedChar = next[idx];
      const expectedChar = promptText[idx] ?? '';
      const key = expectedChar.toLowerCase();
      const isError = typedChar !== expectedChar;

      if (isError) setMistakes((m) => m + 1);
      if (key && /^[a-z]$/.test(key)) {
        setKeyStats((prev) => {
          const cur = prev[key] ?? { total: 0, errors: 0 };
          return {
            ...prev,
            [key]: { total: cur.total + 1, errors: cur.errors + (isError ? 1 : 0) },
          };
        });
      }
    }

    setTyped(next);
    if (mode !== 'timed' && next.length >= promptText.length) {
      const secs = startedAt ? Math.max(1, Math.floor((Date.now() - startedAt) / 1000)) : 5;
      completeSession(next, secs, mistakes, keyStats);
    }
  };

  const liveMins = Math.max(elapsedSec / 60, 0.05);
  const liveCorrect = typed.split('').filter((ch, idx) => ch === promptText[idx]).length;
  const liveWpm = startedAt ? Math.round(liveCorrect / 5 / liveMins) : 0;
  const liveCpm = startedAt ? Math.round(liveCorrect / liveMins) : 0;
  const liveAcc = typed.length
    ? Math.max(0, Math.min(100, Math.round(((typed.length - mistakes) / typed.length) * 100)))
    : 100;

  // Aggregate key heatmap across all saved sessions + current session
  const aggregatedKeyStats = useMemo(() => {
    const map: Record<string, { total: number; errors: number }> = {};
    for (const s of sessions) {
      for (const [k, v] of Object.entries(s.keyStats ?? {})) {
        if (!map[k]) map[k] = { total: 0, errors: 0 };
        map[k].total += v.total;
        map[k].errors += v.errors;
      }
    }
    for (const [k, v] of Object.entries(keyStats)) {
      if (!map[k]) map[k] = { total: 0, errors: 0 };
      map[k].total += v.total;
      map[k].errors += v.errors;
    }
    return map;
  }, [sessions, keyStats]);

  const bestWpm = sessions.reduce((m, s) => Math.max(m, s.wpm), 0);
  const avgAccuracy = sessions.length
    ? Math.round(sessions.reduce((a, s) => a + s.accuracy, 0) / sessions.length)
    : 100;
  const recentSessions = [...sessions].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(-12);

  const missedKeys = Object.entries(aggregatedKeyStats)
    .filter(([, v]) => v.errors > 0)
    .sort((a, b) => b[1].errors / Math.max(1, b[1].total) - a[1].errors / Math.max(1, a[1].total))
    .slice(0, 5);

  const timeRemaining = mode === 'timed' ? Math.max(0, timedMinutes * 60 - elapsedSec) : elapsedSec;

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Live Speed
          </div>
          <div className="text-2xl font-extrabold tabular-nums mt-0.5">{liveWpm} WPM</div>
          <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>{liveCpm} CPM</div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Accuracy
          </div>
          <div className="text-2xl font-extrabold tabular-nums mt-0.5">{liveAcc}%</div>
          <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>{mistakes} mistakes</div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Personal Record
          </div>
          <div className="text-2xl font-extrabold tabular-nums mt-0.5 flex items-center gap-1.5">
            <Trophy className="w-5 h-5" style={{ color: 'var(--reward)' }} />
            {bestWpm} WPM
          </div>
          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Avg {avgAccuracy}% acc</div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            {mode === 'timed' ? 'Time Left' : 'Elapsed'}
          </div>
          <div className="text-2xl font-extrabold tabular-nums mt-0.5 flex items-center gap-1.5">
            <Timer className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, '0')}
          </div>
          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{sessions.length} tests logged</div>
        </Card>
      </div>

      {/* Mode & Lesson Controls */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={mode === 'lesson' ? 'primary' : 'tertiary'}
              onClick={() => { setMode('lesson'); resetSession(); }}
            >
              <Keyboard className="w-3.5 h-3.5" /> Lessons
            </Button>
            <Button
              size="sm"
              variant={mode === 'timed' ? 'primary' : 'tertiary'}
              onClick={() => { setMode('timed'); resetSession(); }}
            >
              <Timer className="w-3.5 h-3.5" /> Timed Tests
            </Button>
            <Button
              size="sm"
              variant={mode === 'challenge' ? 'primary' : 'tertiary'}
              onClick={() => { setMode('challenge'); resetSession(); }}
            >
              <Flame className="w-3.5 h-3.5" /> Daily Challenge
            </Button>
          </div>

          <Button size="sm" variant="secondary" onClick={resetSession}>
            <RotateCcw className="w-3.5 h-3.5" /> Restart
          </Button>
        </div>

        {mode === 'lesson' && (
          <div className="flex flex-wrap gap-1.5">
            {TYPING_LESSONS.map((l) => (
              <button
                key={l.id}
                onClick={() => { setSelectedLessonId(l.id); resetSession(); }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border"
                style={{
                  backgroundColor: selectedLessonId === l.id ? 'var(--tint-lavender)' : 'var(--bg-elevated)',
                  borderColor: selectedLessonId === l.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {l.level}: {l.title}
              </button>
            ))}
          </div>
        )}

        {mode === 'timed' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Duration:</span>
            {([1, 3, 5, 10] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setTimedMinutes(m); resetSession(); }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border"
                style={{
                  backgroundColor: timedMinutes === m ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                  color: timedMinutes === m ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {m} min
              </button>
            ))}
          </div>
        )}

        {/* Prompt Display */}
        <div
          className="rounded-2xl border p-4 font-mono text-sm sm:text-base leading-relaxed select-none"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
          onClick={() => inputRef.current?.focus()}
        >
          {promptText.split('').map((ch, idx) => {
            const typedCh = typed[idx];
            let color = 'var(--text-secondary)';
            let bg = 'transparent';
            if (typedCh !== undefined) {
              if (typedCh === ch) {
                color = 'var(--success)';
              } else {
                color = 'var(--danger)';
                bg = 'rgba(229, 56, 79, 0.16)';
              }
            } else if (idx === typed.length) {
              bg = 'var(--tint-lavender)';
              color = 'var(--text-primary)';
            }
            return (
              <span key={idx} style={{ color, backgroundColor: bg, borderRadius: 3 }}>
                {ch}
              </span>
            );
          })}
        </div>

        <textarea
          ref={inputRef}
          rows={3}
          value={typed}
          onChange={(e) => handleInputChange(e.target.value)}
          disabled={finished}
          placeholder="Start typing the text above..."
          className="w-full font-mono text-sm resize-none"
          aria-label="Typing input area"
        />

        {finished && (
          <div className="row" style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)' }}>
            <div className="flex items-center gap-2 text-sm font-bold">
              <Sparkles className="w-4 h-4" />
              Session Complete! {liveWpm} WPM · {liveAcc}% accuracy · {mistakes} mistakes
            </div>
            <Button size="sm" variant="primary" onClick={resetSession}>
              Try Again
            </Button>
          </div>
        )}
      </Card>

      {/* Keyboard Heatmap + Mistake Analysis + WPM Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Keyboard Accuracy Heatmap</h3>
            <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Green = 95%+ · Amber = 85–94% · Red = &lt;85%
            </span>
          </div>
          <div className="space-y-1.5">
            {QWERTY_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                {row.map((k) => {
                  const st = aggregatedKeyStats[k];
                  const acc = st && st.total > 0 ? Math.round(((st.total - st.errors) / st.total) * 100) : null;
                  const bg =
                    acc === null
                      ? 'var(--bg-elevated)'
                      : acc >= 95
                      ? 'var(--tint-sage)'
                      : acc >= 85
                      ? 'var(--tint-butter)'
                      : 'var(--tint-terracotta)';
                  return (
                    <div
                      key={k}
                      className="w-8 h-10 sm:w-10 sm:h-11 rounded-lg border flex flex-col items-center justify-center text-xs font-bold uppercase"
                      style={{ backgroundColor: bg, borderColor: 'var(--border-subtle)' }}
                      title={acc === null ? `${k.toUpperCase()}: no data yet` : `${k.toUpperCase()}: ${acc}% (${st.total} hits)`}
                    >
                      <span>{k}</span>
                      {acc !== null && <span className="text-[9px] font-medium opacity-75">{acc}%</span>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Award className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              Mistake Analysis & Progress
            </h3>
            {missedKeys.length === 0 ? (
              <p className="text-xs mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                No key mistakes recorded yet. Complete a session to analyze weak keys.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {missedKeys.map(([k, st]) => {
                  const errPct = Math.round((st.errors / Math.max(1, st.total)) * 100);
                  return (
                    <span key={k} className="chip text-xs">
                      Key “{k.toUpperCase()}”: {errPct}% error ({st.errors}/{st.total})
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>
              Recent WPM Trend
            </div>
            {recentSessions.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Complete your first typing test to plot your WPM curve.
              </p>
            ) : (
              <div className="flex items-end gap-1.5 h-24 pt-2">
                {recentSessions.map((s) => {
                  const maxWpm = Math.max(60, ...recentSessions.map((x) => x.wpm));
                  const hPct = Math.max(12, Math.round((s.wpm / maxWpm) * 100));
                  return (
                    <div key={s.id} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[9px] font-bold tabular-nums">{s.wpm}</span>
                      <div
                        className="w-full rounded-t-md bar"
                        style={{ height: `${hPct}%` }}
                        title={`${s.lessonTitle}: ${s.wpm} WPM (${s.accuracy}%)`}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
