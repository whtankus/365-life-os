import type { DigitalWellbeingLog } from '../../types/lifeOs';
import { Card } from '../ui/Card';
export function HourlyUsageChart({log}:{log?:DigitalWellbeingLog}) {
 const mins=log?.hourlyMinutes, unlocks=log?.hourlyUnlocks;
 if(!mins||mins.length!==24) return <Card className="p-4 space-y-2"><div className="text-sm font-bold">Hourly phone activity</div><p className="text-xs" style={{color:'var(--text-secondary)'}}>Hourly history appears after syncing real Android activity. Manual entries are not converted into estimates.</p></Card>;
 const max=Math.max(1,...mins), total=mins.reduce((a,b)=>a+b,0), peak=mins.indexOf(max);
 return <Card className="p-4 space-y-3">
  <div className="flex items-end justify-between"><div><div className="text-sm font-bold">Hourly phone activity</div><div className="text-[11px]" style={{color:'var(--text-secondary)'}}>Local device time · 24-hour timeline</div></div><strong className="text-xl tabular-nums">{Math.floor(total/60)}h {total%60}m</strong></div>
  <div className="grid grid-cols-12 sm:grid-cols-[repeat(24,minmax(0,1fr))] gap-1.5 items-end h-32">{mins.map((v,h)=><div key={h} title={`${h}:00 · ${v} min · ${unlocks?.[h]??0} unlocks`} className="h-full min-w-0 flex flex-col justify-end items-center gap-1"><div className="w-full flex-1 flex items-end"><div className="w-full rounded-t-md" style={{height:`${Math.max(v?3:1,v/max*100)}%`,background:v?'var(--accent-primary)':'var(--bg-hover)'}}/></div><span className="text-[8px] tabular-nums" style={{color:'var(--text-secondary)'}}>{h%3===0?(h%12||12)+(h<12?'a':'p'):''}</span></div>)}</div>
  <div className="flex flex-wrap gap-3 text-[10px]" style={{color:'var(--text-secondary)'}}><span>{unlocks?.reduce((a,b)=>a+b,0)??0} unlocks</span><span>Peak: {peak%12||12}{peak<12?' AM':' PM'}</span><span>{mins[peak]} min in peak hour</span></div>
  {unlocks?.length===24&&<div className="grid grid-cols-12 sm:grid-cols-[repeat(24,minmax(0,1fr))] gap-1">{unlocks.map((v,h)=><div key={h} title={`${h}:00 · ${v} unlocks`} className="rounded px-0.5 py-1 text-center text-[9px] tabular-nums" style={{background:v?'var(--tint-lavender)':'var(--bg-elevated)'}}>{v||'·'}</div>)}</div>}
  <p className="text-[10px]" style={{color:'var(--text-secondary)'}}>Hourly bars use Android foreground/background events; app totals use UsageStatsManager. Android may omit some system activity.</p>
 </Card>;
}
