import { useEffect, useRef } from 'react';
import { ArrowBigUp, ArrowUpRight, Code2, Globe, Users, X } from 'lucide-react';
import { ProjectShowcase } from '../types';
import { isPlaceholderRootUrl } from '../lib/store';
import { MediaFrame } from './MediaFrame';

interface ProjectPreviewModalProps {
  project: ProjectShowcase | null;
  onClose: () => void;
  onUpvote: (projectId: string) => void;
}

export function ProjectPreviewModal({ project, onClose, onUpvote }: ProjectPreviewModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocused?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  const hasSampleLinks =
    (Boolean(project.demoUrl) && isPlaceholderRootUrl(project.demoUrl)) ||
    (Boolean(project.repoUrl) && isPlaceholderRootUrl(project.repoUrl));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060f1e]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-preview-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <MediaFrame
            src={project.image}
            alt={project.imageAlt || project.title}
            category={project.category}
            title={project.title}
            className="aspect-[16/9] w-full"
            loading="eager"
          />
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0a1628]/80 text-white backdrop-blur transition-colors hover:bg-[#0a1628]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <p className="text-xs font-medium text-slate-500">
            <span className="font-semibold text-blue-700">{project.category}</span>
            <span aria-hidden="true"> · </span>
            <span>{project.eventOrigin}</span>
          </p>

          <h2
            id="project-preview-title"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900"
          >
            {project.title}
          </h2>
          <p className="mt-2 text-sm font-medium text-slate-700">{project.tagline}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-slate-100 py-3.5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
              <Users className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {project.teamName}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>Builders: {project.builders.join(', ')}</span>
          </div>

          <div className="mt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Overview</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{project.summary}</p>
          </div>

          <div className="mt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Tech Stack</h3>
            <p className="mt-2 font-mono text-xs font-medium text-slate-800">
              {project.stack.join(' · ')}
            </p>
          </div>

          {hasSampleLinks && (
            <p className="mt-5 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
              Sample showcase entry: external links point to demo root domains until the team publishes a
              dedicated project deployment URL.
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => onUpvote(project.id)}
              aria-pressed={Boolean(project.upvotedByMe)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold tabular-nums transition-colors ${
                project.upvotedByMe
                  ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              <ArrowBigUp
                className="h-4 w-4"
                fill={project.upvotedByMe ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              {project.upvotedByMe ? 'Upvoted' : 'Upvote'} · {project.upvotes}
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  Source Code
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0a1628] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  Open Demo
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
