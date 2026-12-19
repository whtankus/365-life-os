import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  Clock,
  FileText,
  HardDrive,
  Smartphone,
  Upload,
} from 'lucide-react';
import type { DevicePermissionsState } from '../../types/lifeOs';
import { db } from '../../db/database';
import {
  checkDevicePermissions,
  importIcsCalendar,
  importNoteFile,
  importNoteFromClipboard,
  requestNotificationsPermission,
  requestPersistentStorage,
  requestPhoneUsagePermission,
  savePermissionsPatch,
  toggleWakeLock,
} from '../../services/devicePermissions';

interface PhonePermissionsPanelProps {
  dailyReminderTime?: string;
  compact?: boolean;
}

export function PhonePermissionsPanel({ dailyReminderTime = '08:30', compact = false }: PhonePermissionsPanelProps) {
  const [perms, setPerms] = useState<DevicePermissionsState | null>(null);
  const [reminderTime, setReminderTime] = useState(dailyReminderTime);
  const [feedback, setFeedback] = useState<string | null>(null);
  const icsInputRef = useRef<HTMLInputElement>(null);
  const noteInputRef = useRef<HTMLInputElement>(null);

  const refresh = async () => {
    setPerms(await checkDevicePermissions());
  };

  useEffect(() => {
    refresh();
  }, []);

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleNotifs = async () => {
    const res = await requestNotificationsPermission();
    await refresh();
    if (res === 'granted') flash('Notifications enabled! Reminders and focus alerts are active.');
    else if (res === 'denied') flash('Notifications blocked by browser. Enable them in site settings.');
    else flash('Notifications are not supported in this browser.');
  };

  const handleStorage = async () => {
    const ok = await requestPersistentStorage();
    await refresh();
    flash(ok ? 'Persistent storage granted — your data is protected.' : 'Browser uses standard storage.');
  };

  const handleUsage = async () => {
    const res = await requestPhoneUsagePermission();
    await refresh();
    flash(res.message);
  };

  const handleWakeLock = async () => {
    const next = !(perms?.wakeLock ?? false);
    await toggleWakeLock(next);
    await refresh();
    flash(next ? 'Screen Wake Lock enabled for Focus sessions.' : 'Screen Wake Lock disabled.');
  };

  const handleIcsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const count = await importIcsCalendar(text);
    await refresh();
    flash(count > 0 ? `Imported ${count} calendar ${count === 1 ? 'event' : 'events'}!` : 'No events found in .ics file.');
    e.target.value = '';
  };

  const handleClipboardNote = async () => {
    const res = await importNoteFromClipboard();
    await refresh();
    flash(res.message);
  };

  const handleNoteFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const title = await importNoteFile(file.name, text);
    await refresh();
    flash(`Imported note "${title}" into Knowledge.`);
    e.target.value = '';
  };

  const handleReminderTimeChange = async (val: string) => {
    setReminderTime(val);
    await db.profile.update('default', { dailyReminderTime: val });
    await savePermissionsPatch({ clockReminders: true });
    await refresh();
    flash(`Daily reminder time set to ${val}.`);
  };

  const badge = (active: boolean, labelOn = 'Granted', labelOff = 'Enable') => (
    <span
      className="px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
      style={{
        backgroundColor: active ? 'var(--tint-sage)' : 'var(--bg-hover)',
        color: active ? 'var(--success)' : 'var(--text-primary)',
      }}
    >
      {active && <Check className="w-3 h-3" />}
      {active ? labelOn : labelOff}
    </span>
  );

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      <input ref={icsInputRef} type="file" accept=".ics,text/calendar" onChange={handleIcsUpload} className="hidden" />
      <input ref={noteInputRef} type="file" accept=".txt,.md,text/plain,text/markdown" onChange={handleNoteFile} className="hidden" />

      {/* 1. Notifications */}
      <div className="row">
        <div className="flex items-center gap-2.5 min-w-0">
          <Bell className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <div className="min-w-0">
            <div className="text-sm font-semibold">Notifications & Alerts</div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Streak reminders, focus timer bells & milestones
            </div>
          </div>
        </div>
        <button type="button" onClick={handleNotifs} className="cursor-pointer shrink-0">
          {badge(perms?.notifications === 'granted', 'Allowed', perms?.notifications === 'denied' ? 'Blocked' : 'Allow')}
        </button>
      </div>

      {/* 2. Clock & Daily Reminder */}
      <div className="row">
        <div className="flex items-center gap-2.5 min-w-0">
          <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <div className="min-w-0">
            <div className="text-sm font-semibold">Clock, Alarm & Screen Awake</div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Daily check-in time & keep screen awake in Focus Room
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <input
            type="time"
            aria-label="Daily reminder time"
            value={reminderTime}
            onChange={(e) => handleReminderTimeChange(e.target.value)}
            className="text-xs px-2 py-1 rounded-lg border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
          <button type="button" onClick={handleWakeLock} className="cursor-pointer">
            {badge(Boolean(perms?.wakeLock), 'Awake On', 'Wake Lock')}
          </button>
        </div>
      </div>

      {/* 3. Phone Usage / Screen Time */}
      <div className="row">
        <div className="flex items-center gap-2.5 min-w-0">
          <Smartphone className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <div className="min-w-0">
            <div className="text-sm font-semibold">Phone Usage & Screen Time</div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Track daily screen time & sync Android UsageStats
            </div>
          </div>
        </div>
        <button type="button" onClick={handleUsage} className="cursor-pointer shrink-0">
          {badge(perms?.phoneUsage === 'granted', 'Connected', 'Allow')}
        </button>
      </div>

      {/* 4. Calendar Sync (.ics) */}
      <div className="row">
        <div className="flex items-center gap-2.5 min-w-0">
          <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <div className="min-w-0">
            <div className="text-sm font-semibold">Phone Calendar (.ics)</div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Import events from Apple, Google, or Phone Calendar
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => icsInputRef.current?.click()}
          className="px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
          style={{
            backgroundColor: perms?.calendarSync ? 'var(--tint-sage)' : 'var(--bg-hover)',
            color: perms?.calendarSync ? 'var(--success)' : 'var(--text-primary)',
          }}
        >
          <Upload className="w-3 h-3" />
          {perms?.calendarSync ? 'Synced · Import' : 'Import .ics'}
        </button>
      </div>

      {/* 5. Notes & Clipboard Import */}
      <div className="row">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <div className="min-w-0">
            <div className="text-sm font-semibold">Phone Notes & Clipboard</div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Import notes from clipboard or .txt / .md files
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleClipboardNote}
            className="px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--bg-hover)', color: 'var(--text-primary)' }}
          >
            Paste Note
          </button>
          <button
            type="button"
            onClick={() => noteInputRef.current?.click()}
            className="px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--bg-hover)', color: 'var(--text-primary)' }}
          >
            File
          </button>
        </div>
      </div>

      {/* 6. Persistent Storage */}
      <div className="row">
        <div className="flex items-center gap-2.5 min-w-0">
          <HardDrive className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <div className="min-w-0">
            <div className="text-sm font-semibold">Offline Vault Protection</div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Ask your phone to never auto-clear your Life OS data
            </div>
          </div>
        </div>
        <button type="button" onClick={handleStorage} className="cursor-pointer shrink-0">
          {badge(Boolean(perms?.persistentStorage), 'Protected', 'Protect')}
        </button>
      </div>

      {feedback && (
        <p className="text-xs font-semibold px-1 pt-1" style={{ color: 'var(--accent-primary)' }}>
          {feedback}
        </p>
      )}
    </div>
  );
}
