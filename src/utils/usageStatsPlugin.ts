import { Capacitor, registerPlugin } from '@capacitor/core';
import type { DigitalWellbeingLog } from '../types/lifeOs';

interface UsageStatsPlugin {
  checkPermission(): Promise<{ granted: boolean }>;
  requestPermission(): Promise<{ granted: boolean }>;
  getDailyUsage(options: { date: string }): Promise<DigitalWellbeingLog>;
}

export const UsageStats = registerPlugin<UsageStatsPlugin>('UsageStats');
export const isNativeAndroid = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
