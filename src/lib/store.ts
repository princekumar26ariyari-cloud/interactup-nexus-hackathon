import {
  AuthAccount,
  DiscussionThread,
  NotificationItem,
  ProjectShowcase,
  Registration,
  StudentProfile,
  TeamListing,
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

const STORAGE_KEY = 'interactup_nexus_state_v1';

export interface AppState {
  currentUser: StudentProfile | null;
  accounts: AuthAccount[];
  savedOpportunityIds: string[];
  registrations: Registration[];
  notifications: NotificationItem[];
  connectedMemberIds: string[];
  teams: TeamListing[];
  projects: ProjectShowcase[];
  discussions: DiscussionThread[];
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
    savedOpportunityIds: [...INITIAL_SAVED_IDS],
    registrations: [...INITIAL_REGISTRATIONS],
    notifications: [...INITIAL_NOTIFICATIONS],
    connectedMemberIds: ['mem-ananya', 'mem-kabir'],
    teams: [...INITIAL_TEAMS],
    projects: [...INITIAL_PROJECTS],
    discussions: [...INITIAL_DISCUSSIONS],
  };
}

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return getInitialState();
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const fallback = getInitialState();
    return {
      currentUser: parsed.currentUser ?? null,
      accounts: Array.isArray(parsed.accounts) && parsed.accounts.length > 0 ? parsed.accounts : fallback.accounts,
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds)
        ? parsed.savedOpportunityIds
        : fallback.savedOpportunityIds,
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : fallback.registrations,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : fallback.notifications,
      connectedMemberIds: Array.isArray(parsed.connectedMemberIds)
        ? parsed.connectedMemberIds
        : fallback.connectedMemberIds,
      teams: Array.isArray(parsed.teams) ? parsed.teams : fallback.teams,
      projects: Array.isArray(parsed.projects) ? parsed.projects : fallback.projects,
      discussions: Array.isArray(parsed.discussions) ? parsed.discussions : fallback.discussions,
    };
  } catch {
    return getInitialState();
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
  const date = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function daysUntil(isoDate: string): number {
  const target = new Date(isoDate + 'T23:59:59').getTime();
  const diff = target - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
