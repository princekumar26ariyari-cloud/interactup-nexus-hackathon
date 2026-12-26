import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowBigUp,
  ArrowUpRight,
  Check,
  MessageSquare,
  Plus,
  Search,
  Send,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  DiscussionThread,
  ProjectShowcase,
  StudentProfile,
  TeamListing,
} from '../types';
import { COMMUNITY_MEMBERS, OPPORTUNITIES } from '../data/seed';
import { isValidHttpUrl } from '../lib/store';
import { MediaFrame } from '../components/MediaFrame';
import { ProjectPreviewModal } from '../components/ProjectPreviewModal';

export type CommunityTab = 'networking' | 'teams' | 'showcase' | 'discussions';

interface CommunityPageProps {
  initialTab?: string;
  currentUser: StudentProfile | null;
  connectedMemberIds: string[];
  teams: TeamListing[];
  projects: ProjectShowcase[];
  discussions: DiscussionThread[];
  onToggleConnect: (memberId: string) => void;
  onCreateTeam: (payload: {
    name: string;
    eventId: string;
    summary: string;
    lookingFor: string[];
    maxMembers: number;
  }) => void;
  onToggleJoinTeam: (teamId: string) => void;
  onUpvoteProject: (projectId: string) => void;
  onAddProject: (payload: {
    title: string;
    tagline: string;
    teamName: string;
    category: string;
    summary: string;
    stack: string[];
    demoUrl: string;
    repoUrl: string;
  }) => void;
  onAddDiscussion: (payload: {
    title: string;
    topic: DiscussionThread['topic'];
    body: string;
  }) => void;
  onAddReply: (threadId: string, body: string) => void;
  onNavigate: (hash: string) => void;
  onTabChange?: (tab: CommunityTab) => void;
}

const TAB_ITEMS: { id: CommunityTab; label: string }[] = [
  { id: 'networking', label: 'Networking' },
  { id: 'teams', label: 'Teams' },
  { id: 'showcase', label: 'Project Showcase' },
  { id: 'discussions', label: 'Discussions' },
];

const DISCUSSION_TOPICS = [
  'All',
  'Hackathons',
  'Internships',
  'Public Speaking',
  'Team Building',
  'Scholarships',
] as const;

