import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { OpportunityCategory } from '../types';
import { OPPORTUNITIES } from '../data/seed';
import { OpportunityCard } from '../components/OpportunityCard';

interface ExplorePageProps {
  initialCategory?: string;
  savedIds: string[];
  registeredIds: string[];
  onToggleSave: (id: string) => void;
  onOpenEvent: (slug: string) => void;
}

const CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'Hackathon',
  'Internship',
  'Competition',
  'Workshop',
  'Scholarship',
];

const MODES = ['All Modes', 'Online', 'Hybrid'] as const;

export function ExplorePage({
  initialCategory = 'All',
  savedIds,
  registeredIds,
  onToggleSave,
  onOpenEvent,
}: ExplorePageProps) {
  const normalizedInitial = CATEGORIES.includes(initialCategory as 'All' | OpportunityCategory)
    ? (initialCategory as 'All' | OpportunityCategory)
    : 'All';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | OpportunityCategory>(normalizedInitial);
  const [mode, setMode] = useState<(typeof MODES)[number]>('All Modes');
  const [sortBy, setSortBy] = useState<'deadline' | 'popular' | 'title'>('deadline');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCategory(normalizedInitial);
  }, [normalizedInitial]);

  const handleCategoryChange = (next: 'All' | OpportunityCategory) => {
    setLoading(true);
    setCategory(next);
    window.setTimeout(() => setLoading(false), 180);
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setMode('All Modes');
    setSortBy('deadline');
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = OPPORTUNITIES.filter((opp) => {
      const matchesCat = category === 'All' || opp.category === category;
      const matchesMode = mode === 'All Modes' || opp.mode === mode;
      const matchesQuery =
        !q ||
        opp.title.toLowerCase().includes(q) ||
        opp.organizer.toLowerCase().includes(q) ||
        opp.summary.toLowerCase().includes(q) ||
        opp.skills.some((s) => s.toLowerCase().includes(q));
      return matchesCat && matchesMode && matchesQuery;
    });

    if (sortBy === 'deadline') {
      return [...list].sort((a, b) => a.deadline.localeCompare(b.deadline));
    }
    if (sortBy === 'popular') {
      return [...list].sort((a, b) => b.spotsFilled - a.spotsFilled);
    }
    return [...list].sort((a, b) => a.title.localeCompare(b.title));
  }, [query, category, mode, sortBy]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8">
        <p className="text-sm font-semibold text-blue-700">Directory</p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Explore Opportunities
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Vetted hackathons, paid internships, national competitions, live workshops, and scholarships curated
          for students. Every InteractUp track is free to enter.
        </p>
      </div>

      {/* Interactive Filters */}
      <div className="mt-8 space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, skill, organizer, or topic..."
              aria-label="Search opportunities"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Filter options</span>
            </div>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as (typeof MODES)[number])}
              aria-label="Filter by format"
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 focus:border-blue-600"
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'deadline' | 'popular' | 'title')}
              aria-label="Sort opportunities"
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 focus:border-blue-600"
            >
              <option value="deadline">Closing Soon</option>
              <option value="popular">Most Popular</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>
        </div>

        {/* Category Segmented Control */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            role="tablist"
            aria-label="Filter by opportunity category"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const count =
                cat === 'All'
                  ? OPPORTUNITIES.length
                  : OPPORTUNITIES.filter((o) => o.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat)}
                  className={`whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'bg-white text-[#0a1628] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat === 'All' ? 'All' : `${cat}s`}
                  <span className="ml-1.5 font-mono text-xs font-normal text-slate-400 tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-slate-500 tabular-nums">
            Showing {filtered.length} of {OPPORTUNITIES.length} opportunities
          </p>
        </div>
      </div>

      {/* Results Area */}
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-[360px] animate-pulse rounded-xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-slate-900">No matching opportunities found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Try widening your search terms or switching back to all categories to see open programs.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex min-h-[42px] items-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((opp) => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                isSaved={savedIds.includes(opp.id)}
                isRegistered={registeredIds.includes(opp.id)}
                showMedia={Boolean(opp.image)}
                onToggleSave={onToggleSave}
                onOpen={onOpenEvent}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
