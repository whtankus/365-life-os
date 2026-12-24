import type { CalendarEvent, DevicePermissionsState } from '../types/lifeOs';
import { db } from '../db/database';
import { getAndroidUsageAccessStatus, requestAndroidUsageAccess, syncAndroidUsageForDate } from '../utils/androidUsageBridge';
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
  const status = await getAndroidUsageAccessStatus();
  if (!status.available) {
    await savePermissionsPatch({ phoneUsage: 'unavailable' });
    return { granted: false, message: 'Install the Android app to enable system-wide phone usage tracking. Browser/PWA mode cannot read other apps.' };
  }
  try {
    const granted = await requestAndroidUsageAccess();
    if (!granted) {
      await savePermissionsPatch({ phoneUsage: 'prompt' });
      return { granted: false, message: 'Usage Access was not enabled. Turn it on for 365 LIFE OS in Android Settings, then return to the app.' };
    }
    const log = await syncAndroidUsageForDate(toDateKey());
    if (log) await db.digitalWellbeingLogs.put(log);
    await savePermissionsPatch({ phoneUsage: 'granted' });
    return { granted: true, message: log ? 'Usage Access enabled. Real Android usage has been synced.' : 'Usage Access enabled. No usage events were returned for today yet.' };
  } catch {
    await savePermissionsPatch({ phoneUsage: 'prompt' });
    return { granted: false, message: 'Could not complete Android Usage Access. Reopen Device Permissions and try again.' };
  }
}