export function CommunityPage({
  initialTab,
  currentUser,
  connectedMemberIds,
  teams,
  projects,
  discussions,
  onToggleConnect,
  onCreateTeam,
  onToggleJoinTeam,
  onUpvoteProject,
  onAddProject,
  onAddDiscussion,
  onAddReply,
  onNavigate,
  onTabChange,
}: CommunityPageProps) {
  const resolveTab = (raw?: string): CommunityTab => {
    if (raw === 'teams' || raw === 'showcase' || raw === 'projects' || raw === 'discussions' || raw === 'networking') {
      return raw === 'projects' ? 'showcase' : raw;
    }
    return 'networking';
  };

  const [tab, setTab] = useState<CommunityTab>(resolveTab(initialTab));
  const [memberSearch, setMemberSearch] = useState('');

  // Team creation state
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [teamEventId, setTeamEventId] = useState(OPPORTUNITIES[0].id);
  const [teamRoles, setTeamRoles] = useState('Frontend Developer, UX Designer');
  const [teamMax, setTeamMax] = useState(4);
  const [teamSummary, setTeamSummary] = useState('');
  const [teamError, setTeamError] = useState('');

  // Project showcase form state
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projTitle, setProjTitle] = useState('');
  const [projTagline, setProjTagline] = useState('');
  const [projTeam, setProjTeam] = useState('');
  const [projCategory, setProjCategory] = useState('Civic Tech');
  const [projStack, setProjStack] = useState('React, TypeScript');
  const [projDemo, setProjDemo] = useState('');
  const [projRepo, setProjRepo] = useState('');
  const [projSummary, setProjSummary] = useState('');
  const [projError, setProjError] = useState('');

  // Discussions state
  const [topicFilter, setTopicFilter] = useState<(typeof DISCUSSION_TOPICS)[number]>('All');
  const [showThreadForm, setShowThreadForm] = useState(false);
  const [threadTitle, setThreadTitle] = useState('');
  const [threadTopic, setThreadTopic] = useState<DiscussionThread['topic']>('Hackathons');
  const [threadBody, setThreadBody] = useState('');
  const [threadError, setThreadError] = useState('');
  const [openThreadId, setOpenThreadId] = useState<string | null>(discussions[0]?.id ?? null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});
  const [previewProjectId, setPreviewProjectId] = useState<string | null>(null);

  const previewProject = useMemo(
    () => (previewProjectId ? projects.find((p) => p.id === previewProjectId) ?? null : null),
    [previewProjectId, projects]
  );

  useEffect(() => {
    setTab(resolveTab(initialTab));
  }, [initialTab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !previewProjectId) {
        setShowTeamForm(false);
        setShowProjectForm(false);
        setShowThreadForm(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewProjectId]);

  const handleTabSelect = (next: CommunityTab) => {
    setTab(next);
    onTabChange?.(next);
  };

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return COMMUNITY_MEMBERS;
    return COMMUNITY_MEMBERS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.college.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q) ||
        m.focus.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
    );
  }, [memberSearch]);

  const filteredThreads = useMemo(() => {
    if (topicFilter === 'All') return discussions;
    return discussions.filter((d) => d.topic === topicFilter);
  }, [discussions, topicFilter]);

  const memberDisplayName = currentUser?.name || 'Guest Student';

  const handleTeamSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || teamSummary.trim().length < 15) {
      setTeamError('Enter a team name and at least a 15-character description of what you are building.');
      return;
    }
    setTeamError('');
    onCreateTeam({
      name: teamName.trim(),
      eventId: teamEventId,
      summary: teamSummary.trim(),
      lookingFor: teamRoles
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      maxMembers: teamMax,
    });
    setTeamName('');
    setTeamEventId(OPPORTUNITIES[0].id);
    setTeamRoles('Frontend Developer, UX Designer');
    setTeamMax(4);
    setTeamSummary('');
    setShowTeamForm(false);
  };

  const handleProjectSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projTagline.trim() || projSummary.trim().length < 15) {
      setProjError('Please provide a project title, short tagline, and brief summary (15+ characters).');
      return;
    }
    const cleanDemo = projDemo.trim();
    const cleanRepo = projRepo.trim();
    if (cleanDemo && !isValidHttpUrl(cleanDemo)) {
      setProjError('Demo URL must start with http:// or https://.');
      return;
    }
    if (cleanRepo && !isValidHttpUrl(cleanRepo)) {
      setProjError('Repository URL must start with http:// or https://.');
      return;
    }
    setProjError('');
    onAddProject({
      title: projTitle.trim(),
      tagline: projTagline.trim(),
      teamName: projTeam.trim() || `${memberDisplayName.split(' ')[0]}'s Team`,
      category: projCategory,
      summary: projSummary.trim(),
      stack: projStack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      demoUrl: cleanDemo,
      repoUrl: cleanRepo,
    });
    setProjTitle('');
    setProjTagline('');
    setProjTeam('');
    setProjCategory('Civic Tech');
    setProjStack('React, TypeScript');
    setProjDemo('');
    setProjRepo('');
    setProjSummary('');
    setShowProjectForm(false);
  };

  const handleThreadSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (threadTitle.trim().length < 8 || threadBody.trim().length < 20) {
      setThreadError('Include a clear headline (8+ chars) and context (20+ chars).');
      return;
    }
    setThreadError('');
    onAddDiscussion({
      title: threadTitle.trim(),
      topic: threadTopic,
      body: threadBody.trim(),
    });
    setThreadTitle('');
    setThreadBody('');
    setShowThreadForm(false);
  };

  const handleReplySubmit = (threadId: string, e: FormEvent) => {
    e.preventDefault();
    const body = (replyDrafts[threadId] || '').trim();
    if (body.length < 3) {
      setReplyErrors((prev) => ({ ...prev, [threadId]: 'Reply must be at least 3 characters.' }));
      return;
    }
    setReplyErrors((prev) => {
      if (!prev[threadId]) return prev;
      const next = { ...prev };
      delete next[threadId];
      return next;
    });
    onAddReply(threadId, body);
    setReplyDrafts((prev) => ({ ...prev, [threadId]: '' }));
  };

  const avatarColor = (tone: 'navy' | 'electric' | 'violet') => {
    if (tone === 'violet') return 'bg-violet-700 text-white';
    if (tone === 'electric') return 'bg-blue-600 text-white';
    return 'bg-[#0a1628] text-white';
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8">
        <p className="text-sm font-semibold text-blue-700">Peer Network</p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          InteractUp Community
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Meet student builders across colleges, form teams for upcoming challenges, publish shipped projects,
          and trade candid feedback in discussions.
        </p>

        {/* Segmented tabs */}
        <div
          className="mt-7 inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Community sections"
        >
          {TAB_ITEMS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabSelect(item.id)}
                className={`whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active ? 'bg-white text-[#0a1628] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Student Networking */}
      {tab === 'networking' && (
        <section className="mt-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="relative w-full max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Filter by college, city, or skill..."
                aria-label="Search students"
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm focus:border-blue-600"
              />
            </div>
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              {connectedMemberIds.length} active connections
            </p>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
              <p className="text-sm font-medium text-slate-700">No students match "{memberSearch}".</p>
              <button
                type="button"
                onClick={() => setMemberSearch('')}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Show All Members
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredMembers.map((member) => {
                const connected = connectedMemberIds.includes(member.id);
                return (
                  <article
                    key={member.id}
                    className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatarColor(
                            member.accentTone
                          )}`}
                          aria-hidden="true"
                        >
                          {member.initials}
                        </div>
                        <div className="min-w-0">
                          <h2 className="truncate text-base font-bold text-slate-900">{member.name}</h2>
                          <p className="truncate text-xs text-slate-500">
                            {member.college} · {member.city}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-xs font-semibold text-blue-700">
                      {member.focus} · {member.year}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{member.bio}</p>
                    <p className="mt-3 text-xs text-slate-500">{member.skills.join(' · ')}</p>

                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <span className="text-xs font-medium text-slate-500">Open to {member.openTo}</span>
                        <button
                          type="button"
                          onClick={() => onToggleConnect(member.id)}
                          aria-pressed={connected}
                          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                            connected
                              ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                              : 'bg-[#0a1628] text-white hover:bg-blue-700'
                          }`}
                        >
                          {connected ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Connected
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                              Connect
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Team Creation & Finder */}
      {tab === 'teams' && (
        <section className="mt-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Open Challenge Teams</h2>
              <p className="mt-1 text-sm text-slate-600">
                Join an existing squad or launch a new team listing to recruit peers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTeamForm((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              {showTeamForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showTeamForm ? 'Cancel' : 'Create Team'}
            </button>
          </div>

          {showTeamForm && (
            <form
              onSubmit={handleTeamSubmit}
              className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6"
            >
              <h3 className="text-base font-bold text-slate-900">Launch a Team Listing</h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="team-name" className="block text-xs font-semibold text-slate-700">
                    Team Name
                  </label>
                  <input
                    id="team-name"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. CivicPulse Builders"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="team-event" className="block text-xs font-semibold text-slate-700">
                    Target Opportunity
                  </label>
                  <select
                    id="team-event"
                    value={teamEventId}
                    onChange={(e) => setTeamEventId(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    {OPPORTUNITIES.filter(
                      (o) => o.category === 'Hackathon' || o.category === 'Competition'
                    ).map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="team-roles" className="block text-xs font-semibold text-slate-700">
                    Looking For (comma separated)
                  </label>
                  <input
                    id="team-roles"
                    value={teamRoles}
                    onChange={(e) => setTeamRoles(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="team-max" className="block text-xs font-semibold text-slate-700">
                    Max Team Size
                  </label>
                  <select
                    id="team-max"
                    value={teamMax}
                    onChange={(e) => setTeamMax(Number(e.target.value))}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value={2}>2 Members</option>
                    <option value={3}>3 Members</option>
                    <option value={4}>4 Members</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="team-summary" className="block text-xs font-semibold text-slate-700">
                    Project Idea & Collaboration Plan
                  </label>
                  <textarea
                    id="team-summary"
                    rows={3}
                    value={teamSummary}
                    onChange={(e) => setTeamSummary(e.target.value)}
                    placeholder="What problem are you solving and when does your team sync?"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
              {teamError && <p className="mt-3 text-xs font-medium text-red-600">{teamError}</p>}
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center rounded-lg bg-[#0a1628] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Publish Team
                </button>
              </div>
            </form>
          )}

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teams.map((team) => {
              const joined = team.members.includes(memberDisplayName);
              const isFull = team.members.length >= team.maxMembers && !joined;
              return (
                <article
                  key={team.id}
                  className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-violet-700">{team.createdAt}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-slate-600 tabular-nums">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {team.members.length} / {team.maxMembers}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">{team.name}</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const target = OPPORTUNITIES.find((o) => o.id === team.eventId);
                      if (target) onNavigate(`#/events/${target.slug}`);
                    }}
                    className="mt-1 text-left text-xs font-medium text-blue-700 hover:underline"
                  >
                    {team.eventTitle}
                  </button>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{team.summary}</p>

                  <p className="mt-4 text-xs text-slate-500">
                    Seeking: <span className="font-medium text-slate-800">{team.lookingFor.join(' · ')}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Led by {team.creatorName} ({team.creatorCollege})
                  </p>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      disabled={isFull}
                      onClick={() => onToggleJoinTeam(team.id)}
                      className={`inline-flex min-h-[42px] w-full items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                        joined
                          ? 'border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
                          : isFull
                            ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                            : 'bg-[#0a1628] text-white hover:bg-blue-700'
                      }`}
                    >
                      {joined ? 'Leave Team' : isFull ? 'Team Full' : 'Request to Join'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Tab 3: Project Showcase */}
      {tab === 'showcase' && (
        <section className="mt-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Student Project Showcase</h2>
              <p className="mt-1 text-sm text-slate-600">
                Real builds launched across InteractUp hackathons, chapters, and fellowships.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowProjectForm((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              {showProjectForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showProjectForm ? 'Cancel' : 'Submit Project'}
            </button>
          </div>

          {showProjectForm && (
            <form
              onSubmit={handleProjectSubmit}
              className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6"
            >
              <h3 className="text-base font-bold text-slate-900">Share a Project Build</h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-title" className="block text-xs font-semibold text-slate-700">
                    Project Title
                  </label>
                  <input
                    id="proj-title"
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="e.g. CampusPulse — Room Availability Map"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="proj-tagline" className="block text-xs font-semibold text-slate-700">
                    One-Line Tagline
                  </label>
                  <input
                    id="proj-tagline"
                    value={projTagline}
                    onChange={(e) => setProjTagline(e.target.value)}
                    placeholder="What problem does it solve in 10 words?"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="proj-team" className="block text-xs font-semibold text-slate-700">
                    Team Name
                  </label>
                  <input
                    id="proj-team"
                    value={projTeam}
                    onChange={(e) => setProjTeam(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="proj-cat" className="block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    id="proj-cat"
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option>Civic Tech</option>
                    <option>Education</option>
                    <option>Student Tools</option>
                    <option>Developer Tools</option>
                    <option>Accessibility</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="proj-stack" className="block text-xs font-semibold text-slate-700">
                    Tech Stack (comma separated)
                  </label>
                  <input
                    id="proj-stack"
                    value={projStack}
                    onChange={(e) => setProjStack(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="proj-demo" className="block text-xs font-semibold text-slate-700">
                    Live Demo URL <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="proj-demo"
                    type="url"
                    value={projDemo}
                    onChange={(e) => setProjDemo(e.target.value)}
                    placeholder="https://your-demo.app"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="proj-repo" className="block text-xs font-semibold text-slate-700">
                    Repository URL <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="proj-repo"
                    type="url"
                    value={projRepo}
                    onChange={(e) => setProjRepo(e.target.value)}
                    placeholder="https://github.com/team/repo"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="proj-summary" className="block text-xs font-semibold text-slate-700">
                    Short Summary
                  </label>
                  <textarea
                    id="proj-summary"
                    rows={3}
                    value={projSummary}
                    onChange={(e) => setProjSummary(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
              {projError && <p className="mt-3 text-xs font-medium text-red-600">{projError}</p>}
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center rounded-lg bg-[#0a1628] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Publish to Showcase
                </button>
              </div>
            </form>
          )}

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {projects.map((proj) => (
              <article
                key={proj.id}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-[border-color,box-shadow] hover:border-slate-300 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setPreviewProjectId(proj.id)}
                  className="block w-full text-left focus-visible:outline-offset-[-2px]"
                  aria-label={`Preview ${proj.title}`}
                >
                  <MediaFrame
                    src={proj.image}
                    alt={proj.imageAlt || proj.title}
                    category={proj.category}
                    title={proj.title}
                    className="aspect-[16/10] w-full"
                    imgClassName="group-hover:scale-[1.03]"
                  />
                </button>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium text-slate-500">
                    <span className="font-semibold text-blue-700">{proj.category}</span> · {proj.eventOrigin}
                  </p>
                  <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900">
                    <button
                      type="button"
                      onClick={() => setPreviewProjectId(proj.id)}
                      className="text-left transition-colors hover:text-blue-700"
                    >
                      {proj.title}
                    </button>
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {proj.teamName} · {proj.builders.join(', ')}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{proj.summary}</p>
                  <p className="mt-3 text-xs text-slate-500">{proj.stack.join(' · ')}</p>

                  <div className="mt-auto pt-5">
                    <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => onUpvoteProject(proj.id)}
                        aria-pressed={Boolean(proj.upvotedByMe)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                          proj.upvotedByMe
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <ArrowBigUp
                          className="h-4 w-4"
                          fill={proj.upvotedByMe ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        {proj.upvotes}
                      </button>

                      <div className="flex items-center gap-3 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setPreviewProjectId(proj.id)}
                          className="text-slate-700 transition-colors hover:text-blue-700 hover:underline"
                        >
                          Preview
                        </button>
                        {proj.repoUrl && (
                          <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-900 hover:underline"
                          >
                            Source
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {proj.demoUrl && (
                          <a
                            href={proj.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                          >
                            Demo
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Tab 4: Discussion Section */}
      {tab === 'discussions' && (
        <section className="mt-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {DISCUSSION_TOPICS.map((t) => {
                const active = topicFilter === t;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTopicFilter(t)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active ? 'bg-white text-[#0a1628] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowThreadForm((v) => !v)}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              {showThreadForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showThreadForm ? 'Cancel' : 'Start Discussion'}
            </button>
          </div>

          {showThreadForm && (
            <form
              onSubmit={handleThreadSubmit}
              className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="disc-title" className="block text-xs font-semibold text-slate-700">
                    Discussion Title
                  </label>
                  <input
                    id="disc-title"
                    value={threadTitle}
                    onChange={(e) => setThreadTitle(e.target.value)}
                    placeholder="Ask a question or share an insight..."
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="disc-topic" className="block text-xs font-semibold text-slate-700">
                    Topic
                  </label>
                  <select
                    id="disc-topic"
                    value={threadTopic}
                    onChange={(e) => setThreadTopic(e.target.value as DiscussionThread['topic'])}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option>Hackathons</option>
                    <option>Internships</option>
                    <option>Public Speaking</option>
                    <option>Team Building</option>
                    <option>Scholarships</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="disc-body" className="block text-xs font-semibold text-slate-700">
                    Details
                  </label>
                  <textarea
                    id="disc-body"
                    rows={3}
                    value={threadBody}
                    onChange={(e) => setThreadBody(e.target.value)}
                    placeholder="Provide enough context so peers can give practical feedback."
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
              {threadError && <p className="mt-3 text-xs font-medium text-red-600">{threadError}</p>}
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0a1628] px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Post Discussion
                </button>
              </div>
            </form>
          )}

          <div className="mt-8 space-y-4">
            {filteredThreads.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm text-slate-600">
                No discussions in this topic yet. Start the first conversation above.
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const expanded = openThreadId === thread.id;
                return (
                  <article key={thread.id} className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500">
                      <span className="font-semibold text-blue-700">{thread.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {thread.authorName}, {thread.authorCollege}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{thread.createdAt}</span>
                    </div>

                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      <button
                        type="button"
                        onClick={() => setOpenThreadId(expanded ? null : thread.id)}
                        className="text-left hover:text-blue-700"
                      >
                        {thread.title}
                      </button>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{thread.body}</p>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => setOpenThreadId(expanded ? null : thread.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700"
                      >
                        <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        {thread.replies.length} {thread.replies.length === 1 ? 'Reply' : 'Replies'}
                        {expanded ? ' · Hide' : ' · View & Reply'}
                      </button>
                    </div>

                    {expanded && (
                      <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
                        {thread.replies.length === 0 ? (
                          <p className="text-xs text-slate-500">No replies yet. Add your perspective below.</p>
                        ) : (
                          thread.replies.map((rep) => (
                            <div key={rep.id} className="rounded-lg bg-slate-50 p-4">
                              <p className="text-xs font-medium text-slate-500">
                                <span className="font-semibold text-slate-800">{rep.authorName}</span> ·{' '}
                                {rep.authorCollege} · {rep.createdAt}
                              </p>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{rep.body}</p>
                            </div>
                          ))
                        )}

                        <form onSubmit={(e) => handleReplySubmit(thread.id, e)} className="space-y-1.5">
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                              type="text"
                              value={replyDrafts[thread.id] || ''}
                              onChange={(e) => {
                                setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }));
                                setReplyErrors((prev) => {
                                  if (!prev[thread.id]) return prev;
                                  const next = { ...prev };
                                  delete next[thread.id];
                                  return next;
                                });
                              }}
                              placeholder="Write a helpful reply..."
                              aria-label={`Reply to ${thread.title}`}
                              className="min-h-[40px] flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-blue-600"
                            />
                            <button
                              type="submit"
                              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0a1628] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              <Send className="h-3.5 w-3.5" aria-hidden="true" />
                              Reply
                            </button>
                          </div>
                          {replyErrors[thread.id] && (
                            <p className="text-xs font-medium text-red-600" role="alert">
                              {replyErrors[thread.id]}
                            </p>
                          )}
                        </form>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </section>
      )}

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProjectId(null)}
        onUpvote={onUpvoteProject}
      />
    </div>
  );
}
