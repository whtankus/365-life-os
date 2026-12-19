import type { ExternalIntegration, IntegrationId, SyncHistoryRecord } from '../types/lifeOs';
import { db } from '../db/database';

export interface PlatformCatalogItem {
  id: IntegrationId;
  name: string;
  category: ExternalIntegration['category'];
  defaultSource: ExternalIntegration['sourceType'];
  description: string;
  supportsLiveApi: boolean;
  supportsFileImport?: boolean;
  externalUrl: string;
  usernamePlaceholder?: string;
  metricFields: { key: string; label: string; unit?: string }[];
}

export const PLATFORM_CATALOG: PlatformCatalogItem[] = [
  // A. Coding & Development
  {
    id: 'github',
    name: 'GitHub',
    category: 'coding',
    defaultSource: 'auto-api',
    description: 'Repositories, languages, commits, PR events, coding streak & followers.',
    supportsLiveApi: true,
    externalUrl: 'https://github.com',
    usernamePlaceholder: 'GitHub username (e.g. torvalds)',
    metricFields: [
      { key: 'publicRepos', label: 'Public Repos' },
      { key: 'recentCommits', label: 'Recent Commits' },
      { key: 'pullRequests', label: 'Recent PRs' },
      { key: 'activeDays', label: 'Active Days' },
      { key: 'topLanguages', label: 'Top Languages' },
    ],
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    category: 'coding',
    defaultSource: 'auto-api',
    description: 'Public GitLab profile, user status & project repositories.',
    supportsLiveApi: true,
    externalUrl: 'https://gitlab.com',
    usernamePlaceholder: 'GitLab username',
    metricFields: [
      { key: 'userId', label: 'User ID' },
      { key: 'publicRepos', label: 'Public Projects' },
    ],
  },
  {
    id: 'codeforces',
    name: 'Codeforces',
    category: 'coding',
    defaultSource: 'auto-api',
    description: 'Competitive programming rating, max rating, rank & contribution.',
    supportsLiveApi: true,
    externalUrl: 'https://codeforces.com',
    usernamePlaceholder: 'Codeforces handle (e.g. tourist)',
    metricFields: [
      { key: 'rating', label: 'Current Rating' },
      { key: 'maxRating', label: 'Max Rating' },
      { key: 'rank', label: 'Rank' },
    ],
  },
  {
    id: 'stackoverflow',
    name: 'Stack Overflow',
    category: 'coding',
    defaultSource: 'auto-api',
    description: 'Developer reputation, gold/silver/bronze badges via StackExchange API.',
    supportsLiveApi: true,
    externalUrl: 'https://stackoverflow.com',
    usernamePlaceholder: 'Stack Overflow User ID (numeric)',
    metricFields: [
      { key: 'reputation', label: 'Reputation' },
      { key: 'goldBadges', label: 'Gold Badges' },
      { key: 'silverBadges', label: 'Silver Badges' },
    ],
  },
  {
    id: 'leetcode',
    name: 'LeetCode',
    category: 'coding',
    defaultSource: 'manual',
    description: 'Solved DSA problems, contest rating & problem-solving streak.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://leetcode.com',
    usernamePlaceholder: 'LeetCode handle',
    metricFields: [
      { key: 'solvedTotal', label: 'Problems Solved' },
      { key: 'contestRating', label: 'Contest Rating' },
      { key: 'streakDays', label: 'Streak', unit: 'd' },
    ],
  },
  {
    id: 'hackerrank',
    name: 'HackerRank',
    category: 'coding',
    defaultSource: 'manual',
    description: 'Earned badges, certifications & coding challenge completions.',
    supportsLiveApi: false,
    externalUrl: 'https://www.hackerrank.com',
    usernamePlaceholder: 'HackerRank handle',
    metricFields: [
      { key: 'badges', label: 'Badges' },
      { key: 'challengesSolved', label: 'Challenges Solved' },
    ],
  },
  {
    id: 'replit',
    name: 'Replit',
    category: 'coding',
    defaultSource: 'manual',
    description: 'Cloud REPLs, coding hours & shipped prototypes.',
    supportsLiveApi: false,
    externalUrl: 'https://replit.com',
    usernamePlaceholder: 'Replit username',
    metricFields: [
      { key: 'replsCount', label: 'Repls Built' },
      { key: 'codingHours', label: 'Coding Hours', unit: 'h' },
    ],
  },

  // B. Typing & Learning Platforms
  {
    id: 'edclub',
    name: 'EdClub / TypingClub',
    category: 'typing',
    defaultSource: 'import',
    description: 'Completed lessons, typing speed (WPM), accuracy, practice duration & course progress.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://www.edclub.com',
    usernamePlaceholder: 'EdClub profile / student name',
    metricFields: [
      { key: 'lessonsCompleted', label: 'Lessons Done' },
      { key: 'wpm', label: 'Avg WPM' },
      { key: 'accuracy', label: 'Accuracy', unit: '%' },
      { key: 'practiceMinutes', label: 'Practice Mins', unit: 'm' },
      { key: 'courseProgressPct', label: 'Course Progress', unit: '%' },
    ],
  },
  {
    id: 'monkeytype',
    name: 'Monkeytype',
    category: 'typing',
    defaultSource: 'import',
    description: 'Import Monkeytype CSV/JSON results or log personal best WPM & accuracy.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://monkeytype.com',
    usernamePlaceholder: 'Monkeytype handle',
    metricFields: [
      { key: 'wpm', label: 'Best WPM' },
      { key: 'accuracy', label: 'Accuracy', unit: '%' },
      { key: 'testsCompleted', label: 'Tests Completed' },
    ],
  },
  {
    id: 'typingcom',
    name: 'Typing.com',
    category: 'typing',
    defaultSource: 'manual',
    description: 'Track Typing.com lessons, speed, and timed test records.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://www.typing.com',
    usernamePlaceholder: 'Typing.com username',
    metricFields: [
      { key: 'wpm', label: 'Speed WPM' },
      { key: 'accuracy', label: 'Accuracy', unit: '%' },
      { key: 'lessonsCompleted', label: 'Lessons Done' },
    ],
  },
  {
    id: 'keybr',
    name: 'Keybr',
    category: 'typing',
    defaultSource: 'import',
    description: 'Import Keybr JSON stats or log unlocked keys & typing speed.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://www.keybr.com',
    usernamePlaceholder: 'Keybr profile',
    metricFields: [
      { key: 'wpm', label: 'Avg WPM' },
      { key: 'practiceMinutes', label: 'Practice Mins', unit: 'm' },
    ],
  },
  {
    id: 'duolingo',
    name: 'Duolingo',
    category: 'learning',
    defaultSource: 'manual',
    description: 'Language streak, total XP & daily vocabulary practice.',
    supportsLiveApi: false,
    externalUrl: 'https://www.duolingo.com',
    usernamePlaceholder: 'Duolingo username',
    metricFields: [
      { key: 'streakDays', label: 'Streak', unit: 'd' },
      { key: 'totalXp', label: 'Total XP' },
    ],
  },
  {
    id: 'khan-academy',
    name: 'Khan Academy',
    category: 'learning',
    defaultSource: 'manual',
    description: 'Mastery points, math & science skills completed.',
    supportsLiveApi: false,
    externalUrl: 'https://www.khanacademy.org',
    usernamePlaceholder: 'Khan Academy handle',
    metricFields: [
      { key: 'skillsMastered', label: 'Skills Mastered' },
      { key: 'studyHours', label: 'Study Hours', unit: 'h' },
    ],
  },
  {
    id: 'coursera',
    name: 'Coursera',
    category: 'learning',
    defaultSource: 'manual',
    description: 'Enrolled courses, completed modules & earned certificates.',
    supportsLiveApi: false,
    externalUrl: 'https://www.coursera.org',
    metricFields: [
      { key: 'certificates', label: 'Certificates' },
      { key: 'studyHours', label: 'Hours Learned', unit: 'h' },
    ],
  },
  {
    id: 'udemy',
    name: 'Udemy',
    category: 'learning',
    defaultSource: 'manual',
    description: 'Video course completion, lectures watched & study hours.',
    supportsLiveApi: false,
    externalUrl: 'https://www.udemy.com',
    metricFields: [
      { key: 'coursesCompleted', label: 'Courses Done' },
      { key: 'studyHours', label: 'Video Hours', unit: 'h' },
    ],
  },
  {
    id: 'freecodecamp',
    name: 'freeCodeCamp',
    category: 'learning',
    defaultSource: 'manual',
    description: 'Certifications, coding challenges & curriculum progress.',
    supportsLiveApi: false,
    externalUrl: 'https://www.freecodecamp.org',
    usernamePlaceholder: 'freeCodeCamp handle',
    metricFields: [
      { key: 'certifications', label: 'Certifications' },
      { key: 'challenges', label: 'Challenges' },
    ],
  },
  {
    id: 'codecademy',
    name: 'Codecademy',
    category: 'learning',
    defaultSource: 'manual',
    description: 'Interactive coding tracks, badges & daily streak.',
    supportsLiveApi: false,
    externalUrl: 'https://www.codecademy.com',
    usernamePlaceholder: 'Codecademy username',
    metricFields: [
      { key: 'coursesDone', label: 'Courses Done' },
      { key: 'streakDays', label: 'Streak', unit: 'd' },
    ],
  },
  {
    id: 'brilliant',
    name: 'Brilliant',
    category: 'learning',
    defaultSource: 'manual',
    description: 'Math, logic & physics problem-solving lessons.',
    supportsLiveApi: false,
    externalUrl: 'https://brilliant.org',
    metricFields: [
      { key: 'lessonsCompleted', label: 'Lessons Done' },
      { key: 'streakDays', label: 'Streak', unit: 'd' },
    ],
  },

  // C. Chess & Gaming
  {
    id: 'chess',
    name: 'Chess.com',
    category: 'gaming',
    defaultSource: 'auto-api',
    description: 'Live Rapid, Blitz & Bullet ratings, games played & win/draw/loss %.',
    supportsLiveApi: true,
    externalUrl: 'https://www.chess.com',
    usernamePlaceholder: 'Chess.com username (e.g. hikaru)',
    metricFields: [
      { key: 'rapidRating', label: 'Rapid' },
      { key: 'blitzRating', label: 'Blitz' },
      { key: 'bulletRating', label: 'Bullet' },
      { key: 'gamesPlayed', label: 'Games' },
      { key: 'winRatePct', label: 'Win %', unit: '%' },
      { key: 'drawRatePct', label: 'Draw %', unit: '%' },
    ],
  },
  {
    id: 'lichess',
    name: 'Lichess',
    category: 'gaming',
    defaultSource: 'auto-api',
    description: 'Live Lichess Rapid, Blitz & Bullet ratings and game totals.',
    supportsLiveApi: true,
    externalUrl: 'https://lichess.org',
    usernamePlaceholder: 'Lichess username (e.g. DrNykterstein)',
    metricFields: [
      { key: 'rapidRating', label: 'Rapid' },
      { key: 'blitzRating', label: 'Blitz' },
      { key: 'bulletRating', label: 'Bullet' },
      { key: 'gamesPlayed', label: 'Games' },
    ],
  },
  {
    id: 'steam',
    name: 'Steam',
    category: 'gaming',
    defaultSource: 'manual',
    description: 'Track gaming hours & entertainment balance manually.',
    supportsLiveApi: false,
    externalUrl: 'https://store.steampowered.com',
    usernamePlaceholder: 'Steam profile name',
    metricFields: [
      { key: 'weeklyHours', label: 'Weekly Hours', unit: 'h' },
      { key: 'achievements', label: 'Achievements' },
    ],
  },

  // D. Productivity & Communication
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    category: 'calendar',
    defaultSource: 'import',
    description: 'Import .ics calendar schedules, events & reminders into Life OS.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://calendar.google.com',
    metricFields: [{ key: 'importedEvents', label: 'Synced Events' }],
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    category: 'productivity',
    defaultSource: 'unavailable',
    description: 'Export Life OS JSON backups & documents to save in Google Drive.',
    supportsLiveApi: false,
    externalUrl: 'https://drive.google.com',
    metricFields: [{ key: 'backupsExported', label: 'Backups Exported' }],
  },
  {
    id: 'onedrive',
    name: 'Microsoft OneDrive',
    category: 'productivity',
    defaultSource: 'unavailable',
    description: 'Export Life OS backups & files for OneDrive cloud storage.',
    supportsLiveApi: false,
    externalUrl: 'https://onedrive.live.com',
    metricFields: [{ key: 'backupsExported', label: 'Backups Exported' }],
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'productivity',
    defaultSource: 'import',
    description: 'Import exported Markdown/CSV notes into Knowledge & Files.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://www.notion.so',
    metricFields: [{ key: 'notesImported', label: 'Notes Synced' }],
  },
  {
    id: 'todoist',
    name: 'Todoist',
    category: 'productivity',
    defaultSource: 'import',
    description: 'Import Todoist CSV/JSON tasks into your daily Life OS queue.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://todoist.com',
    metricFields: [{ key: 'tasksImported', label: 'Tasks Imported' }],
  },
  {
    id: 'google-tasks',
    name: 'Google Tasks',
    category: 'productivity',
    defaultSource: 'import',
    description: 'Import Google Takeout JSON tasks into Life OS.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://tasks.google.com',
    metricFields: [{ key: 'tasksImported', label: 'Tasks Imported' }],
  },
  {
    id: 'trello',
    name: 'Trello',
    category: 'productivity',
    defaultSource: 'import',
    description: 'Import Trello board JSON cards as projects or tasks.',
    supportsLiveApi: false,
    supportsFileImport: true,
    externalUrl: 'https://trello.com',
    metricFields: [{ key: 'cardsImported', label: 'Cards Imported' }],
  },

  // E. Fitness & Media
  {
    id: 'health-fit',
    name: 'Health & Fitness',
    category: 'fitness',
    defaultSource: 'manual',
    description: 'Steps, workouts, and active minutes (auto on Android, manual on Web).',
    supportsLiveApi: false,
    externalUrl: 'https://www.google.com/fit',
    metricFields: [
      { key: 'dailySteps', label: 'Daily Steps' },
      { key: 'activeMinutes', label: 'Active Minutes', unit: 'm' },
    ],
  },
  {
    id: 'youtube',
    name: 'YouTube Learning',
    category: 'media',
    defaultSource: 'manual',
    description: 'Log educational playlist hours vs entertainment watch time.',
    supportsLiveApi: false,
    externalUrl: 'https://www.youtube.com',
    metricFields: [
      { key: 'studyHours', label: 'Study Hours', unit: 'h' },
      { key: 'entertainmentHours', label: 'Entertainment', unit: 'h' },
    ],
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'media',
    defaultSource: 'manual',
    description: 'Track deep-work focus playlists & educational podcasts.',
    supportsLiveApi: false,
    externalUrl: 'https://open.spotify.com',
    metricFields: [
      { key: 'focusListeningHours', label: 'Focus Audio', unit: 'h' },
      { key: 'podcastsCompleted', label: 'Podcasts' },
    ],
  },
];

