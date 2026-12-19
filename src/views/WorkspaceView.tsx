import { useState } from 'react';
import { Archive, Check, Code2, ExternalLink, Plus, Timer } from 'lucide-react';
import type { CareerProject, UserProfile } from '../types/lifeOs';
import { db } from '../db/database';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PillarSvgIcon } from '../components/SvgIcons';

interface WorkspaceViewProps {
  profile: UserProfile;
  projects: CareerProject[];
  onOpenFocusRoom: () => void;
}

export function WorkspaceView({ profile, projects, onOpenFocusRoom }: WorkspaceViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techInput, setTechInput] = useState('Java, Spring Boot');
  const [githubUrl, setGithubUrl] = useState('');
  const [deadline, setDeadline] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'completed' | 'archived'>('active');

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await db.projects.add({
      id: `proj-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      status: 'in-progress',
      techStack: techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: githubUrl.trim() || undefined,
      deadline: deadline || undefined,
      codingMinutes: 0,
      milestones: [
        { id: `pm-${Date.now()}-1`, title: 'Architecture & setup', completed: false },
        { id: `pm-${Date.now()}-2`, title: 'Core implementation & tests', completed: false },
      ],
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setDescription('');
    setGithubUrl('');
    setDeadline('');
    setShowForm(false);
  };

  const handleLogCoding = async (project: CareerProject, mins: number) => {
    await db.projects.update(project.id, {
      codingMinutes: project.codingMinutes + mins,
    });
  };

  const handleToggleProjectMilestone = async (project: CareerProject, milestoneId: string) => {
    const updated = project.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    await db.projects.update(project.id, { milestones: updated });
  };

  const visibleProjects = projects.filter((p) => {
    if (statusFilter === 'active') return p.status === 'in-progress' || p.status === 'todo';
    return p.status === statusFilter;
  });

  const totalCodingMins = projects.reduce((acc, p) => acc + p.codingMinutes, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Career Workspace</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Engineering projects, Java & Spring Boot tracks, and deep work.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onOpenFocusRoom}>
            <Timer className="w-4 h-4" /> Deep Work Timer
          </Button>
          <Button variant="primary" onClick={() => setShowForm((v) => !v)}>
            <Plus className="w-4 h-4" /> New Project
          </Button>
        </div>
      </div>

      {/* Skill Progression & Coding Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className="rounded-2xl p-5 border space-y-3"
          style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider opacity-75">Java Track</span>
            <PillarSvgIcon pillar="career" className="w-6 h-6" color="#244B3A" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold tabular-nums">{profile.javaProgressPct ?? 0}%</span>
            <input
              aria-label="Java learning progress percentage"
              type="range"
              min={0}
              max={100}
              step={5}
              value={profile.javaProgressPct ?? 0}
              onChange={(e) => db.profile.update('default', { javaProgressPct: Number(e.target.value) })}
              className="w-28 accent-[#244B3A]"
            />
          </div>
        </div>

        <div
          className="rounded-2xl p-5 border space-y-3"
          style={{ backgroundColor: 'var(--tint-lavender)', color: 'var(--ink-on-tint)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider opacity-75">Spring Boot Track</span>
            <Code2 className="w-5 h-5" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold tabular-nums">{profile.springBootProgressPct ?? 0}%</span>
            <input
              aria-label="Spring Boot learning progress percentage"
              type="range"
              min={0}
              max={100}
              step={5}
              value={profile.springBootProgressPct ?? 0}
              onChange={(e) => db.profile.update('default', { springBootProgressPct: Number(e.target.value) })}
              className="w-28 accent-[#244B3A]"
            />
          </div>
        </div>

        <Card className="p-5 flex flex-col justify-between">
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Logged Project Coding
          </div>
          <div className="text-3xl font-extrabold tabular-nums mt-1">
            {(totalCodingMins / 60).toFixed(1)}h
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {totalCodingMins} minutes across {projects.length} {projects.length === 1 ? 'project' : 'projects'}
          </div>
        </Card>
      </section>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleCreateProject} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Project title"
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="Technologies (comma-separated)"
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short project summary"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="GitHub repository URL (optional)"
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="date"
                aria-label="Project deadline"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Create Project</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(['active', 'completed', 'archived'] as const).map((st) => (
          <Button
            key={st}
            size="sm"
            variant={statusFilter === st ? 'primary' : 'tertiary'}
            onClick={() => setStatusFilter(st)}
            className="capitalize"
          >
            {st}
          </Button>
        ))}
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleProjects.map((proj) => (
          <Card key={proj.id} className="p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">{proj.title}</h3>
                {proj.description && (
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {proj.description}
                  </p>
                )}
              </div>
              {proj.githubUrl && (
                <a
                  href={proj.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open GitHub repository"
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-primary)' }}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {proj.techStack.map((tech) => (
                <span
                  key={tech}
                  className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg"
                  style={{ backgroundColor: 'var(--tint-sage)', color: 'var(--ink-on-tint)' }}
                >
                  {tech}
                </span>
              ))}
              {proj.deadline && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-lg tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
                  Due {proj.deadline}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {proj.milestones.map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleToggleProjectMilestone(proj, m.id)}
                  className="w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: m.completed ? 'var(--tint-sage)' : 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <Check className={`w-3.5 h-3.5 ${m.completed ? 'opacity-100' : 'opacity-25'}`} />
                  <span className={m.completed ? 'line-through opacity-75' : ''}>{m.title}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {proj.codingMinutes}m coded
              </span>
              <div className="flex gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => handleLogCoding(proj, 30)}>
                  +30m Code
                </Button>
                {proj.status !== 'completed' && (
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => db.projects.update(proj.id, { status: 'completed' })}
                  >
                    Complete
                  </Button>
                )}
                {proj.status !== 'archived' && (
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Archive project"
                    onClick={() => db.projects.update(proj.id, { status: 'archived' })}
                  >
                    <Archive className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
        {visibleProjects.length === 0 && (
          <Card className="p-8 text-center text-sm md:col-span-2" style={{ color: 'var(--text-secondary)' }}>
            No {statusFilter} projects yet.
          </Card>
        )}
      </div>
    </div>
  );
}
