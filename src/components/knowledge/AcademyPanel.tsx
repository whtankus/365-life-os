import { useState } from 'react';
import { Award, Bookmark, BookOpen, Check, ExternalLink, GraduationCap, HelpCircle, Plus } from 'lucide-react';
import type { AcademyCourse, AcademySubject } from '../../types/lifeOs';
import { COURSE_CATEGORIES, getCategoryForSubject } from '../../data/starterCourses';
import { db } from '../../db/database';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface AcademyPanelProps {
  courses: AcademyCourse[];
  dailyStudyTargetMinutes?: number;
}

const SUBJECTS: AcademySubject[] = [
  'Java',
  'Spring Boot',
  'SQL',
  'DSA',
  'OOP',
  'Computer Networks',
  'Git & GitHub',
  'Arithmetic',
  'Algebra',
  'Geometry',
  'Trigonometry',
  'Calculus',
  'Probability',
  'Statistics',
  'Mathematics',
  'Physics',
  'Thermodynamics',
  'Quantum Mechanics',
  'Relativity',
  'Astronomy',
  'Cosmology',
  'English',
  'Writing',
  'Speaking',
  'Economics',
  'Finance',
  'Entrepreneurship',
  'Psychology',
  'Critical Thinking',
  'History',
  'Archaeology',
  'Other',
];

