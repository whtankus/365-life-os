import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Check, ChevronLeft, ChevronRight, Plus, Search, Trash2 } from 'lucide-react';
import type {
  AcademyCourse,
  CalendarEvent,
  CalendarEventKind,
  CareerProject,
  Goal,
  Habit,
  RecurrenceRule,
} from '../types/lifeOs';
import { db } from '../db/database';
import { addDays, formatDisplayDate, getWeekDates, parseDateKey, toDateKey } from '../utils/date';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

interface CalendarViewProps {
  todayKey: string;
  events: CalendarEvent[];
  goals: Goal[];
  projects: CareerProject[];
  courses: AcademyCourse[];
  habits: Habit[];
}

const EVENT_KINDS: CalendarEventKind[] = [
  'time-block',
  'habit',
  'goal',
  'project',
  'course',
  'fitness',
  'personal',
];

function occursOnDate(ev: CalendarEvent, dateKey: string): boolean {
  if (ev.date === dateKey) return true;
  if (ev.date > dateKey) return false;
  if (ev.recurrence === 'daily') return true;
  if (ev.recurrence === 'weekdays') {
    const day = parseDateKey(dateKey).getDay();
    return day >= 1 && day <= 5;
  }
  if (ev.recurrence === 'weekly') {
    return parseDateKey(ev.date).getDay() === parseDateKey(dateKey).getDay();
  }
  return false;
}

