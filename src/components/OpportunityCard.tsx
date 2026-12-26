import { ArrowUpRight, Bookmark } from 'lucide-react';
import { Opportunity } from '../types';
import { formatDeadline, getDeadlineInfo } from '../lib/store';
import { MediaFrame } from './MediaFrame';

interface OpportunityCardProps {
  opportunity: Opportunity;
  isSaved: boolean;
  isRegistered?: boolean;
  showMedia?: boolean;
  onToggleSave: (id: string) => void;
  onOpen: (slug: string) => void;
}

export function OpportunityCard({
  opportunity,
  isSaved,
  isRegistered = false,
  showMedia = true,
  onToggleSave,
  onOpen,
}: OpportunityCardProps) {
  const deadlineInfo = getDeadlineInfo(opportunity.deadline);
  const urgencyClass =
    deadlineInfo.tone === 'closed'
      ? 'text-slate-400'
      : deadlineInfo.tone === 'critical'
        ? 'text-amber-700 font-semibold'
        : deadlineInfo.tone === 'soon'
          ? 'text-blue-700 font-medium'
          : 'text-slate-500';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      {showMedia && (
        <button
          type="button"
          onClick={() => onOpen(opportunity.slug)}
          className="block w-full text-left focus-visible:outline-offset-[-2px]"
          aria-label={`View details for ${opportunity.title}`}
        >
          <MediaFrame
            src={opportunity.image}
            alt={opportunity.imageAlt || opportunity.title}
            category={opportunity.category}
            title={opportunity.title}
            className="aspect-[16/10] w-full"
            imgClassName="group-hover:scale-[1.03]"
          />
        </button>
      )}

      <div className="flex flex-1 flex-col p-6">
        {/* Clean unboxed metadata row — zero pills */}
        <div className="flex items-center justify-between gap-3">
          <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-600">
            <span className="font-semibold text-blue-700">{opportunity.category}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>{opportunity.mode}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="text-slate-500">{opportunity.cost}</span>
          </p>
          <button
            type="button"
            onClick={() => onToggleSave(opportunity.id)}
            aria-label={isSaved ? `Remove ${opportunity.title} from saved` : `Save ${opportunity.title}`}
            aria-pressed={isSaved}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
              isSaved
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-900">
          <button
            type="button"
            onClick={() => onOpen(opportunity.slug)}
            className="text-left transition-colors group-hover:text-blue-700"
          >
            {opportunity.title}
          </button>
        </h3>

        <p className="mt-1 text-xs font-medium text-slate-500">{opportunity.organizer}</p>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{opportunity.summary}</p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 tabular-nums">{opportunity.reward}</p>
              <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                Due {formatDeadline(opportunity.deadline)}
                <span aria-hidden="true"> · </span>
                <span className={urgencyClass}>{deadlineInfo.label}</span>
                {isRegistered ? ' · Registered' : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpen(opportunity.slug)}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
            >
              {isRegistered ? 'View Status' : 'Details'}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
