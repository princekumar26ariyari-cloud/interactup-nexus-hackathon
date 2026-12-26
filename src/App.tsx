import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_DEMO_USER, OPPORTUNITIES } from './data/seed';
import {
  AppState,
  computeSpotsDeltaByOpportunity,
  createDemoBucket,
  createEmptyBucket,
  formatCurrentMonthYear,
  getActiveBucketKey,
  getUserBucket,
  GUEST_BUCKET_KEY,
  loadState,
  saveState,
} from './lib/store';
import { DiscussionThread, StudentProfile, UserDataBucket } from './types';
import { Navbar, RoutePath } from './components/Navbar';
import { Footer } from './components/Footer';
import { Toast, ToastMessage } from './components/Toast';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ExplorePage = lazy(() => import('./pages/ExplorePage').then((m) => ({ default: m.ExplorePage })));
const EventDetailsPage = lazy(() =>
  import('./pages/EventDetailsPage').then((m) => ({ default: m.EventDetailsPage }))
);
const CommunityPage = lazy(() =>
  import('./pages/CommunityPage').then((m) => ({ default: m.CommunityPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));

const TOAST_DURATION_MS = 3600;

function PageFallback() {
  return (
    <div
      className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-7 w-48 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-slate-100" />
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}

interface ParsedRoute {
  route: RoutePath;
  slug?: string;
  query: URLSearchParams;
}

function parseHash(rawHash: string): ParsedRoute {
  const cleaned = (rawHash || '#/').replace(/^#/, '');
  const [pathPart, queryString = ''] = cleaned.split('?');
  const path = pathPart || '/';
  const query = new URLSearchParams(queryString);

  if (path.startsWith('/opportunities')) {
    return { route: 'opportunities', query };
  }
  if (path.startsWith('/events/')) {
    return { route: 'event', slug: decodeURIComponent(path.replace('/events/', '')), query };
  }
  if (path.startsWith('/community')) {
    return { route: 'community', query };
  }
  if (path.startsWith('/dashboard')) {
    return { route: 'dashboard', query };
  }
  if (path.startsWith('/auth')) {
    return { route: 'auth', query };
  }
  return { route: 'home', query };
}

function updateUserBucket(
  prev: AppState,
  userId: string,
  updater: (bucket: UserDataBucket) => UserDataBucket
): AppState {
  const current = prev.userData[userId] ?? createEmptyBucket();
  return {
    ...prev,
    userData: {
      ...prev.userData,
      [userId]: updater(current),
    },
  };
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [parsed, setParsed] = useState<ParsedRoute>(() => parseHash(window.location.hash));
  const lastRouteRef = useRef<{ route: RoutePath; slug?: string }>({
    route: parsed.route,
    slug: parsed.slug,
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastRemainingRef = useRef<number>(TOAST_DURATION_MS);
  const toastStartedAtRef = useRef<number>(0);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash(window.location.hash);
      const routeChanged =
        next.route !== lastRouteRef.current.route || next.slug !== lastRouteRef.current.slug;
      lastRouteRef.current = { route: next.route, slug: next.slug };
      setParsed(next);
      if (routeChanged) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    toastRemainingRef.current = TOAST_DURATION_MS;
    setToast(null);
  }, []);

  const scheduleToastDismiss = useCallback((id: number, delayMs: number) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastStartedAtRef.current = Date.now();
    toastRemainingRef.current = delayMs;
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
      toastTimerRef.current = null;
      toastRemainingRef.current = TOAST_DURATION_MS;
    }, delayMs);
  }, []);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'info' = 'success') => {
      const id = Date.now();
      setToast({ id, text, tone });
      scheduleToastDismiss(id, TOAST_DURATION_MS);
    },
    [scheduleToastDismiss]
  );

  const pauseToast = useCallback(() => {
    if (toastTimerRef.current === null) return;
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = null;
    const elapsed = Date.now() - toastStartedAtRef.current;
    toastRemainingRef.current = Math.max(800, toastRemainingRef.current - elapsed);
  }, []);

  const resumeToast = useCallback(() => {
    if (!toast || toastTimerRef.current !== null) return;
    scheduleToastDismiss(toast.id, toastRemainingRef.current);
  }, [toast, scheduleToastDismiss]);

  const navigate = useCallback((hash: string) => {
    const target = hash.startsWith('#') ? hash : `#${hash}`;
    if (window.location.hash === target) {
      const next = parseHash(target);
      lastRouteRef.current = { route: next.route, slug: next.slug };
      setParsed(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    window.location.hash = target;
  }, []);

  const replaceHashQuery = useCallback((path: string, params: Record<string, string>) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) query.set(key, value);
    }
    const qs = query.toString();
    const nextHash = `#${path}${qs ? `?${qs}` : ''}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
      const next = parseHash(nextHash);
      lastRouteRef.current = { route: next.route, slug: next.slug };
      setParsed(next);
    }
  }, []);

  const handleOpenEvent = useCallback(
    (slug: string) => {
      navigate(`#/events/${slug}`);
    },
    [navigate]
  );

  const handleFilterCategory = useCallback(
    (category: string) => {
      navigate(`#/opportunities?category=${encodeURIComponent(category)}`);
    },
    [navigate]
  );

  const handleToggleSave = useCallback(
    (id: string) => {
      const prev = stateRef.current;
      const bucketKey = getActiveBucketKey(prev.currentUser);
      const bucket = getUserBucket(prev, bucketKey);
      const exists = bucket.savedOpportunityIds.includes(id);
      const opp = OPPORTUNITIES.find((o) => o.id === id);

      setState((curr) => {
        const key = getActiveBucketKey(curr.currentUser);
        return updateUserBucket(curr, key, (b) => {
          const has = b.savedOpportunityIds.includes(id);
          return {
            ...b,
            savedOpportunityIds: has
              ? b.savedOpportunityIds.filter((item) => item !== id)
              : [id, ...b.savedOpportunityIds],
          };
        });
      });

      showToast(
        exists
          ? `Removed "${opp?.title ?? 'opportunity'}" from saved list.`
          : prev.currentUser
            ? `Saved "${opp?.title ?? 'opportunity'}" to your dashboard.`
            : `Saved "${opp?.title ?? 'opportunity'}" locally. Sign in to keep it in your dashboard.`,
        exists ? 'info' : 'success'
      );
    },
    [showToast]
  );

  const handleRegister = useCallback(
    (payload: {
      opportunityId: string;
      fullName: string;
      email: string;
      institution: string;
      teamName?: string;
      roleTrack: string;
      motivation: string;
    }) => {
      const prev = stateRef.current;
      const opp = OPPORTUNITIES.find((o) => o.id === payload.opportunityId);
      const isSignedIn = Boolean(prev.currentUser);
      const bucketKey = isSignedIn ? prev.currentUser!.id : GUEST_BUCKET_KEY;
      const nowStamp = Date.now();

      const newReg = {
        id: `reg-${nowStamp}`,
        opportunityId: payload.opportunityId,
        userId: bucketKey,
        teamName: payload.teamName,
        institution: payload.institution,
        roleTrack: payload.roleTrack,
        motivation: payload.motivation,
        status: 'Submitted' as const,
        submittedAt: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'Asia/Kolkata',
        }),
      };

      const newNotif = {
        id: `notif-${nowStamp}`,
        title: `Registration confirmed: ${opp?.title ?? 'Event'}`,
        message: `We logged your entry under ${payload.roleTrack}. Watch your dashboard for shortlist updates.`,
        createdAt: 'Just now',
        read: false,
        link: opp ? `#/events/${opp.slug}` : '#/dashboard',
      };

      setState((curr) => {
        const key = curr.currentUser?.id ?? GUEST_BUCKET_KEY;
        return updateUserBucket(curr, key, (b) => {
          if (b.registrations.some((r) => r.opportunityId === payload.opportunityId)) {
            return b;
          }
          return {
            ...b,
            registrations: [newReg, ...b.registrations],
            notifications: [newNotif, ...b.notifications],
          };
        });
      });

      showToast(
        isSignedIn
          ? `Registered for ${opp?.title ?? 'the event'}. View status in your dashboard.`
          : `Registered as guest for ${opp?.title ?? 'the event'}. Sign in or create an account to manage it in your dashboard.`
      );
    },
    [showToast]
  );

  const handleWithdraw = useCallback(
    (regId: string) => {
      setState((curr) => {
        const key = getActiveBucketKey(curr.currentUser);
        return updateUserBucket(curr, key, (b) => ({
          ...b,
          registrations: b.registrations.filter((r) => r.id !== regId),
        }));
      });
      showToast('Registration withdrawn.', 'info');
    },
    [showToast]
  );

  const handleDemoLogin = useCallback(() => {
    setState((curr) => {
      const demoAccount = curr.accounts.find((a) => a.id === DEFAULT_DEMO_USER.id);
      const demoProfile: StudentProfile = demoAccount
        ? {
            id: demoAccount.id,
            name: demoAccount.name,
            email: demoAccount.email,
            college: demoAccount.college,
            degree: demoAccount.degree,
            city: demoAccount.city,
            graduationYear: demoAccount.graduationYear,
            bio: demoAccount.bio,
            skills: demoAccount.skills,
            github: demoAccount.github,
            linkedin: demoAccount.linkedin,
            role: demoAccount.role,
            joinedAt: demoAccount.joinedAt,
          }
        : DEFAULT_DEMO_USER;
      return {
        ...curr,
        currentUser: demoProfile,
        userData: curr.userData[demoProfile.id]
          ? curr.userData
          : { ...curr.userData, [demoProfile.id]: createDemoBucket() },
      };
    });
    showToast('Signed in to demo student workspace (Priya Sharma).');
    navigate('#/dashboard');
  }, [navigate, showToast]);

  const handleLogin = useCallback(
    (email: string, password: string): string | null => {
      const account = stateRef.current.accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
      if (!account || account.password !== password) {
        return 'Incorrect email or password. Try the demo account or create a new profile.';
      }
      const { password: _ignored, ...profile } = account;
      void _ignored;
      setState((curr) => ({
        ...curr,
        currentUser: profile,
        userData: curr.userData[profile.id]
          ? curr.userData
          : {
              ...curr.userData,
              [profile.id]:
                profile.id === DEFAULT_DEMO_USER.id ? createDemoBucket() : createEmptyBucket(),
            },
      }));
      showToast(`Welcome back, ${profile.name.split(' ')[0]}!`);
      navigate('#/dashboard');
      return null;
    },
    [navigate, showToast]
  );

  const handleSignup = useCallback(
    (payload: {
      name: string;
      email: string;
      password: string;
      college: string;
      degree: string;
    }): string | null => {
      const exists = stateRef.current.accounts.some(
        (a) => a.email.toLowerCase() === payload.email.toLowerCase()
      );
      if (exists) {
        return 'An account with this email already exists. Switch to Log In instead.';
      }
      const nowStamp = Date.now();
      const newProfile: StudentProfile = {
        id: `usr-${nowStamp}`,
        name: payload.name,
        email: payload.email,
        college: payload.college,
        degree: payload.degree,
        city: 'India',
        graduationYear: '2027',
        bio: 'New InteractUp student builder ready to collaborate on hackathons and internships.',
        skills: ['Teamwork', 'Communication'],
        role: 'Student Builder',
        joinedAt: formatCurrentMonthYear(),
      };
      setState((curr) => ({
        ...curr,
        currentUser: newProfile,
        accounts: [...curr.accounts, { ...newProfile, password: payload.password }],
        userData: {
          ...curr.userData,
          [newProfile.id]: {
            ...createEmptyBucket(),
            notifications: [
              {
                id: `notif-welcome-${nowStamp}`,
                title: 'Welcome to InteractUp Nexus',
                message: 'Explore open challenges or join a student team in the Community hub.',
                createdAt: 'Just now',
                read: false,
                link: '#/community',
              },
            ],
          },
        },
      }));
      showToast(`Account created! Welcome to InteractUp, ${payload.name.split(' ')[0]}.`);
      navigate('#/dashboard');
      return null;
    },
    [navigate, showToast]
  );

  const handleSignOut = useCallback(() => {
    setState((curr) => ({ ...curr, currentUser: null }));
    showToast('Signed out cleanly.', 'info');
    navigate('#/');
  }, [navigate, showToast]);

  const handleUpdateProfile = useCallback(
    (patch: Partial<StudentProfile>) => {
      setState((curr) => {
        if (!curr.currentUser) return curr;
        const updated = { ...curr.currentUser, ...patch };
        return {
          ...curr,
          currentUser: updated,
          accounts: curr.accounts.map((a) => (a.id === updated.id ? { ...a, ...patch } : a)),
        };
      });
      showToast('Profile settings saved.');
    },
    [showToast]
  );

  const handleToggleConnect = useCallback(
    (memberId: string) => {
      const prev = stateRef.current;
      const bucketKey = getActiveBucketKey(prev.currentUser);
      const bucket = getUserBucket(prev, bucketKey);
      const connected = bucket.connectedMemberIds.includes(memberId);

      setState((curr) => {
        const key = getActiveBucketKey(curr.currentUser);
        return updateUserBucket(curr, key, (b) => {
          const isConnected = b.connectedMemberIds.includes(memberId);
          return {
            ...b,
            connectedMemberIds: isConnected
              ? b.connectedMemberIds.filter((id) => id !== memberId)
              : [...b.connectedMemberIds, memberId],
          };
        });
      });

      showToast(
        connected ? 'Connection removed.' : 'Connected! You can now collaborate on teams.',
        connected ? 'info' : 'success'
      );
    },
    [showToast]
  );

  const handleCreateTeam = useCallback(
    (payload: {
      name: string;
      eventId: string;
      summary: string;
      lookingFor: string[];
      maxMembers: number;
    }) => {
      const opp = OPPORTUNITIES.find((o) => o.id === payload.eventId) || OPPORTUNITIES[0];
      const creatorName = stateRef.current.currentUser?.name || 'Guest Student';
      const creatorCollege = stateRef.current.currentUser?.college || 'InteractUp Guest';

      setState((curr) => ({
        ...curr,
        teams: [
          {
            id: `team-${Date.now()}`,
            name: payload.name,
            eventId: opp.id,
            eventTitle: opp.title,
            creatorName,
            creatorCollege,
            summary: payload.summary,
            lookingFor: payload.lookingFor.length > 0 ? payload.lookingFor : ['Builder'],
            currentMembers: 1,
            maxMembers: payload.maxMembers,
            members: [creatorName],
            createdAt: 'Just now',
          },
          ...curr.teams,
        ],
      }));
      showToast(`Team "${payload.name}" published.`);
    },
    [showToast]
  );

  const handleToggleJoinTeam = useCallback(
    (teamId: string) => {
      const prev = stateRef.current;
      const memberName = prev.currentUser?.name || 'Guest Student';
      const team = prev.teams.find((t) => t.id === teamId);
      if (!team) return;

      const alreadyIn = team.members.includes(memberName);
      if (!alreadyIn && team.members.length >= team.maxMembers) {
        showToast(`"${team.name}" is already full.`, 'info');
        return;
      }

      setState((curr) => ({
        ...curr,
        teams: curr.teams.map((t) => {
          if (t.id !== teamId) return t;
          const isMember = t.members.includes(memberName);
          if (!isMember && t.members.length >= t.maxMembers) {
            return t;
          }
          const nextMembers = isMember
            ? t.members.filter((m) => m !== memberName)
            : [...t.members, memberName];
          return { ...t, members: nextMembers, currentMembers: nextMembers.length };
        }),
      }));

      showToast(
        alreadyIn ? `Left team "${team.name}".` : `Joined "${team.name}"!`,
        alreadyIn ? 'info' : 'success'
      );
    },
    [showToast]
  );

  const handleUpvoteProject = useCallback((projectId: string) => {
    setState((curr) => ({
      ...curr,
      projects: curr.projects.map((p) => {
        if (p.id !== projectId) return p;
        const upvoted = !p.upvotedByMe;
        return {
          ...p,
          upvotedByMe: upvoted,
          upvotes: p.upvotes + (upvoted ? 1 : -1),
        };
      }),
    }));
  }, []);

  const handleAddProject = useCallback(
    (payload: {
      title: string;
      tagline: string;
      teamName: string;
      category: string;
      summary: string;
      stack: string[];
      demoUrl: string;
      repoUrl: string;
    }) => {
      const author = stateRef.current.currentUser?.name || 'Guest Student';
      setState((curr) => ({
        ...curr,
        projects: [
          {
            id: `proj-${Date.now()}`,
            title: payload.title,
            tagline: payload.tagline,
            teamName: payload.teamName,
            eventOrigin: 'Community Submission',
            builders: [author],
            category: payload.category,
            summary: payload.summary,
            stack: payload.stack.length > 0 ? payload.stack : ['TypeScript'],
            demoUrl: payload.demoUrl,
            repoUrl: payload.repoUrl,
            upvotes: 1,
            upvotedByMe: true,
          },
          ...curr.projects,
        ],
      }));
      showToast(`Published "${payload.title}" to the showcase.`);
    },
    [showToast]
  );

  const handleAddDiscussion = useCallback(
    (payload: { title: string; topic: DiscussionThread['topic']; body: string }) => {
      const authorName = stateRef.current.currentUser?.name || 'Guest Student';
      const authorCollege = stateRef.current.currentUser?.college || 'InteractUp Guest';
      setState((curr) => ({
        ...curr,
        discussions: [
          {
            id: `disc-${Date.now()}`,
            title: payload.title,
            topic: payload.topic,
            authorName,
            authorCollege,
            body: payload.body,
            createdAt: 'Just now',
            replies: [],
          },
          ...curr.discussions,
        ],
      }));
      showToast('Discussion posted to the community.');
    },
    [showToast]
  );

  const handleAddReply = useCallback(
    (threadId: string, body: string) => {
      const authorName = stateRef.current.currentUser?.name || 'Guest Student';
      const authorCollege = stateRef.current.currentUser?.college || 'InteractUp Guest';
      setState((curr) => ({
        ...curr,
        discussions: curr.discussions.map((d) =>
          d.id !== threadId
            ? d
            : {
                ...d,
                replies: [
                  ...d.replies,
                  {
                    id: `rep-${Date.now()}`,
                    authorName,
                    authorCollege,
                    body,
                    createdAt: 'Just now',
                  },
                ],
              }
        ),
      }));
      showToast('Reply posted.');
    },
    [showToast]
  );

  const handleMarkRead = useCallback((notifId: string) => {
    setState((curr) => {
      const key = getActiveBucketKey(curr.currentUser);
      return updateUserBucket(curr, key, (b) => ({
        ...b,
        notifications: b.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
      }));
    });
  }, []);

  const handleMarkAllRead = useCallback(() => {
    setState((curr) => {
      const key = getActiveBucketKey(curr.currentUser);
      return updateUserBucket(curr, key, (b) => ({
        ...b,
        notifications: b.notifications.map((n) => ({ ...n, read: true })),
      }));
    });
    showToast('All notifications marked read.', 'info');
  }, [showToast]);

  const activeBucketKey = getActiveBucketKey(state.currentUser);
  const activeBucket = useMemo(
    () => state.userData[activeBucketKey] ?? createEmptyBucket(),
    [state.userData, activeBucketKey]
  );

  const registeredIds = useMemo(
    () => activeBucket.registrations.map((r) => r.opportunityId),
    [activeBucket.registrations]
  );

  const spotsDeltaByOpp = useMemo(
    () => computeSpotsDeltaByOpportunity(state.userData),
    [state.userData]
  );

  const currentEvent = useMemo(
    () => (parsed.route === 'event' ? OPPORTUNITIES.find((o) => o.slug === parsed.slug) : undefined),
    [parsed.route, parsed.slug]
  );

  useEffect(() => {
    switch (parsed.route) {
      case 'opportunities':
        document.title = 'Explore Opportunities — InteractUp Nexus';
        break;
      case 'event':
        document.title = currentEvent
          ? `${currentEvent.title} — InteractUp Nexus`
          : 'Opportunity Not Found — InteractUp Nexus';
        break;
      case 'community':
        document.title = 'Community Hub — InteractUp Nexus';
        break;
      case 'dashboard':
        document.title = 'Student Dashboard — InteractUp Nexus';
        break;
      case 'auth':
        document.title = 'Sign In or Join — InteractUp Nexus';
        break;
      default:
        document.title = 'InteractUp Nexus — Connect. Collaborate. Create Your Future.';
    }
  }, [parsed.route, currentEvent]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0a1628] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar currentRoute={parsed.route} currentUser={state.currentUser} onNavigate={navigate} />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Suspense fallback={<PageFallback />}>
          {parsed.route === 'home' && (
          <HomePage
            savedIds={activeBucket.savedOpportunityIds}
            registeredIds={registeredIds}
            spotsDeltaByOpp={spotsDeltaByOpp}
            onToggleSave={handleToggleSave}
            onOpenEvent={handleOpenEvent}
            onNavigate={navigate}
            onFilterCategory={handleFilterCategory}
          />
        )}

        {parsed.route === 'opportunities' && (
          <ExplorePage
            initialCategory={parsed.query.get('category') || 'All'}
            initialQuery={parsed.query.get('q') || ''}
            initialMode={parsed.query.get('mode') || 'All Modes'}
            initialSort={parsed.query.get('sort') || 'deadline'}
            savedIds={activeBucket.savedOpportunityIds}
            registeredIds={registeredIds}
            onToggleSave={handleToggleSave}
            onOpenEvent={handleOpenEvent}
            onSyncQuery={(params) => replaceHashQuery('/opportunities', params)}
          />
        )}

        {parsed.route === 'event' && currentEvent && (
          <EventDetailsPage
            key={currentEvent.id}
            opportunity={currentEvent}
            spotsDelta={spotsDeltaByOpp[currentEvent.id] ?? 0}
            currentUser={state.currentUser}
            isSaved={activeBucket.savedOpportunityIds.includes(currentEvent.id)}
            existingRegistration={activeBucket.registrations.find(
              (r) => r.opportunityId === currentEvent.id
            )}
            onBack={() =>
              window.history.length > 1 ? window.history.back() : navigate('#/opportunities')
            }
            onToggleSave={handleToggleSave}
            onRegister={handleRegister}
            onWithdraw={handleWithdraw}
            onNavigate={navigate}
            onNotify={showToast}
          />
        )}

        {parsed.route === 'event' && !currentEvent && (
          <div className="mx-auto max-w-[1200px] px-4 py-20 text-center sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold text-slate-900">Opportunity not found</h1>
            <p className="mt-2 text-sm text-slate-600">
              This listing may have moved or closed. Browse all currently open programs instead.
            </p>
            <button
              type="button"
              onClick={() => navigate('#/opportunities')}
              className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Back to Opportunities
            </button>
          </div>
        )}

        {parsed.route === 'community' && (
          <CommunityPage
            initialTab={parsed.query.get('tab') || undefined}
            currentUser={state.currentUser}
            connectedMemberIds={activeBucket.connectedMemberIds}
            teams={state.teams}
            projects={state.projects}
            discussions={state.discussions}
            onToggleConnect={handleToggleConnect}
            onCreateTeam={handleCreateTeam}
            onToggleJoinTeam={handleToggleJoinTeam}
            onUpvoteProject={handleUpvoteProject}
            onAddProject={handleAddProject}
            onAddDiscussion={handleAddDiscussion}
            onAddReply={handleAddReply}
            onNavigate={navigate}
            onTabChange={(nextTab) =>
              replaceHashQuery('/community', nextTab === 'networking' ? {} : { tab: nextTab })
            }
          />
        )}

        {parsed.route === 'dashboard' && (
          <DashboardPage
            key={state.currentUser?.id ?? 'guest'}
            currentUser={state.currentUser}
            registrations={activeBucket.registrations}
            savedIds={activeBucket.savedOpportunityIds}
            notifications={activeBucket.notifications}
            connectedCount={activeBucket.connectedMemberIds.length}
            onDemoLogin={handleDemoLogin}
            onSignOut={handleSignOut}
            onUpdateProfile={handleUpdateProfile}
            onToggleSave={handleToggleSave}
            onWithdraw={handleWithdraw}
            onMarkRead={handleMarkRead}
            onMarkAllRead={handleMarkAllRead}
            onNavigate={navigate}
            onOpenEvent={handleOpenEvent}
          />
        )}

          {parsed.route === 'auth' && (
            <AuthPage onLogin={handleLogin} onSignup={handleSignup} onDemoLogin={handleDemoLogin} />
          )}
        </Suspense>
      </main>

      <Footer onNavigate={navigate} onFilterCategory={handleFilterCategory} />
      <Toast toast={toast} onDismiss={dismissToast} onPause={pauseToast} onResume={resumeToast} />
    </div>
  );
}
