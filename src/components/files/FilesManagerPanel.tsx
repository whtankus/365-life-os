import { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  Maximize2,
  Search,
  Star,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  AcademyCourse,
  CareerProject,
  FileCategory,
  FileFolder,
  Goal,
  StoredFileRecord,
} from '../../types/lifeOs';
import { db } from '../../db/database';
import {
  createFolder,
  duplicateFile,
  FILE_CATEGORIES,
  formatBytes,
  uploadLocalFile,
} from '../../services/fileManager';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface FilesManagerPanelProps {
  files: StoredFileRecord[];
  folders: FileFolder[];
  courses: AcademyCourse[];
  goals: Goal[];
  projects: CareerProject[];
}

export function FilesManagerPanel({
  files,
  folders,
  courses,
  goals,
  projects,
}: FilesManagerPanelProps) {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | FileCategory>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [draggingOver, setDraggingOver] = useState(false);
  const [viewerFile, setViewerFile] = useState<StoredFileRecord | null>(null);
  const [viewerZoom, setViewerZoom] = useState(100);
  const [viewerPage, setViewerPage] = useState(1);
  const [docSearch, setDocSearch] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalBytes = files.reduce((a, f) => a + f.sizeBytes, 0);

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    let count = 0;
    for (const f of Array.from(fileList)) {
      await uploadLocalFile(f, currentFolderId);
      count += 1;
    }
    flash(`Uploaded ${count} ${count === 1 ? 'file' : 'files'} locally.`);
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await createFolder(newFolderName, currentFolderId);
    setNewFolderName('');
    setShowFolderInput(false);
  };

  const openFile = async (f: StoredFileRecord) => {
    const now = new Date().toISOString();
    await db.files.update(f.id, { lastOpenedAt: now });
    setViewerFile({ ...f, lastOpenedAt: now });
    setViewerZoom(100);
    setViewerPage(1);
    setDocSearch('');
  };

  const recentFiles = useMemo(
    () =>
      [...files]
        .filter((f) => f.lastOpenedAt)
        .sort((a, b) => (b.lastOpenedAt ?? '').localeCompare(a.lastOpenedAt ?? ''))
        .slice(0, 4),
    [files]
  );

  const subFolders = folders.filter((fld) => fld.parentId === currentFolderId);
  const currentFolder = folders.find((f) => f.id === currentFolderId) ?? null;

  const q = search.trim().toLowerCase();
  const filteredFiles = files.filter((f) => {
    if (!q && catFilter === 'all' && !onlyFavorites && f.folderId !== currentFolderId) return false;
    if (onlyFavorites && !f.favorite) return false;
    if (catFilter !== 'all' && f.category !== catFilter) return false;
    if (
      q &&
      !f.name.toLowerCase().includes(q) &&
      !f.category.toLowerCase().includes(q) &&
      !(f.textContent?.toLowerCase().includes(q) ?? false) &&
      !f.tags.some((t) => t.toLowerCase().includes(q))
    ) {
      return false;
    }
    return true;
  });

  // Chunk text content into readable pages (~1800 chars per page)
  const viewerPages = useMemo(() => {
    if (!viewerFile?.textContent) return [];
    const txt = viewerFile.textContent;
    const size = 1800;
    const pages: string[] = [];
    for (let i = 0; i < txt.length; i += size) {
      pages.push(txt.slice(i, i + size));
    }
    return pages.length ? pages : [''];
  }, [viewerFile]);

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.txt,.md,.csv,.xlsx,.pptx,.zip,image/*,audio/*,video/*"
        onChange={(e) => {
          handleFilesSelected(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Top Storage & Actions Bar */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <HardDrive className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <div>
            <div className="text-sm font-bold">
              {files.length} files · {folders.length} folders · {formatBytes(totalBytes)} local storage
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Stored privately in your browser vault. Never uploaded to external AI services.
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setShowFolderInput((v) => !v)}>
            <FolderPlus className="w-4 h-4" /> New Folder
          </Button>
          <Button size="sm" variant="primary" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4" /> Upload Files
          </Button>
        </div>
      </Card>

      {showFolderInput && (
        <form onSubmit={handleCreateFolder} className="flex gap-2">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name (e.g. Spring Boot Notes)..."
            className="flex-1 text-sm"
          />
          <Button type="submit" size="sm">Create</Button>
          <Button size="sm" variant="ghost" onClick={() => setShowFolderInput(false)}>Cancel</Button>
        </form>
      )}

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDraggingOver(true);
        }}
        onDragLeave={() => setDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDraggingOver(false);
          handleFilesSelected(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className="rounded-2xl border-2 border-dashed p-4 text-center text-xs cursor-pointer transition-colors"
        style={{
          borderColor: draggingOver ? 'var(--accent-primary)' : 'var(--border-subtle)',
          backgroundColor: draggingOver ? 'var(--tint-lavender)' : 'var(--bg-elevated)',
          color: 'var(--text-secondary)',
        }}
      >
        Drag & drop PDF, DOCX, TXT, MD, CSV, XLSX, PPTX, ZIP, Images, Audio or Video here—or click to browse.
      </div>

      {feedback && (
        <div className="text-xs font-semibold px-1" style={{ color: 'var(--accent-primary)' }}>
          {feedback}
        </div>
      )}

      {/* Recent Files */}
      {recentFiles.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Recent:
          </span>
          {recentFiles.map((f) => (
            <button
              key={f.id}
              onClick={() => openFile(f)}
              className="chip text-xs cursor-pointer hover:opacity-80"
            >
              {f.name}
            </button>
          ))}
        </div>
      )}

      {/* Search, Favorites & Category Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="flex items-center gap-2 px-3 min-h-[38px] rounded-xl border flex-1 min-w-[200px]"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files by name, content, or tag..."
            className="bare-input flex-1 min-w-0 bg-transparent text-xs outline-none"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as 'all' | FileCategory)}
          className="text-xs min-h-[38px]"
        >
          <option value="all">All Categories</option>
          {FILE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <Button
          size="sm"
          variant={onlyFavorites ? 'primary' : 'secondary'}
          onClick={() => setOnlyFavorites((v) => !v)}
        >
          <Star className="w-3.5 h-3.5" /> Favorites
        </Button>
      </div>

      {/* Breadcrumbs */}
      {currentFolder && (
        <div className="flex items-center gap-2 text-xs font-semibold">
          <button onClick={() => setCurrentFolderId(null)} className="underline cursor-pointer" style={{ color: 'var(--accent-primary)' }}>
            Root
          </button>
          <span>/</span>
          <span>{currentFolder.name}</span>
        </div>
      )}

      {/* Folders Grid */}
      {subFolders.length > 0 && !q && catFilter === 'all' && !onlyFavorites && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {subFolders.map((fld) => (
            <div
              key={fld.id}
              className="row cursor-pointer"
              onClick={() => setCurrentFolderId(fld.id)}
            >
              <span className="flex items-center gap-2 text-xs font-bold truncate">
                <Folder className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <span className="truncate">{fld.name}</span>
              </span>
              <button
                type="button"
                aria-label={`Delete folder ${fld.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  db.fileFolders.delete(fld.id);
                }}
                className="p-1 opacity-60 hover:opacity-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Files List */}
      {filteredFiles.length === 0 ? (
        <Card className="p-8 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
          No files here yet. Upload study PDFs, notes, spreadsheets, or media above.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredFiles.map((f) => (
            <Card key={f.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <FileText className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
                  <div className="min-w-0">
                    {renamingId === f.id ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (renameValue.trim()) {
                            await db.files.update(f.id, { name: renameValue.trim(), updatedAt: new Date().toISOString() });
                          }
                          setRenamingId(null);
                        }}
                        className="flex gap-1"
                      >
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="text-xs px-2 py-1"
                          autoFocus
                        />
                        <Button type="submit" size="sm">Save</Button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openFile(f)}
                        className="text-sm font-bold text-left hover:underline truncate block max-w-full cursor-pointer"
                      >
                        {f.name}
                      </button>
                    )}
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {formatBytes(f.sizeBytes)} · {f.category}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Toggle favorite"
                    onClick={() => db.files.update(f.id, { favorite: !f.favorite })}
                  >
                    <Star className="w-3.5 h-3.5" fill={f.favorite ? 'var(--reward)' : 'none'} style={{ color: f.favorite ? 'var(--reward)' : 'var(--text-secondary)' }} />
                  </Button>
                  <Button size="icon" variant="ghost" aria-label="Open viewer" onClick={() => openFile(f)}>
                    <Maximize2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" aria-label="Duplicate file" onClick={() => duplicateFile(f)}>
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Delete file"
                    onClick={() => db.files.delete(f.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" style={{ color: 'var(--danger)' }} />
                  </Button>
                </div>
              </div>

              {/* Category Override & Attachments */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <select
                  aria-label={`Category for ${f.name}`}
                  value={f.category}
                  onChange={(e) => db.files.update(f.id, { category: e.target.value as FileCategory })}
                  className="text-[11px] py-1 px-2"
                >
                  {FILE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  aria-label={`Attach ${f.name} to course`}
                  value={f.linkedCourseId ?? ''}
                  onChange={(e) => db.files.update(f.id, { linkedCourseId: e.target.value || undefined })}
                  className="text-[11px] py-1 px-2 max-w-[140px]"
                >
                  <option value="">Attach course...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <select
                  aria-label={`Attach ${f.name} to goal or project`}
                  value={f.linkedGoalId ?? f.linkedProjectId ?? ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (!v) db.files.update(f.id, { linkedGoalId: undefined, linkedProjectId: undefined });
                    else if (goals.some((g) => g.id === v)) db.files.update(f.id, { linkedGoalId: v, linkedProjectId: undefined });
                    else if (projects.some((p) => p.id === v)) db.files.update(f.id, { linkedProjectId: v, linkedGoalId: undefined });
                  }}
                  className="text-[11px] py-1 px-2 max-w-[140px]"
                >
                  <option value="">Attach goal/project...</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>Goal: {g.title}</option>
                  ))}
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>Project: {p.title}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setRenamingId(f.id);
                    setRenameValue(f.name);
                  }}
                  className="underline cursor-pointer ml-auto"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Rename
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Full-Screen Document Viewer Modal */}
      {viewerFile && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={viewerFile.name}
          onClick={() => setViewerFile(null)}
        >
          <div
            className="w-full max-w-5xl h-[88vh] rounded-2xl border flex flex-col overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Viewer Toolbar */}
            <div className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">{viewerFile.name}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {viewerFile.category} · {formatBytes(viewerFile.sizeBytes)}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {viewerPages.length > 0 && (
                  <input
                    type="text"
                    value={docSearch}
                    onChange={(e) => setDocSearch(e.target.value)}
                    placeholder="Find in doc..."
                    className="text-xs px-2.5 py-1 w-32"
                  />
                )}
                <Button size="icon" variant="secondary" aria-label="Zoom out" onClick={() => setViewerZoom((z) => Math.max(60, z - 15))}>
                  <ZoomOut className="w-3.5 h-3.5" />
                </Button>
                <span className="text-xs font-bold tabular-nums">{viewerZoom}%</span>
                <Button size="icon" variant="secondary" aria-label="Zoom in" onClick={() => setViewerZoom((z) => Math.min(180, z + 15))}>
                  <ZoomIn className="w-3.5 h-3.5" />
                </Button>
                {viewerPages.length > 1 && (
                  <>
                    <Button size="icon" variant="secondary" aria-label="Previous page" onClick={() => setViewerPage((p) => Math.max(1, p - 1))}>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </Button>
                    <span className="text-xs tabular-nums">
                      {viewerPage}/{viewerPages.length}
                    </span>
                    <Button size="icon" variant="secondary" aria-label="Next page" onClick={() => setViewerPage((p) => Math.min(viewerPages.length, p + 1))}>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="secondary"
                      aria-label="Bookmark page"
                      onClick={async () => {
                        const set = new Set(viewerFile.bookmarks ?? []);
                        set.has(viewerPage) ? set.delete(viewerPage) : set.add(viewerPage);
                        const next = [...set];
                        await db.files.update(viewerFile.id, { bookmarks: next });
                        setViewerFile({ ...viewerFile, bookmarks: next });
                      }}
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={viewerFile.bookmarks?.includes(viewerPage) ? 'var(--reward)' : 'none'}
                      />
                    </Button>
                  </>
                )}
                <Button size="icon" variant="ghost" aria-label="Close viewer" onClick={() => setViewerFile(null)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Viewer Body */}
            <div className="flex-1 overflow-auto p-4 sm:p-6 space-y-4">
              {viewerFile.textContent !== undefined ? (
                <pre
                  className="whitespace-pre-wrap font-mono leading-relaxed"
                  style={{ fontSize: `${(13 * viewerZoom) / 100}px` }}
                >
                  {docSearch.trim()
                    ? viewerFile.textContent
                        .split('\n')
                        .filter((line) => line.toLowerCase().includes(docSearch.trim().toLowerCase()))
                        .join('\n') || 'No matching lines found.'
                    : viewerPages[viewerPage - 1] ?? ''}
                </pre>
              ) : viewerFile.dataUrl && viewerFile.mimeType.startsWith('image/') ? (
                <div className="flex justify-center">
                  <img
                    src={viewerFile.dataUrl}
                    alt={viewerFile.name}
                    style={{ width: `${viewerZoom}%`, maxWidth: 'none' }}
                    className="rounded-xl"
                  />
                </div>
              ) : viewerFile.dataUrl && viewerFile.mimeType === 'application/pdf' ? (
                <iframe
                  src={viewerFile.dataUrl}
                  title={viewerFile.name}
                  className="w-full h-full min-h-[60vh] rounded-xl border"
                />
              ) : viewerFile.dataUrl && viewerFile.mimeType.startsWith('audio/') ? (
                <audio controls src={viewerFile.dataUrl} className="w-full" />
              ) : viewerFile.dataUrl && viewerFile.mimeType.startsWith('video/') ? (
                <video controls src={viewerFile.dataUrl} className="w-full max-h-[65vh] rounded-xl" />
              ) : (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Preview unavailable for .{viewerFile.extension} binary files. Metadata, tags, and attachments are saved locally.
                </p>
              )}
            </div>

            {/* Viewer Notes */}
            <div className="px-4 py-3 border-t flex items-center gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <input
                type="text"
                value={viewerFile.notes ?? ''}
                onChange={(e) => {
                  const notes = e.target.value;
                  setViewerFile({ ...viewerFile, notes });
                  db.files.update(viewerFile.id, { notes });
                }}
                placeholder="Add notes or highlights for this document..."
                className="flex-1 text-xs"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
