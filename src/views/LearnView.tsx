import { useEffect, useState } from 'react';
import { BookOpen, FolderOpen, GraduationCap, Keyboard } from 'lucide-react';
import type {
  AcademyCourse,
  CareerProject,
  CelebrationEvent,
  FileFolder,
  Goal,
  KnowledgeItem,
  StoredFileRecord,
  TypingSession,
} from '../types/lifeOs';
import { Button } from '../components/ui/Button';
import { AcademyPanel } from '../components/knowledge/AcademyPanel';
import { TypingPracticePanel } from '../components/learn/TypingPracticePanel';
import { FilesManagerPanel } from '../components/files/FilesManagerPanel';
import { KnowledgeView } from './KnowledgeView';

export type LearnTabId = 'academy' | 'typing' | 'library' | 'files';

interface LearnViewProps {
  todayKey: string;
  courses: AcademyCourse[];
  items: KnowledgeItem[];
  typingSessions: TypingSession[];
  files?: StoredFileRecord[];
  folders?: FileFolder[];
  goals?: Goal[];
  projects?: CareerProject[];
  dailyStudyTargetMinutes?: number;
  initialTab?: LearnTabId;
  onXpGain?: (amount: number, label: string) => void;
  onCelebrations?: (events: CelebrationEvent[]) => void;
}

export function LearnView({
  todayKey,
  courses,
  items,
  typingSessions,
  files = [],
  folders = [],
  goals = [],
  projects = [],
  dailyStudyTargetMinutes = 60,
  initialTab = 'academy',
  onXpGain,
  onCelebrations,
}: LearnViewProps) {
  const [tab, setTab] = useState<LearnTabId>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Learn, Typing & Files</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Structured learning paths, typing trainer, flashcards, and document vault.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={tab === 'academy' ? 'primary' : 'secondary'} onClick={() => setTab('academy')}>
            <GraduationCap className="w-4 h-4" /> Academy ({courses.length})
          </Button>
          <Button size="sm" variant={tab === 'typing' ? 'primary' : 'secondary'} onClick={() => setTab('typing')}>
            <Keyboard className="w-4 h-4" /> Typing
          </Button>
          <Button size="sm" variant={tab === 'files' ? 'primary' : 'secondary'} onClick={() => setTab('files')}>
            <FolderOpen className="w-4 h-4" /> Files ({files.length})
          </Button>
          <Button size="sm" variant={tab === 'library' ? 'primary' : 'secondary'} onClick={() => setTab('library')}>
            <BookOpen className="w-4 h-4" /> Notes ({items.length})
          </Button>
        </div>
      </div>

      {tab === 'academy' && (
        <AcademyPanel courses={courses} dailyStudyTargetMinutes={dailyStudyTargetMinutes} />
      )}
      {tab === 'typing' && (
        <TypingPracticePanel
          todayKey={todayKey}
          sessions={typingSessions}
          onXpGain={onXpGain}
          onCelebrations={onCelebrations}
        />
      )}
      {tab === 'files' && (
        <FilesManagerPanel
          files={files}
          folders={folders}
          courses={courses}
          goals={goals}
          projects={projects}
        />
      )}
      {tab === 'library' && (
        <KnowledgeView todayKey={todayKey} items={items} courses={courses} initialSection="library" hideHeader />
      )}
    </div>
  );
}