async function logSync(
  integrationId: IntegrationId,
  integrationName: string,
  sourceType: ExternalIntegration['sourceType'],
  status: 'success' | 'error',
  summary: string
) {
  const entry: SyncHistoryRecord = {
    id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    integrationId,
    integrationName,
    sourceType,
    status,
    summary,
    syncedAt: new Date().toISOString(),
  };
  await db.syncHistory.put(entry);
}

export async function syncGitHubIntegration(username: string): Promise<ExternalIntegration> {
  const clean = username.trim();
  if (!clean) throw new Error('Enter a GitHub username.');

  try {
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`);
    if (!userRes.ok) {
      throw new Error(userRes.status === 404 ? `GitHub user "${clean}" not found.` : `GitHub API error (${userRes.status}).`);
    }
    const userJson = (await userRes.json()) as {
      login: string;
      public_repos?: number;
      followers?: number;
    };

    let recentCommits = 0;
    let pullRequests = 0;
    const activeDates = new Set<string>();
    const langCounts = new Map<string, number>();

    try {
      const [eventsRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(clean)}/events/public?per_page=40`),
        fetch(`https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=20`),
      ]);

      if (eventsRes.ok) {
        const events = (await eventsRes.json()) as {
          type?: string;
          created_at?: string;
          payload?: { commits?: unknown[] };
        }[];
        for (const ev of events) {
          if (ev.created_at) activeDates.add(ev.created_at.slice(0, 10));
          if (ev.type === 'PushEvent') recentCommits += ev.payload?.commits?.length ?? 1;
          if (ev.type === 'PullRequestEvent') pullRequests += 1;
        }
      }

      if (reposRes.ok) {
        const repos = (await reposRes.json()) as { language?: string | null }[];
        for (const r of repos) {
          if (r.language) langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
        }
      }
    } catch {
      // Optional supplementary endpoints
    }

    const topLanguages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([l]) => l)
      .join(', ') || 'N/A';

    const record: ExternalIntegration = {
      id: 'github',
      name: 'GitHub',
      category: 'coding',
      sourceType: 'auto-api',
      connected: true,
      username: userJson.login ?? clean,
      profileUrl: `https://github.com/${userJson.login ?? clean}`,
      autoSync: true,
      lastSyncedAt: new Date().toISOString(),
      metrics: {
        publicRepos: userJson.public_repos ?? 0,
        recentCommits,
        pullRequests,
        activeDays: activeDates.size,
        topLanguages,
      },
      note: 'Live data from GitHub Public REST API',
    };
    await db.integrations.put(record);
    await logSync('github', 'GitHub', 'auto-api', 'success', `${record.metrics.publicRepos} repos, ${recentCommits} commits`);
    return record;
  } catch (err) {
    await logSync('github', 'GitHub', 'auto-api', 'error', err instanceof Error ? err.message : 'GitHub sync failed');
    throw err;
  }
}

