import type { CalendarEvent, DevicePermissionsState } from '../types/lifeOs';
import { db } from '../db/database';
import { getAndroidUsageAccessStatus, syncAndroidUsageForDate } from '../utils/androidUsageBridge';
import { toDateKey } from '../utils/date';

let activeWakeLock: { release: () => Promise<void> } | null = null;

export async function checkDevicePermissions(): Promise<DevicePermissionsState> {
  const existing = (await db.profile.get('default'))?.devicePermissions;

  const notifications: DevicePermissionsState['notifications'] =
    typeof window !== 'undefined' && 'Notification' in window
      ? (Notification.permission as DevicePermissionsState['notifications'])
      : 'unsupported';

  let persistentStorage = existing?.persistentStorage ?? false;
  if (typeof navigator !== 'undefined' && navigator.storage?.persisted) {
    try {
      persistentStorage = await navigator.storage.persisted();
    } catch {
      // ignore
    }
  }

  const usage = await getAndroidUsageAccessStatus();
  const phoneUsage: DevicePermissionsState['phoneUsage'] = usage.permissionGranted
    ? 'granted'
    : usage.available
    ? 'prompt'
    : existing?.phoneUsage === 'granted'
    ? 'granted'
    : 'prompt';

  return {
    notifications,
    persistentStorage,
    wakeLock: existing?.wakeLock ?? ('wakeLock' in navigator),
    phoneUsage,
    calendarSync: existing?.calendarSync ?? false,
    notesSync: existing?.notesSync ?? false,
    clockReminders: existing?.clockReminders ?? false,
    lastSyncedAt: existing?.lastSyncedAt,
  };
}

export async function savePermissionsPatch(patch: Partial<DevicePermissionsState>): Promise<DevicePermissionsState> {
  const current = await checkDevicePermissions();
  const next: DevicePermissionsState = {
    ...current,
    ...patch,
    lastSyncedAt: new Date().toISOString(),
  };
  await db.profile.update('default', { devicePermissions: next });
  return next;
}

export async function requestNotificationsPermission(): Promise<DevicePermissionsState['notifications']> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    await savePermissionsPatch({ notifications: 'unsupported' });
    return 'unsupported';
  }
  const result = await Notification.requestPermission();
  await savePermissionsPatch({ notifications: result, clockReminders: result === 'granted' });
  if (result === 'granted') {
    try {
      new Notification('365 Life OS Connected', {
        body: 'Daily streak reminders, focus timers, and schedule alerts are now active.',
        icon: '/favicon.svg',
      });
    } catch {
      // ServiceWorker-only environments may throw on direct constructor
    }
  }
  return result;
}

export async function requestPersistentStorage(): Promise<boolean> {
  let granted = false;
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    try {
      granted = await navigator.storage.persist();
    } catch {
      granted = false;
    }
  }
  await savePermissionsPatch({ persistentStorage: granted });
  return granted;
}

export async function requestPhoneUsagePermission(): Promise<{ granted: boolean; message: string }> {
  const cap = (window as unknown as {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        UsageStats?: {
          requestPermission?: () => Promise<{ granted: boolean }>;
        };
      };
    };
  }).Capacitor;

  if (cap?.isNativePlatform?.() && cap.Plugins?.UsageStats?.requestPermission) {
    try {
      const res = await cap.Plugins.UsageStats.requestPermission();
      if (res.granted) {
        const log = await syncAndroidUsageForDate(toDateKey());
        if (log) await db.digitalWellbeingLogs.put(log);
        await savePermissionsPatch({ phoneUsage: 'granted' });
        return { granted: true, message: 'Phone usage access granted and synced.' };
      }
      return { granted: false, message: 'Please allow Usage Access in Android Settings.' };
    } catch {
      return { granted: false, message: 'Could not open Android Usage Access prompt.' };
    }
  }

  // Web/PWA fallback: mark Screen Time check-in permission enabled
  await savePermissionsPatch({ phoneUsage: 'granted' });
  return {
    granted: true,
    message: 'Screen-time tracking enabled in Digital Wellbeing (native UsageStats auto-syncs on Android app).',
  };
}

