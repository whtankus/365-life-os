import { useState } from 'react';
import { BookOpen, Clock, Layers, Plus, RotateCw, Search, Trash2 } from 'lucide-react';
import type { AcademyCourse, KnowledgeCategory, KnowledgeItem, KnowledgeKind } from '../types/lifeOs';
import { db } from '../db/database';
import { addDays } from '../utils/date';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { AcademyPanel } from '../components/knowledge/AcademyPanel';

interface KnowledgeViewProps {
  todayKey: string;
  items: KnowledgeItem[];
  courses: AcademyCourse[];
  initialSection?: 'academy' | 'library';
  hideHeader?: boolean;
}

const CATEGORIES: KnowledgeCategory[] = [
  'mathematics',
  'science',
  'astronomy',
  'history',
  'psychology',
  'economics',
  'programming',
  'english',
];

export function KnowledgeView({
  todayKey,
  items,
  courses,
  initialSection = 'academy',
  hideHeader = false,
}: KnowledgeViewProps) {
  const [section, setSection] = useState<'academy' | 'library'>(initialSection);
  const [kindFilter, setKindFilter] = useState<'all' | KnowledgeKind>('all');
  const [catFilter, setCatFilter] = useState<'all' | KnowledgeCategory>('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  // Form
  const [kind, setKind] = useState<KnowledgeKind>('note');
  const [category, setCategory] = useState<KnowledgeCategory>('mathematics');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [answer, setAnswer] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await db.knowledgeItems.add({
      id: `know-${Date.now()}`,
      kind,
      category,
      title: title.trim(),
      content: content.trim(),
      answer: kind === 'flashcard' ? answer.trim() : undefined,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      progressPct: 0,
      minutesStudied: 0,
      nextReviewDate: kind === 'flashcard' ? todayKey : undefined,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setContent('');
    setAnswer('');
    setTagsInput('');
    setShowForm(false);
  };

  const handleStudyMinutes = async (item: KnowledgeItem, mins: number) => {
    await db.knowledgeItems.update(item.id, {
      minutesStudied: item.minutesStudied + mins,
      progressPct: Math.min(100, item.progressPct + 10),
    });
  };

  const handleScheduleNextReview = async (item: KnowledgeItem, daysAhead: number) => {
    await db.knowledgeItems.update(item.id, {
      nextReviewDate: addDays(todayKey, daysAhead),
      minutesStudied: item.minutesStudied + 5,
    });
  };

  const totalMins = items.reduce((acc, i) => acc + i.minutesStudied, 0);
  const dueFlashcards = items.filter(
    (i) => i.kind === 'flashcard' && (!i.nextReviewDate || i.nextReviewDate <= todayKey)
  ).length;

  const q = search.trim().toLowerCase();
  const filtered = items.filter((i) => {
    if (kindFilter !== 'all' && i.kind !== kindFilter) return false;
    if (catFilter !== 'all' && i.category !== catFilter) return false;
    if (
      q &&
      !i.title.toLowerCase().includes(q) &&
      !i.content.toLowerCase().includes(q) &&
      !i.tags.some((t) => t.toLowerCase().includes(q))
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {!hideHeader && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Learning Academy & Knowledge</h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Structured courses, lessons, notes, books, and flashcards.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant={section === 'academy' ? 'primary' : 'secondary'} onClick={() => setSection('academy')}>
              Academy ({courses.length})
            </Button>
            <Button size="sm" variant={section === 'library' ? 'primary' : 'secondary'} onClick={() => setSection('library')}>
              Library & Cards ({items.length})
            </Button>
            {section === 'library' && (
              <Button size="sm" onClick={() => setShowForm((v) => !v)}>
                <Plus className="w-4 h-4" /> Add Entry
              </Button>
            )}
          </div>
        </div>
      )}
      {hideHeader && section === 'library' && (
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setShowForm((v) => !v)}>
            <Plus className="w-4 h-4" /> Add Note / Flashcard
          </Button>
        </div>
      )}

      {section === 'academy' ? (
        <AcademyPanel courses={courses} />
      ) : (
        <>

      {/* Analytics Strip */}
      <section className="grid grid-cols-3 gap-3.5">
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Library
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">{items.length}</div>
        </div>
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75 flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> Study Time
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">{(totalMins / 60).toFixed(1)}h</div>
        </div>
        <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--tint-butter)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75 flex items-center gap-1.5">
            <Layers className="w-4 h-4" /> Due Cards
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">{dueFlashcards}</div>
        </div>
      </section>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                aria-label="Entry kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as KnowledgeKind)}
                className="min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none capitalize"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <option value="note">Note</option>
                <option value="book">Book</option>
                <option value="course">Course</option>
                <option value="flashcard">Flashcard</option>
              </select>
              <select
                aria-label="Subject category"
                value={category}
                onChange={(e) => setCategory(e.target.value as KnowledgeCategory)}
                className="min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none capitalize"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="capitalize">
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="min-h-[42px] px-3 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={kind === 'flashcard' ? 'Question / Prompt' : 'Title'}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <textarea
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Notes, key takeaways, or context"
              className="w-full px-3.5 py-2 rounded-xl text-sm border outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            {kind === 'flashcard' && (
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Flashcard answer (back)"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            )}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save to Library</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Search & Filters */}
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
            placeholder="Search notes, books, tags..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>
        <select
          aria-label="Filter by type"
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value as 'all' | KnowledgeKind)}
          className="min-h-[42px] px-3 rounded-xl text-xs font-semibold border outline-none capitalize"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        >
          <option value="all">All Types</option>
          <option value="note">Notes</option>
          <option value="book">Books</option>
          <option value="course">Courses</option>
          <option value="flashcard">Flashcards</option>
        </select>
        <select
          aria-label="Filter by subject"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as 'all' | KnowledgeCategory)}
          className="min-h-[42px] px-3 rounded-xl text-xs font-semibold border outline-none capitalize"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        >
          <option value="all">All Subjects</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="capitalize">{c}</option>
          ))}
        </select>
      </div>

      {/* Knowledge Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const flipped = Boolean(flippedIds[item.id]);
          return (
            <Card key={item.id} className="p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg"
                    style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)' }}
                  >
                    {item.kind} · {item.category}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => db.knowledgeItems.delete(item.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <h3 className="text-base font-bold">{item.title}</h3>
                {item.content && (
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.content}
                  </p>
                )}

                {item.kind === 'flashcard' && (
                  <div
                    className="rounded-xl p-3 border text-xs space-y-2"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">
                        {flipped ? `Answer: ${item.answer || '—'}` : 'Tap Reveal to test recall'}
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setFlippedIds((f) => ({ ...f, [item.id]: !f[item.id] }))}
                      >
                        <RotateCw className="w-3.5 h-3.5" /> {flipped ? 'Hide' : 'Reveal'}
                      </Button>
                    </div>
                    {flipped && (
                      <div className="flex gap-1.5 pt-1">
                        <Button size="sm" variant="tertiary" onClick={() => handleScheduleNextReview(item, 1)}>
                          Review 1d
                        </Button>
                        <Button size="sm" variant="primary" onClick={() => handleScheduleNextReview(item, 4)}>
                          Got it (4d)
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] px-2 py-0.5 rounded-md"
                        style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t text-xs tabular-nums" style={{ borderColor: 'var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {item.minutesStudied}m studied · {item.progressPct}%
                </span>
                <Button size="sm" variant="secondary" onClick={() => handleStudyMinutes(item, 20)}>
                  +20m Study
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
}
