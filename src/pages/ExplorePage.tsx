import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { OpportunityCategory } from '../types';
import { OPPORTUNITIES } from '../data/seed';
import { OpportunityCard } from '../components/OpportunityCard';

interface ExplorePageProps {
  initialCategory?: string;
  initialQuery?: string;
  initialMode?: string;
  initialSort?: string;
  savedIds: string[];
  registeredIds: string[];
  onToggleSave: (id: string) => void;
  onOpenEvent: (slug: string) => void;
  onSyncQuery?: (params: Record<string, string>) => void;
}

const CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'Hackathon',
  'Internship',
  'Competition',
  'Workshop',
  'Scholarship',
];

const MODES = ['All Modes', 'Online', 'Hybrid', 'In-Person'] as const;
const SORTS = ['deadline', 'popular', 'title'] as const;

type ModeFilter = (typeof MODES)[number];
type SortFilter = (typeof SORTS)[number];

export function ExplorePage({
  initialCategory = 'All',
  initialQuery = '',
  initialMode = 'All Modes',
  initialSort = 'deadline',
  savedIds,
  registeredIds,
  onToggleSave,
  onOpenEvent,
  onSyncQuery,
}: ExplorePageProps) {
  const normalizedCategory = CATEGORIES.includes(initialCategory as 'All' | OpportunityCategory)
    ? (initialCategory as 'All' | OpportunityCategory)
    : 'All';
  const normalizedMode = MODES.includes(initialMode as ModeFilter)
    ? (initialMode as ModeFilter)
    : 'All Modes';
  const normalizedSort = SORTS.includes(initialSort as SortFilter)
    ? (initialSort as SortFilter)
    : 'deadline';

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'All' | OpportunityCategory>(normalizedCategory);
  const [mode, setMode] = useState<ModeFilter>(normalizedMode);
  const [sortBy, setSortBy] = useState<SortFilter>(normalizedSort);

  useEffect(() => {
    setCategory(normalizedCategory);
  }, [normalizedCategory]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setMode(normalizedMode);
  }, [normalizedMode]);

  useEffect(() => {
    setSortBy(normalizedSort);
  }, [normalizedSort]);

  const sync = (next: {
    category: 'All' | OpportunityCategory;
    query: string;
    mode: ModeFilter;
    sortBy: SortFilter;
  }) => {
    onSyncQuery?.({
      category: next.category === 'All' ? '' : next.category,
      q: next.query.trim(),
      mode: next.mode === 'All Modes' ? '' : next.mode,
      sort: next.sortBy === 'deadline' ? '' : next.sortBy,
    });
  };

  const handleCategoryChange = (next: 'All' | OpportunityCategory) => {
    setCategory(next);
    sync({ category: next, query, mode, sortBy });
  };

  const handleQueryChange = (next: string) => {
    setQuery(next);
    sync({ category, query: next, mode, sortBy });
  };

  const handleModeChange = (next: ModeFilter) => {
    setMode(next);
    sync({ category, query, mode: next, sortBy });
  };

  const handleSortChange = (next: SortFilter) => {
    setSortBy(next);
    sync({ category, query, mode, sortBy: next });
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setMode('All Modes');
    setSortBy('deadline');
    sync({ category: 'All', query: '', mode: 'All Modes', sortBy: 'deadline' });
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
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search by title, skill, organizer, or topic..."
              aria-label="Search opportunities"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={mode}
              onChange={(e) => handleModeChange(e.target.value as ModeFilter)}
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
              onChange={(e) => handleSortChange(e.target.value as SortFilter)}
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
        <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <div
            className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 sm:flex-wrap sm:overflow-visible"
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
                    active ? 'bg-white text-[#0a1628] shadow-sm' : 'text-slate-600 hover:text-slate-900'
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

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {(query.trim() !== '' || category !== 'All' || mode !== 'All Modes' || sortBy !== 'deadline') && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Clear filters
              </button>
            )}
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              Showing {filtered.length} of {OPPORTUNITIES.length} opportunities
            </p>
          </div>
        </div>
      </div>

      {/* Results Area */}
      <div className="mt-8">
        {filtered.length === 0 ? (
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
