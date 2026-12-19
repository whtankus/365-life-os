import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Timer, Volume2, VolumeX, X } from 'lucide-react';
import type { FocusSessionRecord } from '../../types/lifeOs';
import { db } from '../../db/database';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { playSoundEffect } from '../../utils/sound';

interface FocusRoomDrawerProps {
  open: boolean;
  onClose: () => void;
  todayKey: string;
  sessions: FocusSessionRecord[];
  soundEnabled: boolean;
}

export function FocusRoomDrawer({
  open,
  onClose,
  todayKey,
  sessions,
  soundEnabled,
}: FocusRoomDrawerProps) {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [goalLabel, setGoalLabel] = useState('Deep Work Session');
  const [ambientOn, setAmbientOn] = useState(false);
  const [completionNote, setCompletionNote] = useState<string | null>(null);
  const ambientCtxRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === 'work') {
            playSoundEffect('achievement', soundEnabled);
            db.focusSessions.add({
              id: `focus-${Date.now()}`,
              date: todayKey,
              goalLabel: goalLabel.trim() || 'Focus Session',
              durationMinutes: workMinutes,
              breakMinutes,
              completed: true,
              createdAt: new Date().toISOString(),
            });
            setCompletionNote(`Completed ${workMinutes}m focus session! Take a ${breakMinutes}m break.`);
            setMode('break');
            return breakMinutes * 60;
          } else {
            playSoundEffect('task', soundEnabled);
            setCompletionNote('Break complete. Ready for the next round.');
            setMode('work');
            return workMinutes * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breakMinutes, goalLabel, mode, running, soundEnabled, todayKey, workMinutes]);

  useEffect(() => {
    if (!ambientOn || !open) {
      if (ambientCtxRef.current) {
        ambientCtxRef.current.ctx.close().catch(() => {});
        ambientCtxRef.current = null;
      }
      return;
    }
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 1.8;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = 0.04;
      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
      ambientCtxRef.current = { ctx, gain };
    } catch {
      // ignore audio restrictions
    }
    return () => {
      if (ambientCtxRef.current) {
        ambientCtxRef.current.ctx.close().catch(() => {});
        ambientCtxRef.current = null;
      }
    };
  }, [ambientOn, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const applyPreset = (w: number, b: number) => {
    setRunning(false);
    setMode('work');
    setWorkMinutes(w);
    setBreakMinutes(b);
    setSecondsLeft(w * 60);
    setCompletionNote(null);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const todaySessions = sessions.filter((s) => s.date === todayKey);
  const totalFocusMins = sessions.reduce((acc, s) => acc + (s.completed ? s.durationMinutes : 0), 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Focus Room"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-lg p-6 space-y-5 relative celebrate-pop max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="text-lg font-bold">Focus Room</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="icon"
              variant="ghost"
              aria-label={ambientOn ? 'Mute ambient sound' : 'Play soft ambient sound'}
              onClick={() => setAmbientOn((v) => !v)}
              title="Soft brown-noise ambience"
            >
              {ambientOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </Button>
            <Button size="icon" variant="ghost" aria-label="Close Focus Room" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Pomodoro 25/5', w: 25, b: 5 },
            { label: 'Deep Work 50/10', w: 50, b: 10 },
            { label: 'Sprint 90/15', w: 90, b: 15 },
          ].map((p) => (
            <Button
              key={p.label}
              size="sm"
              variant={workMinutes === p.w && breakMinutes === p.b ? 'primary' : 'secondary'}
              onClick={() => applyPreset(p.w, p.b)}
            >
              {p.label}
            </Button>
          ))}
        </div>

        {/* Session Goal */}
        <div className="space-y-1">
          <label className="text-xs font-medium" htmlFor="focus-goal-input" style={{ color: 'var(--text-secondary)' }}>
            Session Goal
          </label>
          <input
            id="focus-goal-input"
            type="text"
            value={goalLabel}
            onChange={(e) => setGoalLabel(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
        </div>

        {/* Timer Display */}
        <div
          className="rounded-2xl p-6 text-center space-y-3"
          style={{ backgroundColor: mode === 'work' ? 'var(--tint-sage)' : 'var(--tint-lavender)', color: 'var(--ink-on-tint)' }}
        >
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">
            {mode === 'work' ? 'Focus Interval' : 'Rest Interval'}
          </div>
          <div className="text-5xl sm:text-6xl font-black tabular-nums tracking-tight">
            {mins}:{secs}
          </div>
          <div className="flex justify-center gap-2 pt-2">
            <Button variant="primary" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Start'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setRunning(false);
                setSecondsLeft((mode === 'work' ? workMinutes : breakMinutes) * 60);
              }}
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </Button>
          </div>
        </div>

        {completionNote && (
          <div
            className="rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--success)', color: 'var(--success)' }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{completionNote}</span>
          </div>
        )}

        {/* Session Stats & History */}
        <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex justify-between text-xs font-semibold tabular-nums">
            <span>Today: {todaySessions.length} sessions</span>
            <span style={{ color: 'var(--text-secondary)' }}>Total: {totalFocusMins} mins</span>
          </div>
          {sessions.slice(-4).reverse().map((s) => (
            <div
              key={s.id}
              className="rounded-xl px-3 py-2 text-xs flex justify-between"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              <span className="truncate font-medium">{s.goalLabel}</span>
              <span className="tabular-nums shrink-0" style={{ color: 'var(--text-secondary)' }}>
                {s.durationMinutes}m · {s.date}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