export async function syncGitLabIntegration(username: string): Promise<ExternalIntegration> {
  const clean = username.trim();
  if (!clean) throw new Error('Enter a GitLab username.');
  const res = await fetch(`https://gitlab.com/api/v4/users?username=${encodeURIComponent(clean)}`);
  if (!res.ok) throw new Error(`GitLab API error (${res.status}).`);
  const users = (await res.json()) as { id: number; username: string; web_url?: string }[];
  if (!users.length) throw new Error(`GitLab user "${clean}" not found.`);
  const u = users[0];

  let publicRepos = 0;
  try {
    const projRes = await fetch(`https://gitlab.com/api/v4/users/${u.id}/projects?per_page=20`);
    if (projRes.ok) {
      const projs = (await projRes.json()) as unknown[];
      publicRepos = projs.length;
    }
  } catch {
    // ignore
  }

  const record: ExternalIntegration = {
    id: 'gitlab',
    name: 'GitLab',
    category: 'coding',
    sourceType: 'auto-api',
    connected: true,
    username: u.username,
    profileUrl: u.web_url,
    lastSyncedAt: new Date().toISOString(),
    metrics: { userId: u.id, publicRepos },
    note: 'Live data from GitLab Public REST API',
  };
  await db.integrations.put(record);
  await logSync('gitlab', 'GitLab', 'auto-api', 'success', `${publicRepos} public projects`);
  return record;
}

