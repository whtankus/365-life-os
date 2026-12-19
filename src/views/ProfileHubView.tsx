import { useEffect, useState } from 'react';
import { Link2, Sliders } from 'lucide-react';
import type {
  ExternalIntegration,
  InventoryItem,
  LevelInfo,
  StreakSnapshot,
  SyncHistoryRecord,
  UserProfile,
} from '../types/lifeOs';
import { Button } from '../components/ui/Button';
import { IntegrationsPanel } from '../components/os/IntegrationsPanel';
import { StudioView } from './StudioView';

export type ProfileTabId = 'integrations' | 'studio';

interface ProfileHubViewProps {
  profile: UserProfile;
  levelInfo: LevelInfo;
  snapshot: StreakSnapshot;
  inventory: InventoryItem[];
  integrations: ExternalIntegration[];
  syncHistory?: SyncHistoryRecord[];
  initialTab?: ProfileTabId;
}

export function ProfileHubView({
  profile,
  levelInfo,
  snapshot,
  inventory,
  integrations,
  syncHistory = [],
  initialTab = 'integrations',
}: ProfileHubViewProps) {
  const [tab, setTab] = useState<ProfileTabId>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Profile, Integrations & Settings</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Connect external platforms, manage phone permissions, customize themes, and back up your data.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant={tab === 'integrations' ? 'primary' : 'secondary'}
            onClick={() => setTab('integrations')}
          >
            <Link2 className="w-4 h-4" /> Connected Apps ({integrations.length})
          </Button>
          <Button
            size="sm"
            variant={tab === 'studio' ? 'primary' : 'secondary'}
            onClick={() => setTab('studio')}
          >
            <Sliders className="w-4 h-4" /> Settings, Permissions & Themes
          </Button>
        </div>
      </div>

      {tab === 'integrations' && <IntegrationsPanel integrations={integrations} syncHistory={syncHistory} />}
      {tab === 'studio' && (
        <StudioView
          profile={profile}
          levelInfo={levelInfo}
          snapshot={snapshot}
          inventory={inventory}
        />
      )}
    </div>
  );
}
