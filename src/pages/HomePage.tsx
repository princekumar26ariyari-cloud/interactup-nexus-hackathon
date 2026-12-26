import { ArrowRight, ArrowUpRight, Bookmark, Calendar, MapPin } from 'lucide-react';
import { MEDIA, OPPORTUNITIES, PLATFORM_STATS, TESTIMONIALS } from '../data/seed';
import { formatDeadline, getDeadlineInfo, getLiveSpotsFilled } from '../lib/store';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { MediaFrame } from '../components/MediaFrame';
import { OpportunityCard } from '../components/OpportunityCard';

interface HomePageProps {
  savedIds: string[];
  registeredIds: string[];
  spotsDeltaByOpp?: Record<string, number>;
  onToggleSave: (id: string) => void;
  onOpenEvent: (slug: string) => void;
  onNavigate: (hash: string) => void;
  onFilterCategory: (category: string) => void;
}

export function HomePage({
  savedIds,
  registeredIds,
  spotsDeltaByOpp = {},
  onToggleSave,
  onOpenEvent,
  onNavigate,
  onFilterCategory,
}: HomePageProps) {
  const featuredFlagships = OPPORTUNITIES.filter(
    (o) => o.category === 'Hackathon' || o.category === 'Competition'
  ).slice(0, 3);

  const internships = OPPORTUNITIES.filter((o) => o.category === 'Internship').slice(0, 3);

  const upcomingEvents = [...OPPORTUNITIES]
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4);

  const leadHackathon = featuredFlagships[0] ?? OPPORTUNITIES[0];
  const secondaryComp = featuredFlagships.slice(1, 3);
  const leadSpotsFilled = getLiveSpotsFilled(leadHackathon, spotsDeltaByOpp[leadHackathon.id] ?? 0);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0a1628] text-white">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(109,40,217,0.28),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(37,99,235,0.24),transparent_52%)]"
          aria-hidden="true"
        />
        <div className="hero-grid-pattern pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />

        <div className="relative mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="animate-enter text-sm font-medium tracking-wide text-blue-300">
                InteractUp · National Student Opportunity Platform
              </p>

              <h1 className="animate-enter-delay-1 mt-5 text-[clamp(2.35rem,4.4vw,3.75rem)] font-extrabold leading-[1.07] tracking-tight text-white">
                Connect. Collaborate. Create Your Future.
              </h1>

              <p className="animate-enter-delay-2 mt-6 max-w-[52ch] text-base leading-relaxed text-slate-300 sm:text-lg">
                Move beyond classroom theory into real execution. Discover free national hackathons, vetted
                internships, debate circles, scholarships, and peer teams across 240+ colleges.
              </p>

              <div className="animate-enter-delay-2 mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('#/opportunities')}
                  className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Explore Opportunities
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('#/community')}
                  className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-600 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-slate-400 hover:bg-white/10"
                >
                  Join Community
                </button>
              </div>
            </div>

            <div className="flex items-stretch lg:col-span-6">
              <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                <MediaFrame
                  src={MEDIA.heroSummit}
                  alt="Diverse university students collaborating on laptops inside a modern glass innovation hall during InteractUp Nexus"
                  category="Hackathon"
                  title="InteractUp Nexus National Hackathon 2026"
                  className="aspect-[16/10] w-full lg:h-full lg:aspect-auto"
                  loading="eager"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060f1e]/85 via-[#060f1e]/20 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-6">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-blue-200">Flagship Cohort Open</p>
                    <p className="mt-1 truncate text-sm font-bold text-white sm:text-base xl:text-lg">
                      InteractUp Nexus National Hackathon 2026
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenEvent(leadHackathon.slug)}
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#0a1628] transition-colors hover:bg-blue-50"
                  >
                    View Brief
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Statistics Strip */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
            {PLATFORM_STATS.map((stat) => (
              <div key={stat.label} className="border-slate-200 lg:border-r lg:pr-6 lg:last:border-r-0 lg:last:pr-0">
                <p className="text-3xl font-extrabold tracking-tight text-[#0a1628] sm:text-4xl">
                  <AnimatedCounter
                    target={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                  />
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-800">{stat.label}</p>
                <p className="mt-0.5 text-xs text-slate-500">{stat.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hackathons & Competitions */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-blue-700">Featured Challenges</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Hackathons & National Competitions
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onFilterCategory('Hackathon')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800"
          >
            View all challenges
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Primary asymmetric spotlight */}
          <div className="lg:col-span-7">
            <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-[border-color,box-shadow] duration-200 hover:border-slate-300 hover:shadow-md">
              <button
                type="button"
                onClick={() => onOpenEvent(leadHackathon.slug)}
                className="block w-full text-left"
              >
                <MediaFrame
                  src={leadHackathon.image}
                  alt={leadHackathon.imageAlt || leadHackathon.title}
                  category={leadHackathon.category}
                  className="aspect-[16/9] w-full"
                  imgClassName="group-hover:scale-[1.03]"
                />
              </button>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-600">
                    <span className="font-semibold text-violet-700">Flagship {leadHackathon.category}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>{leadHackathon.mode}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>{leadHackathon.teamSize}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleSave(leadHackathon.id)}
                    aria-label={
                      savedIds.includes(leadHackathon.id)
                        ? `Remove ${leadHackathon.title} from saved`
                        : `Save ${leadHackathon.title}`
                    }
                    aria-pressed={savedIds.includes(leadHackathon.id)}
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      savedIds.includes(leadHackathon.id)
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={savedIds.includes(leadHackathon.id) ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <h3 className="mt-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  <button
                    type="button"
                    onClick={() => onOpenEvent(leadHackathon.slug)}
                    className="text-left transition-colors group-hover:text-blue-700"
                  >
                    {leadHackathon.title}
                  </button>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {leadHackathon.summary}
                </p>

                <div className="mt-auto pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                    <div>
                      <p className="text-base font-bold text-slate-900 tabular-nums">{leadHackathon.reward}</p>
                      <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                        {leadSpotsFilled.toLocaleString('en-IN')} /{' '}
                        {leadHackathon.spotsTotal.toLocaleString('en-IN')} seats · Closes{' '}
                        {formatDeadline(leadHackathon.deadline)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenEvent(leadHackathon.slug)}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0a1628] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                      {registeredIds.includes(leadHackathon.id) ? 'View Registration' : 'Register Team'}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            {secondaryComp.map((opp) => (
              <div key={opp.id} className="flex-1">
                <OpportunityCard
                  opportunity={opp}
                  isSaved={savedIds.includes(opp.id)}
                  isRegistered={registeredIds.includes(opp.id)}
                  showMedia={Boolean(opp.image)}
                  onToggleSave={onToggleSave}
                  onOpen={onOpenEvent}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events Schedule */}
      <section className="border-y border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-blue-700">Closing Soon</p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Upcoming Events & Deadlines
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('#/opportunities')}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800"
            >
              Browse full calendar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {upcomingEvents.map((event) => {
              const saved = savedIds.includes(event.id);
              const registered = registeredIds.includes(event.id);
              const urgency = getDeadlineInfo(event.deadline);
              const urgencyClass =
                urgency.tone === 'closed'
                  ? 'text-slate-400'
                  : urgency.tone === 'critical'
                    ? 'text-amber-700 font-semibold'
                    : urgency.tone === 'soon'
                      ? 'text-blue-700 font-semibold'
                      : 'text-slate-500';
              return (
                <div
                  key={event.id}
                  className="flex flex-col gap-4 p-5 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between sm:p-6"
                >
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500">
                      <span className="font-semibold text-blue-700">{event.category}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="font-mono tabular-nums">{formatDeadline(event.deadline)}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className={`font-mono tabular-nums ${urgencyClass}`}>{urgency.label}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {event.location}
                      </span>
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-slate-900 sm:text-lg">
                      <button
                        type="button"
                        onClick={() => onOpenEvent(event.slug)}
                        className="text-left transition-colors hover:text-blue-700"
                      >
                        {event.title}
                      </button>
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{event.organizer}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden text-sm font-semibold text-slate-900 tabular-nums lg:inline">
                      {event.reward}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSave(event.id)}
                      aria-label={saved ? `Unsave ${event.title}` : `Save ${event.title}`}
                      aria-pressed={saved}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                        saved
                          ? 'border-blue-200 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEvent(event.slug)}
                      className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                      {registered ? 'Registered' : 'Open Brief'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Internship Opportunities */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-violet-700">Paid Student Roles</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Internship Opportunities
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onFilterCategory('Internship')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800"
          >
            View all internships
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {internships.map((opp) => (
            <OpportunityCard
              key={opp.id}
              opportunity={opp}
              isSaved={savedIds.includes(opp.id)}
              isRegistered={registeredIds.includes(opp.id)}
              showMedia={false}
              onToggleSave={onToggleSave}
              onOpen={onOpenEvent}
            />
          ))}
        </div>
      </section>

      {/* Community Highlights Split */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <MediaFrame
                  src={MEDIA.communityImmersion}
                  alt="InteractUp student chapter leaders conversing outdoors on university stone steps during golden hour"
                  category="Community"
                  className="aspect-[4/3] w-full lg:h-full lg:aspect-auto"
                />
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-semibold text-blue-700">Student Community</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Built by students who learn out loud and ship together.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                InteractUp started to give students a judgment-free space to speak, debate, and build beyond
                textbooks. Find teammates across campuses, share your work, and trade candid feedback before
                every major deadline.
              </p>

              <div className="mt-8 space-y-5 border-t border-slate-200 pt-6">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">01. Cross-College Team Creation</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Post open roles for upcoming hackathons or join existing squads looking for developers,
                    designers, or policy researchers.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">02. Live Project Showcase</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Publish hackathon builds and campus tools with live links so peers and partner hiring leads
                    can evaluate real shipped work.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">03. Public Speaking & Discussions</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Practice pitching in small breakout circles and discuss internships, scholarships, and system
                    design with alumni mentors.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('#/community')}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#0a1628] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Open Community Hub
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('#/community?tab=teams')}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
                >
                  Browse Open Teams
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700">Student Outcomes</p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            From first campus pitch to shipped products and offers.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.id}
              className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
            >
              <div>
                <p className="text-xs font-semibold text-violet-700">{t.outcome}</p>
                <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">“{t.quote}”</blockquote>
              </div>
              <figcaption className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{t.role}</p>
                <p className="text-xs text-slate-500">{t.institution}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Closing CTA Band */}
      <section className="bg-[#0a1628] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Ready to turn your next campus semester into real momentum?
              </h2>
              <p className="mt-3 text-base text-slate-300">
                Create your free InteractUp profile to bookmark deadlines, register with one form, and join
                builders across the country.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('#/auth')}
                className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Join Community
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#/opportunities')}
                className="inline-flex min-h-[46px] items-center whitespace-nowrap rounded-lg border border-slate-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-slate-400 hover:bg-white/5"
              >
                Explore Opportunities
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