export async function syncCodeforcesIntegration(handle: string): Promise<ExternalIntegration> {
  const clean = handle.trim();
  if (!clean) throw new Error('Enter a Codeforces handle.');
  const res = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(clean)}`);
  if (!res.ok) throw new Error(`Codeforces API error (${res.status}).`);
  const data = (await res.json()) as {
    status: string;
    result?: { handle: string; rating?: number; maxRating?: number; rank?: string }[];
  };
  if (data.status !== 'OK' || !data.result?.length) {
    throw new Error(`Codeforces handle "${clean}" not found.`);
  }
  const u = data.result[0];
  const record: ExternalIntegration = {
    id: 'codeforces',
    name: 'Codeforces',
    category: 'coding',
    sourceType: 'auto-api',
    connected: true,
    username: u.handle,
    profileUrl: `https://codeforces.com/profile/${u.handle}`,
    lastSyncedAt: new Date().toISOString(),
    metrics: {
      rating: u.rating ?? 0,
      maxRating: u.maxRating ?? 0,
      rank: u.rank ?? 'unrated',
    },
    note: 'Live data from Codeforces Public API',
  };
  await db.integrations.put(record);
  await logSync('codeforces', 'Codeforces', 'auto-api', 'success', `Rating ${record.metrics.rating} (${record.metrics.rank})`);
  return record;
}

