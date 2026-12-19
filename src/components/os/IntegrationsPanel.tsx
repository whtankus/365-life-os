import { useRef, useState } from 'react';
import { Check, ExternalLink, History, Link2, RefreshCw, Search, Unlink, Upload } from 'lucide-react';
import type { ExternalIntegration, IntegrationId, SyncHistoryRecord } from '../../types/lifeOs';
import {
  disconnectIntegration,
  importPlatformDataFile,
  PLATFORM_CATALOG,
  saveManualIntegration,
  syncIntegrationById,
  type PlatformCatalogItem,
} from '../../services/integrations';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface IntegrationsPanelProps {
  integrations: ExternalIntegration[];
  syncHistory?: SyncHistoryRecord[];
}

const CATEGORY_TABS: { id: string; label: string }[] = [
  { id: 'all', label: 'All (31)' },
  { id: 'coding', label: 'Coding' },
  { id: 'typing', label: 'Typing' },
  { id: 'learning', label: 'Learning' },
  { id: 'gaming', label: 'Chess & Gaming' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'media-fit', label: 'Media & Fitness' },
];

const SOURCE_LABELS: Record<ExternalIntegration['sourceType'], { label: string; bg: string }> = {
  'auto-api': { label: 'Live API', bg: 'var(--tint-sage)' },
  import: { label: 'Imported', bg: 'var(--tint-lavender)' },
  manual: { label: 'Manual', bg: 'var(--tint-butter)' },
  local: { label: 'Local', bg: 'var(--tint-sage)' },
  unavailable: { label: 'Backup Only', bg: 'var(--bg-elevated)' },
};

