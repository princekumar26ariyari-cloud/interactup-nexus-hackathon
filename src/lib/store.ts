import {
  AuthAccount,
  DiscussionThread,
  Opportunity,
  ProjectShowcase,
  StudentProfile,
  TeamListing,
  UserDataBucket,
} from '../types';
import {
  DEFAULT_DEMO_USER,
  INITIAL_DISCUSSIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_REGISTRATIONS,
  INITIAL_SAVED_IDS,
  INITIAL_TEAMS,
} from '../data/seed';

const LEGACY_STORAGE_KEY = 'interactup_nexus_state_v1';
const STORAGE_KEY = 'interactup_nexus_state_v2';
export const GUEST_BUCKET_KEY = '__guest__';

export interface AppState {
  currentUser: StudentProfile | null;
  accounts: AuthAccount[];
  userData: Record<string, UserDataBucket>;
  teams: TeamListing[];
  projects: ProjectShowcase[];
  discussions: DiscussionThread[];
}

export function createEmptyBucket(): UserDataBucket {
  return {
    savedOpportunityIds: [],
    registrations: [],
    notifications: [],
    connectedMemberIds: [],
  };
}

export function createDemoBucket(): UserDataBucket {
  return {
    savedOpportunityIds: [...INITIAL_SAVED_IDS],
    registrations: INITIAL_REGISTRATIONS.map((r) => ({ ...r })),
    notifications: INITIAL_NOTIFICATIONS.map((n) => ({ ...n })),
    connectedMemberIds: ['mem-ananya', 'mem-kabir'],
  };
}

export function getActiveBucketKey(user: StudentProfile | null): string {
  return user?.id ?? GUEST_BUCKET_KEY;
}

export function getUserBucket(state: AppState, userId: string): UserDataBucket {
  return state.userData[userId] ?? createEmptyBucket();
}

export function getInitialState(): AppState {
  return {
    currentUser: null,
    accounts: [
      {
        ...DEFAULT_DEMO_USER,
        password: 'password123',
      },
    ],
    userData: {
      [DEFAULT_DEMO_USER.id]: createDemoBucket(),
      [GUEST_BUCKET_KEY]: createEmptyBucket(),
    },
    teams: INITIAL_TEAMS.map((t) => ({ ...t, members: [...t.members], lookingFor: [...t.lookingFor] })),
    projects: INITIAL_PROJECTS.map((p) => ({ ...p, builders: [...p.builders], stack: [...p.stack] })),
    discussions: INITIAL_DISCUSSIONS.map((d) => ({ ...d, replies: d.replies.map((r) => ({ ...r })) })),
  };
}

interface LegacyAppState {
  currentUser?: StudentProfile | null;
  accounts?: AuthAccount[];
  savedOpportunityIds?: string[];
  registrations?: UserDataBucket['registrations'];
  notifications?: UserDataBucket['notifications'];
  connectedMemberIds?: string[];
  teams?: TeamListing[];
  projects?: ProjectShowcase[];
  discussions?: DiscussionThread[];
}

function normalizeUserData(raw: unknown): Record<string, UserDataBucket> {
  const result: Record<string, UserDataBucket> = {
    [DEFAULT_DEMO_USER.id]: createDemoBucket(),
    [GUEST_BUCKET_KEY]: createEmptyBucket(),
  };

  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [key, value] of Object.entries(raw as Record<string, Partial<UserDataBucket>>)) {
      if (!value || typeof value !== 'object') continue;
      result[key] = {
        savedOpportunityIds: Array.isArray(value.savedOpportunityIds) ? value.savedOpportunityIds : [],
        registrations: Array.isArray(value.registrations) ? value.registrations : [],
        notifications: Array.isArray(value.notifications) ? value.notifications : [],
        connectedMemberIds: Array.isArray(value.connectedMemberIds) ? value.connectedMemberIds : [],
      };
    }
  }

  return result;
}