export async function syncStackOverflowIntegration(userId: string): Promise<ExternalIntegration> {
  const clean = userId.trim();
  if (!/^\d+$/.test(clean)) throw new Error('Enter a numeric Stack Overflow User ID.');
  const res = await fetch(`https://api.stackexchange.com/2.3/users/${clean}?site=stackoverflow`);
  if (!res.ok) throw new Error(`StackExchange API error (${res.status}).`);
  const data = (await res.json()) as {
    items?: { display_name: string; reputation: number; link?: string; badge_counts?: { gold: number; silver: number } }[];
  };
  const u = data.items?.[0];
  if (!u) throw new Error(`Stack Overflow user #${clean} not found.`);

  const record: ExternalIntegration = {
    id: 'stackoverflow',
    name: 'Stack Overflow',
    category: 'coding',
    sourceType: 'auto-api',
    connected: true,
    username: u.display_name,
    profileUrl: u.link,
    lastSyncedAt: new Date().toISOString(),
    metrics: {
      reputation: u.reputation ?? 0,
      goldBadges: u.badge_counts?.gold ?? 0,
      silverBadges: u.badge_counts?.silver ?? 0,
    },
    note: 'Live data from StackExchange Public API',
  };
  await db.integrations.put(record);
  await logSync('stackoverflow', 'Stack Overflow', 'auto-api', 'success', `${u.reputation} reputation`);
  return record;
}