export function CalendarView({
  todayKey,
  events,
  goals,
  projects,
  courses,
  habits,
}: CalendarViewProps) {
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day' | 'agenda'>('week');
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [kindFilter, setKindFilter] = useState<'all' | CalendarEventKind>('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Event form
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayKey);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [kind, setKind] = useState<CalendarEventKind>('time-block');
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('none');
  const [reminder, setReminder] = useState(15);
  const [linkedId, setLinkedId] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDate(selectedDate);
    setStartTime('09:00');
    setEndTime('10:00');
    setKind('time-block');
    setRecurrence('none');
    setReminder(15);
    setLinkedId('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      await db.calendarEvents.update(editingId, {
        title: title.trim(),
        date,
        startTime,
        endTime,
        kind,
        recurrence,
        reminderMinutesBefore: reminder,
        linkedId: linkedId || undefined,
      });
    } else {
      await db.calendarEvents.add({
        id: `evt-${Date.now()}`,
        title: title.trim(),
        date,
        startTime,
        endTime,
        kind,
        recurrence,
        reminderMinutesBefore: reminder,
        completed: false,
        linkedId: linkedId || undefined,
        createdAt: new Date().toISOString(),
      });
    }
    resetForm();
    setShowForm(false);
  };

  const startEdit = (ev: CalendarEvent) => {
    setEditingId(ev.id);
    setTitle(ev.title);
    setDate(ev.date);
    setStartTime(ev.startTime);
    setEndTime(ev.endTime);
    setKind(ev.kind);
    setRecurrence(ev.recurrence);
    setReminder(ev.reminderMinutesBefore ?? 15);
    setLinkedId(ev.linkedId ?? '');
    setShowForm(true);
  };

  const q = search.trim().toLowerCase();
  const filteredEvents = useMemo(
    () =>
      events.filter((ev) => {
        if (kindFilter !== 'all' && ev.kind !== kindFilter) return false;
        if (q && !ev.title.toLowerCase().includes(q)) return false;
        return true;
      }),
    [events, kindFilter, q]
  );

  const weekDates = getWeekDates(selectedDate);
  const selectedDt = parseDateKey(selectedDate);
  const monthStart = new Date(selectedDt.getFullYear(), selectedDt.getMonth(), 1);
  const daysInMonth = new Date(selectedDt.getFullYear(), selectedDt.getMonth() + 1, 0).getDate();
  const firstWeekdayOffset = (monthStart.getDay() + 6) % 7; // Mon=0
  const monthCells = Array.from({ length: daysInMonth }, (_, i) =>
    toDateKey(new Date(selectedDt.getFullYear(), selectedDt.getMonth(), i + 1))
  );

  const todayTimeline = filteredEvents
    .filter((ev) => occursOnDate(ev, selectedDate))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const linkableOptions = [
    ...goals.map((g) => ({ id: g.id, label: `Goal: ${g.title}` })),
    ...projects.map((p) => ({ id: p.id, label: `Project: ${p.title}` })),
    ...courses.map((c) => ({ id: c.id, label: `Course: ${c.title}` })),
    ...habits.map((h) => ({ id: h.id, label: `Habit: ${h.title}` })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendar & Life Scheduler</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Time blocks, recurring routines, and linked goal commitments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1">
            {(['month', 'week', 'day', 'agenda'] as const).map((m) => (
              <Button
                key={m}
                size="sm"
                variant={viewMode === m ? 'primary' : 'secondary'}
                onClick={() => setViewMode(m)}
                className="capitalize"
              >
                {m}
              </Button>
            ))}
          </div>
          <Button
            onClick={() => {
              resetForm();
              setShowForm((v) => !v);
            }}
          >
            <Plus className="w-4 h-4" /> New Event
          </Button>
        </div>
      </div>

      {/* Filters & Date Navigator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button size="icon" variant="secondary" aria-label="Previous" onClick={() => setSelectedDate(addDays(selectedDate, viewMode === 'month' ? -28 : viewMode === 'week' ? -7 : -1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="tertiary" onClick={() => setSelectedDate(todayKey)}>
            Today
          </Button>
          <Button size="icon" variant="secondary" aria-label="Next" onClick={() => setSelectedDate(addDays(selectedDate, viewMode === 'month' ? 28 : viewMode === 'week' ? 7 : 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <span className="text-sm font-bold ml-1">{formatDisplayDate(selectedDate)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 min-h-[38px] px-3 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="bg-transparent text-xs outline-none w-32 sm:w-44"
            />
          </div>
          <select
            aria-label="Filter by event category"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as 'all' | CalendarEventKind)}
            className="min-h-[38px] px-3 rounded-xl text-xs font-semibold border outline-none capitalize"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <option value="all">All Types</option>
            {EVENT_KINDS.map((k) => (
              <option key={k} value={k} className="capitalize">{k}</option>
            ))}
          </select>
        </div>
      </div>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleSave} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Event or time-block title"
                className="min-h-[40px] px-3 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="date"
                aria-label="Event date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[40px] px-3 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <div className="flex gap-2">
                <input type="time" aria-label="Start time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="flex-1 min-h-[40px] px-2 rounded-xl text-xs border outline-none" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }} />
                <input type="time" aria-label="End time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="flex-1 min-h-[40px] px-2 rounded-xl text-xs border outline-none" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <select aria-label="Event type" value={kind} onChange={(e) => setKind(e.target.value as CalendarEventKind)} className="min-h-[38px] px-2.5 rounded-xl border capitalize" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                {EVENT_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
              <select aria-label="Recurrence" value={recurrence} onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)} className="min-h-[38px] px-2.5 rounded-xl border capitalize" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                <option value="none">No repeat</option>
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekly">Weekly</option>
              </select>
              <select aria-label="Linked goal or project" value={linkedId} onChange={(e) => setLinkedId(e.target.value)} className="min-h-[38px] px-2.5 rounded-xl border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                <option value="">Link to goal/course (optional)</option>
                {linkableOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
              <input
                type="number"
                aria-label="Reminder minutes before"
                min={0}
                max={120}
                value={reminder}
                onChange={(e) => setReminder(Number(e.target.value) || 0)}
                placeholder="Reminder mins"
                className="min-h-[38px] px-2.5 rounded-xl border tabular-nums"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" variant="primary">{editingId ? 'Update Event' : 'Save Event'}</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Calendar Views */}
      {viewMode === 'month' && (
        <Card className="p-4">
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstWeekdayOffset }).map((_, i) => <div key={`empty-${i}`} />)}
            {monthCells.map((d) => {
              const dayEvents = filteredEvents.filter((ev) => occursOnDate(ev, d));
              const isSelected = d === selectedDate;
              return (
                <button
                  key={d}
                  onClick={() => setSelectedDate(d)}
                  className="min-h-[62px] p-1.5 rounded-xl border text-left flex flex-col justify-between cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--tint-sage)' : 'var(--bg-elevated)',
                    borderColor: d === todayKey ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <span className="text-xs font-bold tabular-nums">{Number(d.slice(-2))}</span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-black/10 truncate tabular-nums">
                      {dayEvents.length} evt
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {viewMode === 'week' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {weekDates.map((d) => {
            const dayEvts = filteredEvents
              .filter((ev) => occursOnDate(ev, d))
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            return (
              <Card
                key={d}
                className="p-3 space-y-2 cursor-pointer"
                style={{
                  borderColor: d === selectedDate ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  backgroundColor: d === todayKey ? 'var(--tint-sage)' : 'var(--bg-surface)',
                }}
                onClick={() => setSelectedDate(d)}
              >
                <div className="text-xs font-bold tabular-nums">{formatDisplayDate(d)}</div>
                <div className="space-y-1.5">
                  {dayEvts.length === 0 ? (
                    <div className="text-[11px] opacity-60">Open</div>
                  ) : (
                    dayEvts.map((ev) => (
                      <div key={ev.id} className="rounded-lg p-1.5 text-[11px]" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                        <div className="font-semibold truncate">{ev.title}</div>
                        <div className="opacity-75 tabular-nums">{ev.startTime}</div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Selected Day Timeline (shown in Day, Week, Month) */}
      {viewMode !== 'agenda' && (
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <CalendarIcon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              Timeline · {formatDisplayDate(selectedDate)}
            </h2>
            <span className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {todayTimeline.length} scheduled
            </span>
          </div>

          {todayTimeline.length === 0 ? (
            <p className="text-xs py-3" style={{ color: 'var(--text-secondary)' }}>
              No events scheduled for this day.
            </p>
          ) : (
            <div className="space-y-2">
              {todayTimeline.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2"
                  style={{
                    backgroundColor: ev.completed ? 'var(--tint-sage)' : 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => db.calendarEvents.update(ev.id, { completed: !ev.completed })}
                      aria-label={`Mark ${ev.title} complete`}
                      className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: ev.completed ? 'var(--accent-primary)' : 'transparent',
                        borderColor: 'var(--accent-primary)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      {ev.completed && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <div className="min-w-0">
                      <div className={`text-sm font-semibold truncate ${ev.completed ? 'line-through opacity-75' : ''}`}>
                        {ev.title}
                      </div>
                      <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {ev.startTime}–{ev.endTime} · {ev.kind}
                        {ev.recurrence !== 'none' ? ` · ${ev.recurrence}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button size="sm" variant="tertiary" onClick={() => startEdit(ev)}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => db.calendarEvents.update(ev.id, { date: addDays(ev.date, 1) })}>
                      +1d
                    </Button>
                    <Button size="icon" variant="ghost" aria-label="Delete event" onClick={() => db.calendarEvents.delete(ev.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Agenda View */}
      {viewMode === 'agenda' && (
        <Card className="p-5 space-y-2.5">
          <h2 className="text-base font-bold">Upcoming Agenda</h2>
          {filteredEvents.length === 0 ? (
            <p className="text-xs py-4" style={{ color: 'var(--text-secondary)' }}>No matching events.</p>
          ) : (
            [...filteredEvents]
              .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
              .map((ev) => (
                <div key={ev.id} className="rounded-xl border p-3 flex items-center justify-between gap-2 text-xs" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <div className="font-bold text-sm">{ev.title}</div>
                    <div className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {ev.date} · {ev.startTime}–{ev.endTime} · {ev.kind}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="tertiary" onClick={() => startEdit(ev)}>Edit</Button>
                    <Button size="icon" variant="ghost" aria-label="Delete event" onClick={() => db.calendarEvents.delete(ev.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))
          )}
        </Card>
      )}
    </div>
  );
}