export async function toggleWakeLock(enable: boolean): Promise<boolean> {
  if (!enable) {
    if (activeWakeLock) {
      await activeWakeLock.release().catch(() => {});
      activeWakeLock = null;
    }
    await savePermissionsPatch({ wakeLock: false });
    return false;
  }
  const nav = navigator as Navigator & {
    wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
  };
  if (nav.wakeLock?.request) {
    try {
      activeWakeLock = await nav.wakeLock.request('screen');
      await savePermissionsPatch({ wakeLock: true });
      return true;
    } catch {
      // Fallback: save preference so Focus Room requests it when visible
    }
  }
  await savePermissionsPatch({ wakeLock: true });
  return true;
}

/** Parse standard .ics calendar text and import events into Dexie. */
export async function importIcsCalendar(icsText: string): Promise<number> {
  const blocks = icsText.split(/BEGIN:VEVENT/i).slice(1);
  const events: CalendarEvent[] = [];
  const today = toDateKey();

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i].split(/END:VEVENT/i)[0] ?? '';
    const summaryMatch = block.match(/SUMMARY[^:]*:(.+)/i);
    const dtMatch = block.match(/DTSTART[^:]*:(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/i);
    if (!summaryMatch) continue;

    const title = summaryMatch[1].replace(/\\,/g, ',').replace(/\\n/g, ' ').trim();
    const date = dtMatch ? `${dtMatch[1]}-${dtMatch[2]}-${dtMatch[3]}` : today;
    const startTime = dtMatch?.[4] && dtMatch?.[5] ? `${dtMatch[4]}:${dtMatch[5]}` : '09:00';
    const endHour = String((Number(startTime.slice(0, 2)) + 1) % 24).padStart(2, '0');
    const endTime = `${endHour}:${startTime.slice(3, 5)}`;

    events.push({
      id: `ics-${Date.now()}-${i}`,
      title,
      date,
      startTime,
      endTime,
      kind: 'personal',
      recurrence: 'none',
      completed: false,
      createdAt: new Date().toISOString(),
    });
  }

  if (events.length > 0) {
    await db.calendarEvents.bulkPut(events);
  }
  await savePermissionsPatch({ calendarSync: true });
  return events.length;
}

export function exportCalendarToIcs(events: CalendarEvent[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//365 Life OS//Calendar Export//EN',
  ];
  for (const ev of events) {
    const ymd = ev.date.replace(/-/g, '');
    const hhmm = ev.startTime ? `${ev.startTime.replace(':', '')}00` : '090000';
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@365lifeos`,
      `DTSTART:${ymd}T${hhmm}`,
      `SUMMARY:${ev.title.replace(/,/g, '\\,')}`,
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export async function importNoteFromClipboard(): Promise<{ ok: boolean; title?: string; message: string }> {
  if (!navigator.clipboard?.readText) {
    return { ok: false, message: 'Clipboard access is unavailable in this browser. Use file import instead.' };
  }
  try {
    const text = (await navigator.clipboard.readText()).trim();
    if (!text) {
      return { ok: false, message: 'Clipboard is empty. Copy a note first, then tap Import.' };
    }
    const firstLine = text.split(/\r?\n/)[0].slice(0, 60) || 'Imported Phone Note';
    await db.knowledgeItems.add({
      id: `know-clip-${Date.now()}`,
      kind: 'note',
      category: 'programming',
      title: firstLine,
      content: text,
      tags: ['phone-import'],
      progressPct: 0,
      minutesStudied: 0,
      createdAt: new Date().toISOString(),
    });
    await savePermissionsPatch({ notesSync: true });
    return { ok: true, title: firstLine, message: `Imported note "${firstLine}" into Knowledge.` };
  } catch {
    return { ok: false, message: 'Clipboard permission was denied. You can also import .txt or .md files.' };
  }
}

export async function importNoteFile(filename: string, content: string): Promise<string> {
  const title = filename.replace(/\.(md|txt)$/i, '').trim() || 'Imported Note';
  await db.knowledgeItems.add({
    id: `know-file-${Date.now()}`,
    kind: 'note',
    category: 'programming',
    title,
    content: content.trim(),
    tags: ['imported'],
    progressPct: 0,
    minutesStudied: 0,
    createdAt: new Date().toISOString(),
  });
  await savePermissionsPatch({ notesSync: true });
  return title;
}