export async function syncChessComIntegration(username: string): Promise<ExternalIntegration> {
  const clean = username.trim().toLowerCase();
  if (!clean) throw new Error('Enter a Chess.com username.');

  const res = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(clean)}/stats`);
  if (!res.ok) {
    throw new Error(res.status === 404 ? `Chess.com player "${clean}" not found.` : `Chess.com API error (${res.status}).`);
  }
  const data = (await res.json()) as {
    chess_rapid?: { last?: { rating?: number }; record?: { win?: number; loss?: number; draw?: number } };
    chess_blitz?: { last?: { rating?: number }; record?: { win?: number; loss?: number; draw?: number } };
    chess_bullet?: { last?: { rating?: number }; record?: { win?: number; loss?: number; draw?: number } };
  };

  const rapidRating = data.chess_rapid?.last?.rating ?? 0;
  const blitzRating = data.chess_blitz?.last?.rating ?? 0;
  const bulletRating = data.chess_bullet?.last?.rating ?? 0;
  const recs = [data.chess_rapid?.record, data.chess_blitz?.record, data.chess_bullet?.record];
  const wins = recs.reduce((s, r) => s + (r?.win ?? 0), 0);
  const losses = recs.reduce((s, r) => s + (r?.loss ?? 0), 0);
  const draws = recs.reduce((s, r) => s + (r?.draw ?? 0), 0);
  const gamesPlayed = wins + losses + draws;
  const winRatePct = gamesPlayed > 0 ? Math.round((wins / gamesPlayed) * 100) : 0;
  const drawRatePct = gamesPlayed > 0 ? Math.round((draws / gamesPlayed) * 100) : 0;

  if (rapidRating > 0) {
    await db.profile.update('default', { chessRatingCurrent: rapidRating });
  }

  const record: ExternalIntegration = {
    id: 'chess',
    name: 'Chess.com',
    category: 'gaming',
    sourceType: 'auto-api',
    connected: true,
    username: clean,
    profileUrl: `https://www.chess.com/member/${clean}`,
    autoSync: true,
    lastSyncedAt: new Date().toISOString(),
    metrics: { rapidRating, blitzRating, bulletRating, gamesPlayed, winRatePct, drawRatePct },
    note: 'Live stats from Chess.com Public API',
  };
  await db.integrations.put(record);
  await logSync('chess', 'Chess.com', 'auto-api', 'success', `Rapid ${rapidRating}, Blitz ${blitzRating}`);
  return record;
}

export async function syncLichessIntegration(username: string): Promise<ExternalIntegration> {
  const clean = username.trim();
  if (!clean) throw new Error('Enter a Lichess username.');
  const res = await fetch(`https://lichess.org/api/user/${encodeURIComponent(clean)}`);
  if (!res.ok) {
    throw new Error(res.status === 404 ? `Lichess player "${clean}" not found.` : `Lichess API error (${res.status}).`);
  }
  const data = (await res.json()) as {
    username: string;
    url?: string;
    count?: { all?: number };
    perfs?: {
      rapid?: { rating?: number };
      blitz?: { rating?: number };
      bullet?: { rating?: number };
    };
  };

  const record: ExternalIntegration = {
    id: 'lichess',
    name: 'Lichess',
    category: 'gaming',
    sourceType: 'auto-api',
    connected: true,
    username: data.username ?? clean,
    profileUrl: data.url ?? `https://lichess.org/@/${clean}`,
    lastSyncedAt: new Date().toISOString(),
    metrics: {
      rapidRating: data.perfs?.rapid?.rating ?? 0,
      blitzRating: data.perfs?.blitz?.rating ?? 0,
      bulletRating: data.perfs?.bullet?.rating ?? 0,
      gamesPlayed: data.count?.all ?? 0,
    },
    note: 'Live stats from Lichess Public API',
  };
  await db.integrations.put(record);
  await logSync('lichess', 'Lichess', 'auto-api', 'success', `Rapid ${record.metrics.rapidRating}, ${record.metrics.gamesPlayed} games`);
  return record;
}