export function loadState(): AppState {
  const fallback = getInitialState();
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<AppState>;
      return {
        currentUser: parsed.currentUser ?? null,
        accounts:
          Array.isArray(parsed.accounts) && parsed.accounts.length > 0 ? parsed.accounts : fallback.accounts,
        userData: normalizeUserData(parsed.userData),
        teams: Array.isArray(parsed.teams) ? parsed.teams : fallback.teams,
        projects: Array.isArray(parsed.projects) ? parsed.projects : fallback.projects,
        discussions: Array.isArray(parsed.discussions) ? parsed.discussions : fallback.discussions,
      };
    }

    // One-time migration from v1 global state into isolated per-user buckets
    const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawV1) {
      const legacy = JSON.parse(rawV1) as LegacyAppState;
      const migratedUserData = normalizeUserData(undefined);
      const targetKey = legacy.currentUser?.id ?? DEFAULT_DEMO_USER.id;
      migratedUserData[targetKey] = {
        savedOpportunityIds: Array.isArray(legacy.savedOpportunityIds)
          ? legacy.savedOpportunityIds
          : [...INITIAL_SAVED_IDS],
        registrations: Array.isArray(legacy.registrations)
          ? legacy.registrations
          : [...INITIAL_REGISTRATIONS],
        notifications: Array.isArray(legacy.notifications)
          ? legacy.notifications
          : [...INITIAL_NOTIFICATIONS],
        connectedMemberIds: Array.isArray(legacy.connectedMemberIds)
          ? legacy.connectedMemberIds
          : ['mem-ananya', 'mem-kabir'],
      };
      return {
        currentUser: legacy.currentUser ?? null,
        accounts:
          Array.isArray(legacy.accounts) && legacy.accounts.length > 0 ? legacy.accounts : fallback.accounts,
        userData: migratedUserData,
        teams: Array.isArray(legacy.teams) ? legacy.teams : fallback.teams,
        projects: Array.isArray(legacy.projects) ? legacy.projects : fallback.projects,
        discussions: Array.isArray(legacy.discussions) ? legacy.discussions : fallback.discussions,
      };
    }

    return fallback;
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully skip persistence if storage quota is unavailable
  }
}

export function formatDeadline(isoDate: string): string {
  const date = new Date(isoDate + 'T00:00:00+05:30');
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export function daysUntil(isoDate: string): number {
  const target = new Date(isoDate + 'T23:59:59+05:30').getTime();
  if (Number.isNaN(target)) return 0;
  const diff = target - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export interface DeadlineInfo {
  label: string;
  tone: 'closed' | 'critical' | 'soon' | 'normal';
  daysLeft: number;
}

export function getDeadlineInfo(isoDate: string): DeadlineInfo {
  const target = new Date(isoDate + 'T23:59:59+05:30').getTime();
  if (Number.isNaN(target)) {
    return { label: isoDate, tone: 'normal', daysLeft: 0 };
  }
  const diffMs = target - Date.now();
  if (diffMs < 0) {
    return { label: 'Closed', tone: 'closed', daysLeft: 0 };
  }
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (daysLeft <= 1) {
    return { label: daysLeft === 0 ? 'Closes today' : '1 day left', tone: 'critical', daysLeft };
  }
  if (daysLeft <= 7) {
    return { label: `${daysLeft} days left`, tone: 'critical', daysLeft };
  }
  if (daysLeft <= 14) {
    return { label: `Closing soon · ${daysLeft}d`, tone: 'soon', daysLeft };
  }
  return { label: `${daysLeft} days left`, tone: 'normal', daysLeft };
}

export function isPlaceholderRootUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    const cleanPath = u.pathname.replace(/\/+$/, '');
    return (
      (u.hostname === 'interactup.in' || u.hostname === 'github.com') &&
      cleanPath === '' &&
      !u.search
    );
  } catch {
    return false;
  }
}

export function formatCurrentMonthYear(): string {
  return new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function computeSpotsDeltaByOpportunity(
  userData: Record<string, UserDataBucket>
): Record<string, number> {
  const seedCounts: Record<string, number> = {};
  for (const reg of INITIAL_REGISTRATIONS) {
    seedCounts[reg.opportunityId] = (seedCounts[reg.opportunityId] ?? 0) + 1;
  }

  const currentCounts: Record<string, number> = {};
  for (const bucket of Object.values(userData)) {
    for (const reg of bucket.registrations) {
      currentCounts[reg.opportunityId] = (currentCounts[reg.opportunityId] ?? 0) + 1;
    }
  }

  const deltas: Record<string, number> = {};
  const allOppIds = new Set([...Object.keys(seedCounts), ...Object.keys(currentCounts)]);
  for (const id of allOppIds) {
    const delta = (currentCounts[id] ?? 0) - (seedCounts[id] ?? 0);
    if (delta !== 0) {
      deltas[id] = delta;
    }
  }
  return deltas;
}

export function getLiveSpotsFilled(opportunity: Opportunity, delta = 0): number {
  return Math.min(opportunity.spotsTotal, Math.max(0, opportunity.spotsFilled + delta));
}
