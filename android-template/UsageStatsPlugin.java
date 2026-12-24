package com.apexme.lifeos365;

import android.app.AppOpsManager;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.*;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.text.ParsePosition;
import java.text.SimpleDateFormat;
import java.util.*;

@CapacitorPlugin(name = "UsageStats")
public class UsageStatsPlugin extends Plugin {
    private boolean hasAccess() {
        AppOpsManager ops = (AppOpsManager)getContext().getSystemService(Context.APP_OPS_SERVICE);
        return ops != null && ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
            android.os.Process.myUid(), getContext().getPackageName()) == AppOpsManager.MODE_ALLOWED;
    }
    @PluginMethod public void checkPermission(PluginCall call) {
        JSObject out = new JSObject(); out.put("granted", hasAccess()); call.resolve(out);
    }
    @PluginMethod public void requestPermission(PluginCall call) {
        if (hasAccess()) { JSObject out = new JSObject(); out.put("granted", true); call.resolve(out); return; }
        Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
        intent.setData(Uri.parse("package:" + getContext().getPackageName()));
        startActivityForResult(call, intent, "usageAccessResult");
    }
    @ActivityCallback private void usageAccessResult(PluginCall call, ActivityResult result) {
        if (call != null) { JSObject out = new JSObject(); out.put("granted", hasAccess()); call.resolve(out); }
    }
    private String category(String label, String pkg, int c) {
        String s=(label+" "+pkg).toLowerCase(Locale.ROOT);
        if(c==ApplicationInfo.CATEGORY_GAME || s.matches(".*(freefire|pubg|minecraft|roblox|chess|game).*")) return "Games";
        if(c==ApplicationInfo.CATEGORY_SOCIAL || s.matches(".*(instagram|facebook|snapchat|reddit|threads).*")) return "Social";
        if(c==ApplicationInfo.CATEGORY_PRODUCTIVITY || s.matches(".*(notion|docs|sheets|github|calendar|office|todo).*")) return "Productivity";
        if(c==ApplicationInfo.CATEGORY_AUDIO || c==ApplicationInfo.CATEGORY_VIDEO || s.matches(".*(youtube|netflix|prime video|spotify|twitch).*")) return "Entertainment";
        if(s.matches(".*(duolingo|khan|coursera|udemy|academy|edclub).*")) return "Education";
        if(s.matches(".*(whatsapp|telegram|messenger|discord|phone|dialer).*")) return "Communication";
        return "Other";
    }
    private void addBuckets(long a,long b,long start,long[] buckets) {
        a=Math.max(a,start);
        while(a<b) { int h=(int)((a-start)/3600000L); long next=start+(h+1L)*3600000L;
            long end=Math.min(b,next); if(h>=0&&h<24) buckets[h]+=Math.max(0,end-a); a=end; }
    }
    @PluginMethod public void getDailyUsage(PluginCall call) {
        if(!hasAccess()){call.reject("Usage Access is not enabled.");return;}
        String date = call.getString("date");
        SimpleDateFormat parser = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
        parser.setLenient(false);
        Date parsed = date == null ? null : parser.parse(date, new ParsePosition(0));
        if (parsed == null) { call.reject("Date must use YYYY-MM-DD."); return; }
        Calendar day = Calendar.getInstance();
        day.setTime(parsed);
        day.set(Calendar.HOUR_OF_DAY, 0); day.set(Calendar.MINUTE, 0);
        day.set(Calendar.SECOND, 0); day.set(Calendar.MILLISECOND, 0);
        long start = day.getTimeInMillis();
        day.add(Calendar.DAY_OF_MONTH, 1);
        long end = day.getTimeInMillis();
        UsageStatsManager manager=(UsageStatsManager)getContext().getSystemService(Context.USAGE_STATS_SERVICE);
        if(manager==null){call.reject("UsageStatsManager unavailable.");return;}
        Map<String,UsageStats> stats=new HashMap<>();
        List<UsageStats> rows=manager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY,start,end);
        if(rows!=null) for(UsageStats s:rows) if(s.getTotalTimeInForeground()>0) stats.put(s.getPackageName(),s);
        long[] hours=new long[24]; int[] unlocks=new int[24];
        Map<String,Long> began=new HashMap<>(), longest=new HashMap<>(); Map<String,Integer> launches=new HashMap<>();
        long first=0,last=0;
        UsageEvents events=manager.queryEvents(start,end); UsageEvents.Event ev=new UsageEvents.Event();
        if(events!=null) while(events.hasNextEvent()) {
            events.getNextEvent(ev); int t=ev.getEventType(); long ts=ev.getTimeStamp(); String pkg=ev.getPackageName();
            if(t==UsageEvents.Event.KEYGUARD_HIDDEN){int h=(int)((ts-start)/3600000L);if(h>=0&&h<24)unlocks[h]++;if(first==0||ts<first)first=ts;}
            boolean fg=t==UsageEvents.Event.MOVE_TO_FOREGROUND||(Build.VERSION.SDK_INT>=29&&t==UsageEvents.Event.ACTIVITY_RESUMED);
            boolean bg=t==UsageEvents.Event.MOVE_TO_BACKGROUND||(Build.VERSION.SDK_INT>=29&&t==UsageEvents.Event.ACTIVITY_PAUSED);
            if(fg&&pkg!=null){began.put(pkg,ts);launches.put(pkg,launches.getOrDefault(pkg,0)+1);last=Math.max(last,ts);}
            else if(bg&&pkg!=null&&began.containsKey(pkg)){long s=began.remove(pkg),dur=Math.max(0,ts-s);addBuckets(s,ts,start,hours);longest.put(pkg,Math.max(longest.getOrDefault(pkg,0L),dur));}
        }
        long now=System.currentTimeMillis();
        for(Map.Entry<String,Long> e:began.entrySet()){long finish=Math.min(end,Math.max(e.getValue(),Math.min(now,end)));addBuckets(e.getValue(),finish,start,hours);longest.put(e.getKey(),Math.max(longest.getOrDefault(e.getKey(),0L),finish-e.getValue()));}
        PackageManager pm=getContext().getPackageManager(); List<String> names=new ArrayList<>(stats.keySet());
        names.sort((a,b)->Long.compare(stats.get(b).getTotalTimeInForeground(),stats.get(a).getTotalTimeInForeground()));
        JSArray apps=new JSArray(); long total=0;
        for(String pkg:names){UsageStats s=stats.get(pkg);long millis=s.getTotalTimeInForeground();if(millis<=0)continue;
            String label=pkg;int cat=ApplicationInfo.CATEGORY_UNDEFINED;
            try{ApplicationInfo info=pm.getApplicationInfo(pkg,0);label=pm.getApplicationLabel(info).toString();if(Build.VERSION.SDK_INT>=26)cat=info.category;}catch(Exception ignored){}
            JSObject a=new JSObject();a.put("appName",label);a.put("packageName",pkg);a.put("category",category(label,pkg,cat));
            a.put("minutes",Math.max(1,Math.round(millis/60000f)));a.put("launches",launches.getOrDefault(pkg,0));
            a.put("longestSessionMinutes",Math.round(longest.getOrDefault(pkg,0L)/60000f));apps.put(a);total+=millis;
        }
        JSArray hm=new JSArray(), hu=new JSArray();for(long v:hours)hm.put((int)Math.round(v/60000f));for(int v:unlocks)hu.put(v);
        JSObject out=new JSObject();out.put("date",date);out.put("source","android-usage-stats");out.put("totalMinutes",Math.round(total/60000f));
        out.put("unlockCount",Arrays.stream(unlocks).sum());if(first>0)out.put("firstUnlockTime",new SimpleDateFormat("HH:mm", Locale.ROOT).format(new Date(first)));
        if(last>0)out.put("lastActivityTime",new SimpleDateFormat("HH:mm", Locale.ROOT).format(new Date(last)));
        out.put("dailyLimitMinutes",150);out.put("apps",apps);out.put("hourlyMinutes",hm);out.put("hourlyUnlocks",hu);out.put("updatedAt",new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.ROOT).format(new Date()));call.resolve(out);
    }
}
