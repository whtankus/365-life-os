import type { FileCategory, FileFolder, StoredFileRecord } from '../types/lifeOs';
import { db } from '../db/database';

export const FILE_CATEGORIES: FileCategory[] = [
  'Programming',
  'Java and Spring Boot',
  'Mathematics',
  'Physics',
  'Astronomy',
  'Chess',
  'English',
  'Personal documents',
  'Business',
  'Research',
  'Other',
];

export function suggestFileCategory(name: string, textSample = ''): FileCategory {
  const hay = `${name} ${textSample.slice(0, 600)}`.toLowerCase();
  if (/(java|spring|spring boot|jpa|maven|gradle|hibernate|servlet)/.test(hay)) return 'Java and Spring Boot';
  if (/(code|sql|dsa|algorithm|python|typescript|react|api|git|docker|\.ts|\.js|\.java|\.py)/.test(hay)) return 'Programming';
  if (/(math|algebra|calculus|geometry|trigonometry|probability|statistics|equation|matrix)/.test(hay)) return 'Mathematics';
  if (/(physics|mechanics|quantum|relativity|thermodynamics|electromagnetism|force|energy)/.test(hay)) return 'Physics';
  if (/(astronomy|cosmology|galaxy|planet|orbit|star|telescope|nasa|cosmos)/.test(hay)) return 'Astronomy';
  if (/(chess|pgn|elo|gambit|sicilian|tactics|endgame|opening)/.test(hay)) return 'Chess';
  if (/(english|grammar|essay|vocabulary|writing|speaking|literature)/.test(hay)) return 'English';
  if (/(finance|economics|business|startup|invoice|budget|market)/.test(hay)) return 'Business';
  if (/(research|paper|study|experiment|thesis|citation|abstract)/.test(hay)) return 'Research';
  if (/(resume|cv|passport|id|certificate|personal|tax|medical)/.test(hay)) return 'Personal documents';
  return 'Other';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function uploadLocalFile(
  file: File,
  folderId: string | null = null
): Promise<StoredFileRecord> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const isTextLike =
    file.type.startsWith('text/') ||
    ['txt', 'md', 'csv', 'json', 'ts', 'tsx', 'js', 'java', 'py', 'sql', 'xml', 'html'].includes(ext);

  let textContent: string | undefined;
  let dataUrl: string | undefined;

  if (isTextLike && file.size <= 2 * 1024 * 1024) {
    textContent = await file.text();
  } else if (file.size <= 8 * 1024 * 1024) {
    dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
  }

  const suggested = suggestFileCategory(file.name, textContent ?? '');
  const now = new Date().toISOString();
  const record: StoredFileRecord = {
    id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
    extension: ext,
    sizeBytes: file.size,
    folderId,
    category: suggested,
    suggestedCategory: suggested,
    tags: ext ? [ext] : [],
    favorite: false,
    textContent,
    dataUrl,
    bookmarks: [],
    createdAt: now,
    updatedAt: now,
  };
  await db.files.put(record);
  return record;
}

export async function createFolder(name: string, parentId: string | null = null): Promise<FileFolder> {
  const folder: FileFolder = {
    id: `fld-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: name.trim() || 'New Folder',
    parentId,
    createdAt: new Date().toISOString(),
  };
  await db.fileFolders.put(folder);
  return folder;
}

export async function duplicateFile(file: StoredFileRecord): Promise<void> {
  const now = new Date().toISOString();
  await db.files.put({
    ...file,
    id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: `Copy of ${file.name}`,
    createdAt: now,
    updatedAt: now,
  });
}
