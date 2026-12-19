import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react';
import type { OnboardingTrackId, UserProfile } from '../../types/lifeOs';
import { db } from '../../db/database';
import { ONBOARDING_TRACKS, provisionUserWorkspace } from '../../services/onboardingProvisioner';
import { PhonePermissionsPanel } from './PhonePermissionsPanel';

interface WelcomeSetupModalProps {
  profile: UserProfile;
  open: boolean;
  onClose: () => void;
}

export function WelcomeSetupModal({ profile, open, onClose }: WelcomeSetupModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState(profile.username === 'Explorer' ? '' : profile.username);
  const [track, setTrack] = useState<OnboardingTrackId>(profile.track ?? 'builder');
  const [commitment, setCommitment] = useState(profile.weeklyCommitmentDays || 5);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSkip = async () => {
    await db.profile.update('default', { onboarded: true });
    onClose();
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      await provisionUserWorkspace({
        username: username.trim() || 'Explorer',
        track,
        weeklyCommitmentDays: commitment,
        dailyReminderTime: profile.dailyReminderTime ?? '08:30',
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="capture-backdrop"
      style={{ alignItems: 'center', padding: '1.25rem' }}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome Setup"
    >
      <div
        className="capture-card space-y-5"
        style={{ maxWidth: 640, maxHeight: '86vh', overflowY: 'auto', padding: '1.35rem' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
              <Sparkles className="w-3.5 h-3.5" />
              Step {step} of 2 · Welcome to 365 Life OS
            </div>
            <h2 className="text-xl font-bold mt-1">
              {step === 1 ? 'Personalize your workspace' : 'Connect your phone & permissions'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {step === 1
                ? 'Tell us your focus so we set up your goals, habits, and daily plan automatically.'
                : 'Grant optional device permissions for reminders, calendar sync, notes, clock & screen time.'}
            </p>
          </div>
          <button onClick={handleSkip} aria-label="Skip setup" className="p-2 cursor-pointer rounded-lg" style={{ color: 'var(--text-secondary)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 1 ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Your Name
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Alex"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Choose Your Focus Track
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ONBOARDING_TRACKS.map((t) => {
                  const selected = track === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTrack(t.id)}
                      className="preset"
                      style={{
                        borderColor: selected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        backgroundColor: selected ? 'var(--tint-lavender)' : 'var(--bg-elevated)',
                      }}
                    >
                      <div className="flex items-center justify-between w-full">
                        <b className="text-sm">{t.title}</b>
                        {selected && <Check className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />}
                      </div>
                      <span>{t.subtitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="row">
              <div>
                <div className="text-sm font-semibold">Weekly Commitment</div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  How many days per week do you aim to show up?
                </div>
              </div>
              <div className="flex items-center gap-1">
                {[3, 4, 5, 6, 7].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCommitment(d)}
                    className="w-8 h-8 rounded-lg text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: commitment === d ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: commitment === d ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    }}
                  >
                    {d}d
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs font-semibold cursor-pointer px-2 py-1"
                style={{ color: 'var(--text-secondary)' }}
              >
                Skip for now
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="pill-btn"
                style={{ minHeight: 42, paddingInline: '1.1rem' }}
              >
                Next: Phone Permissions <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <PhonePermissionsPanel dailyReminderTime={profile.dailyReminderTime ?? '08:30'} compact />

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="pill-btn"
                style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', minHeight: 42 }}
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="pill-btn"
                style={{ minHeight: 42, paddingInline: '1.2rem' }}
              >
                <Check className="w-4 h-4" /> {saving ? 'Setting up...' : 'Launch My Life OS'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
