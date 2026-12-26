import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_DEMO_USER, OPPORTUNITIES } from './data/seed';
import { AppState, loadState, saveState } from './lib/store';
import { DiscussionThread, StudentProfile } from './types';
import { Navbar, RoutePath } from './components/Navbar';
import { Footer } from './components/Footer';
import { Toast, ToastMessage } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { CommunityPage } from './pages/CommunityPage';
import { DashboardPage } from './pages/DashboardPage';
import { AuthPage } from './pages/AuthPage';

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

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [parsed, setParsed] = useState<ParsedRoute>(() => parseHash(window.location.hash));
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setParsed(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3600);
  }, []);

  const navigate = useCallback((hash: string) => {
    const target = hash.startsWith('#') ? hash : `#${hash}`;
    if (window.location.hash === target) {
      setParsed(parseHash(target));
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    window.location.hash = target;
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
      setState((prev) => {
        const exists = prev.savedOpportunityIds.includes(id);
        const opp = OPPORTUNITIES.find((o) => o.id === id);
        showToast(
          exists
            ? `Removed "${opp?.title ?? 'opportunity'}" from saved list.`
            : `Saved "${opp?.title ?? 'opportunity'}" to your dashboard.`,
          exists ? 'info' : 'success'
        );
        return {
          ...prev,
          savedOpportunityIds: exists
            ? prev.savedOpportunityIds.filter((item) => item !== id)
            : [id, ...prev.savedOpportunityIds],
        };
      });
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
      const opp = OPPORTUNITIES.find((o) => o.id === payload.opportunityId);
      setState((prev) => {
        const activeUser: StudentProfile = prev.currentUser || {
          ...DEFAULT_DEMO_USER,
          name: payload.fullName,
          email: payload.email,
          college: payload.institution,
        };
        const newReg = {
          id: `reg-${Date.now()}`,
          opportunityId: payload.opportunityId,
          userId: activeUser.id,
          teamName: payload.teamName,
          institution: payload.institution,
          roleTrack: payload.roleTrack,
          motivation: payload.motivation,
          status: 'Submitted' as const,
          submittedAt: new Date().toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
        };
        const newNotif = {
          id: `notif-${Date.now()}`,
          title: `Registration confirmed: ${opp?.title ?? 'Event'}`,
          message: `We logged your entry under ${payload.roleTrack}. Watch your dashboard for shortlist updates.`,
          createdAt: 'Just now',
          read: false,
          link: opp ? `#/events/${opp.slug}` : '#/dashboard',
        };
        return {
          ...prev,
          currentUser: activeUser,
          registrations: [newReg, ...prev.registrations],
          notifications: [newNotif, ...prev.notifications],
        };
      });
      showToast(`Registered for ${opp?.title ?? 'the event'}. View status in your dashboard.`);
    },
    [showToast]
  );

  const handleWithdraw = useCallback(
    (regId: string) => {
      setState((prev) => ({
        ...prev,
        registrations: prev.registrations.filter((r) => r.id !== regId),
      }));
      showToast('Registration withdrawn.', 'info');
    },
    [showToast]
  );

  const handleDemoLogin = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentUser: prev.currentUser || DEFAULT_DEMO_USER,
    }));
    showToast('Signed in to demo student workspace (Priya Sharma).');
    navigate('#/dashboard');
  }, [navigate, showToast]);

  const handleLogin = useCallback(
    (email: string, password: string): string | null => {
      const account = state.accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
      if (!account || account.password !== password) {
        return 'Incorrect email or password. Try the demo account or create a new profile.';
      }
      const { password: _ignored, ...profile } = account;
      void _ignored;
      setState((prev) => ({ ...prev, currentUser: profile }));
      showToast(`Welcome back, ${profile.name.split(' ')[0]}!`);
      navigate('#/dashboard');
      return null;
    },
    [navigate, showToast, state.accounts]
  );

  const handleSignup = useCallback(
    (payload: {
      name: string;
      email: string;
      password: string;
      college: string;
      degree: string;
    }): string | null => {
      const exists = state.accounts.some((a) => a.email.toLowerCase() === payload.email.toLowerCase());
      if (exists) {
        return 'An account with this email already exists. Switch to Log In instead.';
      }
      const newProfile: StudentProfile = {
        id: `usr-${Date.now()}`,
        name: payload.name,
        email: payload.email,
        college: payload.college,
        degree: payload.degree,
        city: 'India',
        graduationYear: '2027',
        bio: 'New InteractUp student builder ready to collaborate on hackathons and internships.',
        skills: ['Teamwork', 'Communication'],
        role: 'Student Builder',
        joinedAt: 'December 2026',
      };
      setState((prev) => ({
        ...prev,
        currentUser: newProfile,
        accounts: [...prev.accounts, { ...newProfile, password: payload.password }],
        notifications: [
          {
            id: `notif-welcome-${Date.now()}`,
            title: 'Welcome to InteractUp Nexus',
            message: 'Explore open challenges or join a student team in the Community hub.',
            createdAt: 'Just now',
            read: false,
            link: '#/community',
          },
          ...prev.notifications,
        ],
      }));
      showToast(`Account created! Welcome to InteractUp, ${payload.name.split(' ')[0]}.`);
      navigate('#/dashboard');
      return null;
    },
    [navigate, showToast, state.accounts]
  );

  const handleSignOut = useCallback(() => {
    setState((prev) => ({ ...prev, currentUser: null }));
    showToast('Signed out cleanly.', 'info');
    navigate('#/');
  }, [navigate, showToast]);

  const handleUpdateProfile = useCallback(
    (patch: Partial<StudentProfile>) => {
      setState((prev) => {
        if (!prev.currentUser) return prev;
        const updated = { ...prev.currentUser, ...patch };
        return {
          ...prev,
          currentUser: updated,
          accounts: prev.accounts.map((a) => (a.id === updated.id ? { ...a, ...patch } : a)),
        };
      });
      showToast('Profile settings saved.');
    },
    [showToast]
  );

  const handleToggleConnect = useCallback(
    (memberId: string) => {
      setState((prev) => {
        const connected = prev.connectedMemberIds.includes(memberId);
        showToast(connected ? 'Connection removed.' : 'Connected! You can now collaborate on teams.', 'info');
        return {
          ...prev,
          connectedMemberIds: connected
            ? prev.connectedMemberIds.filter((id) => id !== memberId)
            : [...prev.connectedMemberIds, memberId],
        };
      });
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
      const creatorName = state.currentUser?.name || DEFAULT_DEMO_USER.name;
      const creatorCollege = state.currentUser?.college || DEFAULT_DEMO_USER.college;
      setState((prev) => ({
        ...prev,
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
          ...prev.teams,
        ],
      }));
      showToast(`Team "${payload.name}" published.`);
    },
    [showToast, state.currentUser]
  );

  const handleToggleJoinTeam = useCallback(
    (teamId: string) => {
      const memberName = state.currentUser?.name || DEFAULT_DEMO_USER.name;
      setState((prev) => {
        const team = prev.teams.find((t) => t.id === teamId);
        if (!team) return prev;
        const alreadyIn = team.members.includes(memberName);
        showToast(
          alreadyIn ? `Left team "${team.name}".` : `Joined "${team.name}"!`,
          alreadyIn ? 'info' : 'success'
        );
        return {
          ...prev,
          teams: prev.teams.map((t) => {
            if (t.id !== teamId) return t;
            const nextMembers = alreadyIn
              ? t.members.filter((m) => m !== memberName)
              : [...t.members, memberName];
            return { ...t, members: nextMembers, currentMembers: nextMembers.length };
          }),
        };
      });
    },
    [showToast, state.currentUser]
  );

  const handleUpvoteProject = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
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
      const author = state.currentUser?.name || DEFAULT_DEMO_USER.name;
      setState((prev) => ({
        ...prev,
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
          ...prev.projects,
        ],
      }));
      showToast(`Published "${payload.title}" to the showcase.`);
    },
    [showToast, state.currentUser]
  );

  const handleAddDiscussion = useCallback(
    (payload: { title: string; topic: DiscussionThread['topic']; body: string }) => {
      const authorName = state.currentUser?.name || DEFAULT_DEMO_USER.name;
      const authorCollege = state.currentUser?.college || DEFAULT_DEMO_USER.college;
      setState((prev) => ({
        ...prev,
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
          ...prev.discussions,
        ],
      }));
      showToast('Discussion posted to the community.');
    },
    [showToast, state.currentUser]
  );

  const handleAddReply = useCallback(
    (threadId: string, body: string) => {
      const authorName = state.currentUser?.name || DEFAULT_DEMO_USER.name;
      const authorCollege = state.currentUser?.college || DEFAULT_DEMO_USER.college;
      setState((prev) => ({
        ...prev,
        discussions: prev.discussions.map((d) =>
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
    [showToast, state.currentUser]
  );

  const handleMarkRead = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  }, []);

  const handleMarkAllRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked read.', 'info');
  }, [showToast]);

  const registeredIds = state.registrations.map((r) => r.opportunityId);
  const currentEvent =
    parsed.route === 'event' ? OPPORTUNITIES.find((o) => o.slug === parsed.slug) : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar currentRoute={parsed.route} currentUser={state.currentUser} onNavigate={navigate} />

      <main className="flex-1">
        {parsed.route === 'home' && (
          <HomePage
            savedIds={state.savedOpportunityIds}
            registeredIds={registeredIds}
            onToggleSave={handleToggleSave}
            onOpenEvent={handleOpenEvent}
            onNavigate={navigate}
            onFilterCategory={handleFilterCategory}
          />
        )}

        {parsed.route === 'opportunities' && (
          <ExplorePage
            initialCategory={parsed.query.get('category') || 'All'}
            savedIds={state.savedOpportunityIds}
            registeredIds={registeredIds}
            onToggleSave={handleToggleSave}
            onOpenEvent={handleOpenEvent}
          />
        )}

        {parsed.route === 'event' && currentEvent && (
          <EventDetailsPage
            key={currentEvent.id}
            opportunity={currentEvent}
            currentUser={state.currentUser}
            isSaved={state.savedOpportunityIds.includes(currentEvent.id)}
            existingRegistration={state.registrations.find((r) => r.opportunityId === currentEvent.id)}
            onBack={() => navigate('#/opportunities')}
            onToggleSave={handleToggleSave}
            onRegister={handleRegister}
            onWithdraw={handleWithdraw}
            onNavigate={navigate}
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
            connectedMemberIds={state.connectedMemberIds}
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
          />
        )}

        {parsed.route === 'dashboard' && (
          <DashboardPage
            key={state.currentUser?.id ?? 'guest'}
            currentUser={state.currentUser}
            registrations={state.registrations}
            savedIds={state.savedOpportunityIds}
            notifications={state.notifications}
            connectedCount={state.connectedMemberIds.length}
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
      </main>

      <Footer onNavigate={navigate} onFilterCategory={handleFilterCategory} />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
