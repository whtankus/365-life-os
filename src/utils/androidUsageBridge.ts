import type { DigitalWellbeingLog } from '../types/lifeOs';
import { isNativeAndroid, UsageStats } from './usageStatsPlugin';
export interface UsageAccessStatus { available:boolean; platform:'android-capacitor'|'web-pwa'; permissionGranted:boolean; reason:string; }
export async function getAndroidUsageAccessStatus():Promise<UsageAccessStatus>{
 if(!isNativeAndroid()) return {available:false,platform:'web-pwa',permissionGranted:false,reason:'System-wide app usage is available only in the installed Android app, not in a browser or PWA.'};
 try { const {granted}=await UsageStats.checkPermission(); return {available:true,platform:'android-capacitor',permissionGranted:granted,reason:granted?'Android Usage Access is enabled.':'Allow Usage Access for 365 LIFE OS in Android Settings to import real app activity.'}; }
 catch { return {available:false,platform:'android-capacitor',permissionGranted:false,reason:'The Android UsageStats plugin is not available in this build. Install the latest Android APK.'}; }
}
export async function requestAndroidUsageAccess():Promise<boolean>{ if(!isNativeAndroid())return false; return Boolean((await UsageStats.requestPermission()).granted); }
export async function syncAndroidUsageForDate(dateKey:string):Promise<DigitalWellbeingLog|null>{if(!isNativeAndroid())return null;try{return await UsageStats.getDailyUsage({date:dateKey});}catch{return null;}}