export function AcademyPanel({ courses, dailyStudyTargetMinutes = 60 }: AcademyPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(courses[0]?.id ?? null);
  const [showForm, setShowForm] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [revealedQuizId, setRevealedQuizId] = useState<string | null>(null);

  // New course form
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<AcademySubject>('Java');
  const [description, setDescription] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [lessonsInput, setLessonsInput] = useState('Foundations, Core Practice, Applied Project');

  // Add lesson to selected course
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonMins, setNewLessonMins] = useState(30);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const lessons = lessonsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((t, idx) => ({
        id: `l-${Date.now()}-${idx}`,
        title: t,
        durationMinutes: 30,
        completed: false,
      }));

    const id = `course-${Date.now()}`;
    await db.courses.add({
      id,
      title: title.trim(),
      subject,
      description: description.trim(),
      externalUrl: externalUrl.trim() || undefined,
      studyMinutes: 0,
      modules: [{ id: `mod-${Date.now()}`, title: 'Module 1', lessons }],
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setDescription('');
    setExternalUrl('');
    setShowForm(false);
    setSelectedId(id);
  };

  const toggleLesson = async (course: AcademyCourse, moduleId: string, lessonId: string) => {
    const updatedModules = course.modules.map((m) =>
      m.id !== moduleId
        ? m
        : {
            ...m,
            lessons: m.lessons.map((l) =>
              l.id === lessonId ? { ...l, completed: !l.completed } : l
            ),
          }
    );

    const allLessons = updatedModules.flatMap((m) => m.lessons);
    const allDone = allLessons.length > 0 && allLessons.every((l) => l.completed);
    const targetLesson = course.modules
      .find((m) => m.id === moduleId)
      ?.lessons.find((l) => l.id === lessonId);
    const deltaMins = targetLesson && !targetLesson.completed ? targetLesson.durationMinutes : 0;

    await db.courses.update(course.id, {
      modules: updatedModules,
      studyMinutes: course.studyMinutes + deltaMins,
      certificateIssuedAt: allDone ? course.certificateIssuedAt ?? new Date().toISOString() : undefined,
    });
  };

  const handleAddLesson = async (course: AcademyCourse, e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle.trim()) return;
    const updated = [...course.modules];
    if (updated.length === 0) {
      updated.push({ id: `mod-${Date.now()}`, title: 'Module 1', lessons: [] });
    }
    updated[0] = {
      ...updated[0],
      lessons: [
        ...updated[0].lessons,
        {
          id: `l-${Date.now()}`,
          title: newLessonTitle.trim(),
          durationMinutes: Math.max(5, newLessonMins),
          completed: false,
        },
      ],
    };
    await db.courses.update(course.id, {
      modules: updated,
      certificateIssuedAt: undefined,
    });
    setNewLessonTitle('');
  };

  const toggleBookmark = async (course: AcademyCourse, moduleId: string, lessonId: string) => {
    const updatedModules = course.modules.map((m) =>
      m.id !== moduleId
        ? m
        : {
            ...m,
            lessons: m.lessons.map((l) => (l.id === lessonId ? { ...l, bookmarked: !l.bookmarked } : l)),
          }
    );
    await db.courses.update(course.id, { modules: updatedModules });
  };

  const filtered = courses.filter(
    (c) => categoryFilter === 'all' || getCategoryForSubject(c.subject) === categoryFilter
  );
  const selectedCourse = filtered.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const totalStudyMins = courses.reduce((a, c) => a + c.studyMinutes, 0);
  const totalCompletedLessons = courses.reduce(
    (a, c) => a + c.modules.flatMap((m) => m.lessons).filter((l) => l.completed).length,
    0
  );

  const getCourseStats = (c: AcademyCourse) => {
    const lessons = c.modules.flatMap((m) => m.lessons);
    const done = lessons.filter((l) => l.completed).length;
    const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
    return { done, total: lessons.length, pct };
  };

  return (
    <div className="space-y-5">
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <div>
            <div className="text-sm font-bold">
              {totalCompletedLessons} lessons completed · {Math.round((totalStudyMins / 60) * 10) / 10}h studied
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Daily study target: {dailyStudyTargetMinutes}m/day across {COURSE_CATEGORIES.length} disciplines
            </div>
          </div>
        </div>
        <Button size="sm" onClick={() => setShowForm((v) => !v)}>
          <Plus className="w-4 h-4" /> New Course
        </Button>
      </Card>

      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" variant={categoryFilter === 'all' ? 'primary' : 'tertiary'} onClick={() => setCategoryFilter('all')}>
          All ({courses.length})
        </Button>
        {COURSE_CATEGORIES.map((g) => (
          <Button
            key={g.category}
            size="sm"
            variant={categoryFilter === g.category ? 'primary' : 'tertiary'}
            onClick={() => setCategoryFilter(g.category)}
          >
            {g.category}
          </Button>
        ))}
      </div>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleCreateCourse} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Course title"
                className="min-h-[40px] px-3 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <select
                aria-label="Course subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value as AcademySubject)}
                className="min-h-[40px] px-3 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="External course URL (optional)"
                className="min-h-[40px] px-3 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Course description"
              className="w-full min-h-[40px] px-3 rounded-xl text-sm border outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <input
              type="text"
              value={lessonsInput}
              onChange={(e) => setLessonsInput(e.target.value)}
              placeholder="Lessons separated by commas"
              className="w-full min-h-[40px] px-3 rounded-xl text-sm border outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Create Course</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Course List */}
        <div className="lg:col-span-5 space-y-2.5">
          {filtered.map((c) => {
            const st = getCourseStats(c);
            const active = selectedCourse?.id === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className="w-full text-left rounded-2xl border p-4 space-y-2 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--tint-sage)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: active ? 'var(--ink-on-tint)' : 'var(--text-primary)',
                }}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                  <span>{c.subject}</span>
                  <span className="tabular-nums">{st.pct}%</span>
                </div>
                <div className="font-bold text-sm">{c.title}</div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(37,53,45,0.12)' }}>
                  <div className="h-full rounded-full" style={{ width: `${st.pct}%`, backgroundColor: 'var(--accent-primary)' }} />
                </div>
                <div className="text-[11px] opacity-75 tabular-nums">
                  {st.done}/{st.total} lessons · {c.studyMinutes}m studied
                </div>
              </button>
            );
          })}
        </div>

        {/* Course Detail & Certificate */}
        <div className="lg:col-span-7">
          {selectedCourse && (
            <Card className="p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
                    {selectedCourse.subject}
                  </div>
                  <h3 className="text-lg font-bold">{selectedCourse.title}</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {selectedCourse.description}
                  </p>
                </div>
                {selectedCourse.externalUrl && (
                  <a
                    href={selectedCourse.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                  >
                    Resource <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {selectedCourse.certificateIssuedAt && (
                <div
                  className="rounded-2xl border p-4 flex items-center gap-3"
                  style={{ backgroundColor: 'var(--tint-butter)', color: 'var(--ink-on-tint)', borderColor: 'var(--accent-primary)' }}
                >
                  <Award className="w-8 h-8 shrink-0" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider">Certificate of Completion</div>
                    <div className="text-sm font-bold">{selectedCourse.title}</div>
                    <div className="text-[11px] opacity-80">
                      Earned {selectedCourse.certificateIssuedAt.slice(0, 10)} · {selectedCourse.studyMinutes}m studied
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {selectedCourse.modules.map((mod) => (
                  <div key={mod.id} className="space-y-1.5">
                    <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                      <GraduationCap className="w-3.5 h-3.5" /> {mod.title}
                    </div>
                    {mod.lessons.map((l) => (
                      <div
                        key={l.id}
                        className="rounded-xl border px-3 py-2.5 text-xs space-y-1.5"
                        style={{
                          backgroundColor: l.completed ? 'var(--tint-sage)' : 'var(--bg-elevated)',
                          borderColor: l.completed ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => toggleLesson(selectedCourse, mod.id, l.id)}
                            className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                          >
                            <span
                              className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: l.completed ? 'var(--accent-primary)' : 'transparent',
                                borderColor: 'var(--accent-primary)',
                                color: 'var(--accent-contrast)',
                              }}
                            >
                              {l.completed && <Check className="w-3 h-3" />}
                            </span>
                            <span className={l.completed ? 'line-through opacity-75 font-medium truncate' : 'font-medium truncate'}>
                              {l.title}
                            </span>
                          </button>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {l.quizQuestion && (
                              <button
                                type="button"
                                onClick={() => setRevealedQuizId(revealedQuizId === l.id ? null : l.id)}
                                className="p-1 rounded hover:bg-black/5 cursor-pointer"
                                title="Quick Quiz"
                                aria-label="Quick Quiz"
                              >
                                <HelpCircle className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleBookmark(selectedCourse, mod.id, l.id)}
                              className="p-1 rounded hover:bg-black/5 cursor-pointer"
                              title={l.bookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
                              aria-label="Bookmark lesson"
                            >
                              <Bookmark
                                className="w-3.5 h-3.5"
                                fill={l.bookmarked ? 'var(--reward)' : 'none'}
                                style={{ color: l.bookmarked ? 'var(--reward)' : 'var(--text-secondary)' }}
                              />
                            </button>
                            <span className="tabular-nums opacity-75">{l.durationMinutes}m</span>
                          </div>
                        </div>
                        {l.readingSummary && (
                          <p className="text-[11px] pl-6" style={{ color: 'var(--text-secondary)' }}>
                            {l.readingSummary}
                          </p>
                        )}
                        {revealedQuizId === l.id && l.quizQuestion && (
                          <div className="ml-6 p-2 rounded-lg text-[11px]" style={{ backgroundColor: 'var(--bg-surface)' }}>
                            <div className="font-bold">Quiz: {l.quizQuestion}</div>
                            {l.quizAnswer && <div className="mt-0.5 opacity-80">Answer: {l.quizAnswer}</div>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <form onSubmit={(e) => handleAddLesson(selectedCourse, e)} className="flex gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <input
                  type="text"
                  value={newLessonTitle}
                  onChange={(e) => setNewLessonTitle(e.target.value)}
                  placeholder="Add lesson..."
                  className="flex-1 min-h-[38px] px-3 rounded-xl text-xs border outline-none"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  aria-label="Lesson minutes"
                  min={5}
                  value={newLessonMins}
                  onChange={(e) => setNewLessonMins(Number(e.target.value) || 20)}
                  className="w-16 min-h-[38px] px-2 rounded-xl text-xs border text-center tabular-nums"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <Button type="submit" size="sm" variant="secondary">Add</Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
