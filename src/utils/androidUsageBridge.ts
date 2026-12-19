import type { DigitalWellbeingLog } from '../types/lifeOs';

export interface UsageAccessStatus {
  available: boolean;
  platform: 'android-capacitor' | 'web-pwa';
  permissionGranted: boolean;
  reason: string;
}

interface CapacitorWindow {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: {
      UsageStats?: {
        checkPermission?: () => Promise<{ granted: boolean }>;
        requestPermission?: () => Promise<{ granted: boolean }>;
        getDailyUsage?: (opts: { date: string }) => Promise<DigitalWellbeingLog | null>;
      };
    };
  };
}

export async function getAndroidUsageAccessStatus(): Promise<UsageAccessStatus> {
  if (typeof window === 'undefined') {
    return {
      available: false,
      platform: 'web-pwa',
      permissionGranted: false,
      reason: 'Unavailable outside browser environment.',
    };
  }

  const cap = (window as unknown as CapacitorWindow).Capacitor;
  const isNative = Boolean(cap?.isNativePlatform?.());
  const plugin = cap?.Plugins?.UsageStats;

  if (!isNative || !plugin) {
    return {
      available: false,
      platform: 'web-pwa',
      permissionGranted: false,
      reason:
        'Browser PWAs cannot read system-wide app usage. Automatic tracking requires the Android Capacitor build with UsageStatsManager permission.',
    };
  }

  try {
    const res = await plugin.checkPermission?.();
    const granted = Boolean(res?.granted);
    return {
      available: true,
      platform: 'android-capacitor',
      permissionGranted: granted,
      reason: granted
        ? 'Android Usage Access is enabled.'
        : 'Usage Access permission is required in Android Settings to read UsageStatsManager.',
    };
  } catch {
    return {
      available: false,
      platform: 'android-capacitor',
      permissionGranted: false,
      reason: 'Could not query Android UsageStatsManager plugin.',
    };
  }
}

export async function syncAndroidUsageForDate(dateKey: string): Promise<DigitalWellbeingLog | null> {
  const cap = (window as unknown as CapacitorWindow).Capacitor;
  const plugin = cap?.Plugins?.UsageStats;
  if (!plugin?.getDailyUsage) return null;
  try {
    return await plugin.getDailyUsage({ date: dateKey });
  } catch {
    return null;
  }
}
