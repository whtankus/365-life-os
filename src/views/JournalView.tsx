import { useState } from 'react';
import { Feather, Lock, Plus, Search, Trash2 } from 'lucide-react';
import type { JournalEntry } from '../types/lifeOs';
import { db } from '../db/database';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

interface JournalViewProps {
  todayKey: string;
  entries: JournalEntry[];
}

const MOODS: NonNullable<JournalEntry['mood']>[] = ['calm', 'focused', 'energized', 'grateful', 'tired'];

export function JournalView({ todayKey, entries }: JournalViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'daily' | 'weekly'>('all');

  const [entryType, setEntryType] = useState<'daily' | 'weekly'>('daily');
  const [title, setTitle] = useState('');
  const [accomplished, setAccomplished] = useState('');
  const [learned, setLearned] = useState('');
  const [gratitude, setGratitude] = useState('');
  const [improveTomorrow, setImproveTomorrow] = useState('');
  const [mood, setMood] = useState<JournalEntry['mood']>('calm');
  const [energy, setEnergy] = useState<number>(4);
  const [tagsInput, setTagsInput] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.journalEntries.add({
      id: `jrn-${Date.now()}`,
      date: todayKey,
      type: entryType,
      title: title.trim() || `${entryType === 'weekly' ? 'Weekly Reflection' : 'Evening Note'} · ${todayKey}`,
      accomplished: accomplished.trim(),
      learned: learned.trim(),
      gratitude: gratitude.trim(),
      improveTomorrow: improveTomorrow.trim(),
      mood,
      energy,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setAccomplished('');
    setLearned('');
    setGratitude('');
    setImproveTomorrow('');
    setTagsInput('');
    setShowForm(false);
  };

  const q = search.trim().toLowerCase();
  const filtered = [...entries]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((e) => {
      if (typeFilter !== 'all' && e.type !== typeFilter) return false;
      if (
        q &&
        !e.title.toLowerCase().includes(q) &&
        !e.accomplished.toLowerCase().includes(q) &&
        !e.learned.toLowerCase().includes(q) &&
        !e.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Life Journal
            <span
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"
              style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)' }}
            >
              <Lock className="w-3 h-3" /> Private
            </span>
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Daily reflections, weekly reviews, and quiet clarity.
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus className="w-4 h-4" /> New Entry
        </Button>
      </div>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(['daily', 'weekly'] as const).map((t) => (
                  <Button
                    key={t}
                    size="sm"
                    variant={entryType === t ? 'primary' : 'secondary'}
                    onClick={() => setEntryType(t)}
                    className="capitalize"
                  >
                    {t} Reflection
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span style={{ color: 'var(--text-secondary)' }}>Mood (optional):</span>
                <select
                  aria-label="Mood"
                  value={mood}
                  onChange={(e) => setMood(e.target.value as JournalEntry['mood'])}
                  className="px-2.5 py-1.5 rounded-lg border capitalize outline-none"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  {MOODS.map((m) => (
                    <option key={m} value={m} className="capitalize">
                      {m}
                    </option>
                  ))}
                </select>
                <span style={{ color: 'var(--text-secondary)' }}>Energy:</span>
                <input
                  aria-label="Energy level 1 to 5"
                  type="number"
                  min={1}
                  max={5}
                  value={energy}
                  onChange={(e) => setEnergy(Math.min(5, Math.max(1, Number(e.target.value) || 3)))}
                  className="w-12 px-2 py-1 rounded-lg border text-center tabular-nums"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Entry title (optional)"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <textarea
                rows={2}
                value={accomplished}
                onChange={(e) => setAccomplished(e.target.value)}
                placeholder="What did I accomplish today?"
                className="px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <textarea
                rows={2}
                value={learned}
                onChange={(e) => setLearned(e.target.value)}
                placeholder="What did I learn?"
                className="px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <textarea
                rows={2}
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                placeholder="What am I grateful for?"
                className="px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <textarea
                rows={2}
                value={improveTomorrow}
                onChange={(e) => setImproveTomorrow(e.target.value)}
                placeholder="What should I improve tomorrow?"
                className="px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Save Entry</Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="flex items-center gap-2 flex-1 min-w-[200px] min-h-[42px] px-3 rounded-xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <Search className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search journal entries or tags..."
            className="bare-input flex-1 min-w-0 bg-transparent text-sm outline-none"
          />
        </div>
        {(['all', 'daily', 'weekly'] as const).map((t) => (
          <Button
            key={t}
            size="sm"
            variant={typeFilter === t ? 'primary' : 'tertiary'}
            onClick={() => setTypeFilter(t)}
            className="capitalize"
          >
            {t}
          </Button>
        ))}
      </div>

      {/* Entries */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <Card className="p-8 text-center space-y-2">
            <Feather className="w-7 h-7 mx-auto" style={{ color: 'var(--accent-primary)' }} />
            <div className="text-sm font-semibold">Your private journal is ready</div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Capture what you built, learned, or noticed today.
            </p>
          </Card>
        ) : (
          filtered.map((entry) => (
            <Card key={entry.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
                      {entry.type} · {entry.date}
                    </span>
                    {entry.mood && (
                      <span className="px-2 py-0.5 rounded-md capitalize" style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)' }}>
                        {entry.mood}
                      </span>
                    )}
                    {entry.energy && (
                      <span className="px-2 py-0.5 rounded-md tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
                        Energy {entry.energy}/5
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold mt-1">{entry.title}</h3>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Delete journal entry"
                  onClick={() => db.journalEntries.delete(entry.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {entry.accomplished && (
                  <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="font-bold mb-1">Accomplished</div>
                    <p style={{ color: 'var(--text-secondary)' }}>{entry.accomplished}</p>
                  </div>
                )}
                {entry.learned && (
                  <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="font-bold mb-1">Learned</div>
                    <p style={{ color: 'var(--text-secondary)' }}>{entry.learned}</p>
                  </div>
                )}
                {entry.gratitude && (
                  <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="font-bold mb-1">Gratitude</div>
                    <p style={{ color: 'var(--text-secondary)' }}>{entry.gratitude}</p>
                  </div>
                )}
                {entry.improveTomorrow && (
                  <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="font-bold mb-1">Next Focus</div>
                    <p style={{ color: 'var(--text-secondary)' }}>{entry.improveTomorrow}</p>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