export function IntegrationsPanel({ integrations, syncHistory = [] }: IntegrationsPanelProps) {
  const byId = new Map(integrations.map((i) => [i.id, i]));
  const [catFilter, setCatFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<IntegrationId | null>(null);
  const [usernameInput, setUsernameInput] = useState('');
  const [metricDraft, setMetricDraft] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<IntegrationId | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importTarget, setImportTarget] = useState<PlatformCatalogItem | null>(null);

  const openEditor = (item: PlatformCatalogItem) => {
    const existing = byId.get(item.id);
    setEditingId(item.id);
    setUsernameInput(existing?.username ?? '');
    const draft: Record<string, string> = {};
    for (const f of item.metricFields) {
      draft[f.key] = existing?.metrics?.[f.key] !== undefined ? String(existing.metrics[f.key]) : '';
    }
    setMetricDraft(draft);
    setFeedback(null);
  };

  const handleSync = async (item: PlatformCatalogItem) => {
    setBusyId(item.id);
    setFeedback(null);
    try {
      if (item.supportsLiveApi) {
        const res = await syncIntegrationById(item, usernameInput);
        setFeedback({ text: `Synced ${item.name} (@${res.username}) via Live API.` });
      } else {
        const parsedMetrics: Record<string, string | number> = {};
        for (const f of item.metricFields) {
          const raw = metricDraft[f.key] ?? '';
          const num = Number(raw);
          parsedMetrics[f.key] = raw !== '' && Number.isFinite(num) ? num : raw || 0;
        }
        await saveManualIntegration(item, usernameInput, parsedMetrics);
        setFeedback({ text: `Saved ${item.name} progress.` });
      }
      setEditingId(null);
    } catch (err) {
      setFeedback({ text: err instanceof Error ? err.message : 'Sync failed.', isError: true });
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickRefresh = async (item: PlatformCatalogItem, conn: ExternalIntegration) => {
    if (!item.supportsLiveApi || !conn.username) return;
    setBusyId(item.id);
    try {
      await syncIntegrationById(item, conn.username);
      setFeedback({ text: `Refreshed ${item.name} (@${conn.username}).` });
    } catch (err) {
      setFeedback({ text: err instanceof Error ? err.message : 'Refresh failed.', isError: true });
    } finally {
      setBusyId(null);
    }
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !importTarget) return;
    try {
      const text = await file.text();
      await importPlatformDataFile(importTarget, file.name, text);
      setFeedback({ text: `Imported ${file.name} into ${importTarget.name}.` });
      setEditingId(null);
    } catch (err) {
      setFeedback({ text: err instanceof Error ? err.message : 'Import failed.', isError: true });
    }
    e.target.value = '';
    setImportTarget(null);
  };

  const q = search.trim().toLowerCase();
  const visible = PLATFORM_CATALOG.filter((item) => {
    if (catFilter === 'media-fit' && item.category !== 'media' && item.category !== 'fitness') return false;
    if (catFilter === 'productivity' && item.category !== 'productivity' && item.category !== 'calendar') return false;
    if (catFilter !== 'all' && catFilter !== 'media-fit' && catFilter !== 'productivity' && item.category !== catFilter) {
      return false;
    }
    if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <input ref={fileInputRef} type="file" accept=".csv,.json,.ics,.md,.txt" onChange={handleFileImport} className="hidden" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold">Connected Ecosystem ({integrations.length} active)</h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Live APIs for GitHub, GitLab, Codeforces, Stack Overflow, Chess.com & Lichess; CSV/JSON imports & manual tracking where APIs are closed.
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={() => setShowHistory((v) => !v)}>
          <History className="w-3.5 h-3.5" /> Sync History ({syncHistory.length})
        </Button>
      </div>

      {showHistory && (
        <Card className="p-4 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Recent Synchronisation History
          </div>
          {syncHistory.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>No sync events recorded yet.</p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto text-xs">
              {[...syncHistory]
                .sort((a, b) => b.syncedAt.localeCompare(a.syncedAt))
                .slice(0, 12)
                .map((h) => (
                  <div key={h.id} className="row">
                    <div className="min-w-0 truncate">
                      <b>{h.integrationName}</b> · {h.summary}
                    </div>
                    <span className="text-[10px] shrink-0" style={{ color: h.status === 'error' ? 'var(--danger)' : 'var(--text-secondary)' }}>
                      {h.syncedAt.slice(0, 16).replace('T', ' ')}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </Card>
      )}

      {/* Search & Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="flex items-center gap-2 px-3 min-h-[38px] rounded-xl border min-w-[200px] flex-1 max-w-xs"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 31 platforms..."
            className="bare-input flex-1 min-w-0 bg-transparent text-xs outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((t) => (
            <Button key={t.id} size="sm" variant={catFilter === t.id ? 'primary' : 'tertiary'} onClick={() => setCatFilter(t.id)}>
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-xs font-semibold border"
          style={{
            backgroundColor: feedback.isError ? 'var(--tint-terracotta)' : 'var(--tint-sage)',
            color: 'var(--ink-on-tint)',
            borderColor: feedback.isError ? 'var(--danger)' : 'var(--success)',
          }}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {visible.map((item) => {
          const conn = byId.get(item.id);
          const isEditing = editingId === item.id;
          const badge = SOURCE_LABELS[conn?.sourceType ?? item.defaultSource];

          return (
            <Card key={item.id} className="p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm flex items-center gap-1.5 min-w-0">
                    {conn && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--success)' }} />}
                    <span className="truncate">{item.name}</span>
                    <a
                      href={conn?.profileUrl ?? item.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${item.name}`}
                      className="opacity-60 hover:opacity-100"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <span
                    className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0"
                    style={{ backgroundColor: badge.bg, color: 'var(--ink-on-tint)' }}
                  >
                    {badge.label}
                  </span>
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {item.description}
                </p>

                {conn && !isEditing && (
                  <div className="pt-1.5 grid grid-cols-2 gap-1.5 text-xs">
                    {item.metricFields.map((f) => (
                      <div key={f.key} className="rounded-lg px-2 py-1" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                        <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{f.label}</div>
                        <div className="font-bold tabular-nums truncate">
                          {conn.metrics?.[f.key] ?? 0}{f.unit ?? ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  {item.usernamePlaceholder && (
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder={item.usernamePlaceholder}
                      className="w-full text-xs"
                    />
                  )}
                  {!item.supportsLiveApi &&
                    item.metricFields.map((f) => (
                      <div key={f.key} className="flex items-center justify-between gap-2 text-xs">
                        <span style={{ color: 'var(--text-secondary)' }}>{f.label}</span>
                        <input
                          type="number"
                          value={metricDraft[f.key] ?? ''}
                          onChange={(e) => setMetricDraft((prev) => ({ ...prev, [f.key]: e.target.value }))}
                          className="w-24 text-xs text-right tabular-nums"
                          placeholder="0"
                        />
                      </div>
                    ))}
                  <div className="flex flex-wrap gap-1.5 justify-between pt-1">
                    {item.supportsFileImport ? (
                      <Button
                        size="sm"
                        variant="tertiary"
                        onClick={() => {
                          setImportTarget(item);
                          fileInputRef.current?.click();
                        }}
                      >
                        <Upload className="w-3.5 h-3.5" /> CSV/JSON
                      </Button>
                    ) : <span />}
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                      <Button size="sm" variant="primary" loading={busyId === item.id} onClick={() => handleSync(item)}>
                        {item.supportsLiveApi ? 'Sync Live' : 'Save'}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                    {conn
                      ? `${conn.username ? `@${conn.username}` : 'Connected'}${conn.lastSyncedAt ? ` · ${conn.lastSyncedAt.slice(5, 10)}` : ''}`
                      : 'Not connected'}
                  </span>
                  <div className="flex items-center gap-1">
                    {conn && item.supportsLiveApi && (
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Refresh ${item.name}`}
                        loading={busyId === item.id}
                        onClick={() => handleQuickRefresh(item, conn)}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    {conn && (
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Disconnect ${item.name}`}
                        onClick={() => disconnectIntegration(item.id)}
                      >
                        <Unlink className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button size="sm" variant={conn ? 'secondary' : 'primary'} onClick={() => openEditor(item)}>
                      <Link2 className="w-3.5 h-3.5" />
                      {conn ? 'Edit' : 'Connect'}
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