export async function syncIntegrationById(item: PlatformCatalogItem, username: string): Promise<ExternalIntegration> {
  switch (item.id) {
    case 'github':
      return syncGitHubIntegration(username);
    case 'gitlab':
      return syncGitLabIntegration(username);
    case 'codeforces':
      return syncCodeforcesIntegration(username);
    case 'stackoverflow':
      return syncStackOverflowIntegration(username);
    case 'chess':
      return syncChessComIntegration(username);
    case 'lichess':
      return syncLichessIntegration(username);
    default:
      throw new Error(`${item.name} does not provide a public live API.`);
  }
}

export async function importPlatformDataFile(
  item: PlatformCatalogItem,
  filename: string,
  content: string
): Promise<ExternalIntegration> {
  let metrics: Record<string, string | number> = {};
  const lower = filename.toLowerCase();

  if (lower.endsWith('.json')) {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    if (Array.isArray(parsed)) {
      metrics = {
        testsCompleted: parsed.length,
        tasksImported: parsed.length,
        lessonsCompleted: parsed.length,
      };
    } else {
      for (const f of item.metricFields) {
        const val = parsed[f.key];
        if (typeof val === 'number' || typeof val === 'string') {
          metrics[f.key] = val;
        }
      }
      if (Object.keys(metrics).length === 0) {
        metrics = { [item.metricFields[0]?.key ?? 'records']: 1 };
      }
    }
  } else {
    // CSV or text line-based import (e.g. EdClub, Monkeytype, Todoist)
    const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const dataRows = Math.max(0, lines.length - 1);
    const firstKey = item.metricFields[0]?.key ?? 'records';
    metrics = { [firstKey]: dataRows || lines.length };

    if (item.id === 'edclub' && lines.length > 1) {
      const headers = lines[0].toLowerCase().split(',');
      const wpmIdx = headers.findIndex((h) => h.includes('wpm') || h.includes('speed'));
      const accIdx = headers.findIndex((h) => h.includes('acc'));
      const lastRow = lines[lines.length - 1].split(',');
      if (wpmIdx !== -1 && Number(lastRow[wpmIdx])) metrics.wpm = Math.round(Number(lastRow[wpmIdx]));
      if (accIdx !== -1 && Number(lastRow[accIdx])) metrics.accuracy = Math.round(Number(lastRow[accIdx]));
      metrics.lessonsCompleted = dataRows;
    }
  }

  const record: ExternalIntegration = {
    id: item.id,
    name: item.name,
    category: item.category,
    sourceType: 'import',
    connected: true,
    username: filename,
    externalUrl: item.externalUrl,
    profileUrl: item.externalUrl,
    lastSyncedAt: new Date().toISOString(),
    metrics,
    note: `Imported from ${filename}`,
  } as ExternalIntegration;

  await db.integrations.put(record);
  await logSync(item.id, item.name, 'import', 'success', `Imported ${filename}`);
  return record;
}

export async function saveManualIntegration(
  item: PlatformCatalogItem,
  username: string,
  metrics: Record<string, string | number>
): Promise<ExternalIntegration> {
  const record: ExternalIntegration = {
    id: item.id,
    name: item.name,
    category: item.category,
    sourceType: item.defaultSource === 'auto-api' ? 'manual' : item.defaultSource,
    connected: true,
    username: username.trim() || undefined,
    profileUrl: item.externalUrl,
    lastSyncedAt: new Date().toISOString(),
    metrics,
    note: item.defaultSource === 'import' ? 'Imported / Manual entry' : 'Manually tracked',
  };
  await db.integrations.put(record);
  await logSync(item.id, item.name, record.sourceType, 'success', 'Updated metrics');
  return record;
}

export async function disconnectIntegration(id: IntegrationId): Promise<void> {
  await db.integrations.delete(id);
}
