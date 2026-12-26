import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Share2,
  Users,
} from 'lucide-react';
import { Opportunity, Registration, StudentProfile } from '../types';
import { formatDeadline, getDeadlineInfo, getLiveSpotsFilled } from '../lib/store';
import { MediaFrame } from '../components/MediaFrame';

interface EventDetailsPageProps {
  opportunity: Opportunity;
  spotsDelta?: number;
  currentUser: StudentProfile | null;
  isSaved: boolean;
  existingRegistration?: Registration;
  onBack: () => void;
  onToggleSave: (id: string) => void;
  onRegister: (payload: {
    opportunityId: string;
    fullName: string;
    email: string;
    institution: string;
    teamName?: string;
    roleTrack: string;
    motivation: string;
  }) => void;
  onWithdraw: (registrationId: string) => void;
  onNavigate: (hash: string) => void;
  onNotify?: (text: string, tone?: 'success' | 'info') => void;
}

export function EventDetailsPage({
  opportunity,
  spotsDelta = 0,
  currentUser,
  isSaved,
  existingRegistration,
  onBack,
  onToggleSave,
  onRegister,
  onWithdraw,
  onNavigate,
  onNotify,
}: EventDetailsPageProps) {
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [institution, setInstitution] = useState(currentUser?.college || '');
  const [teamName, setTeamName] = useState('');
  const [roleTrack, setRoleTrack] = useState(
    opportunity.category === 'Internship' ? 'Software / Product Applicant' : 'Builder / Participant'
  );
  const [motivation, setMotivation] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const deadlineInfo = getDeadlineInfo(opportunity.deadline);
  const urgencyClass =
    deadlineInfo.tone === 'closed'
      ? 'text-slate-400'
      : deadlineInfo.tone === 'critical'
        ? 'text-amber-700 font-semibold'
        : deadlineInfo.tone === 'soon'
          ? 'text-blue-700 font-medium'
          : 'text-slate-500';
  const liveSpotsFilled = getLiveSpotsFilled(opportunity, spotsDelta);
  const capacityPct = Math.min(100, Math.round((liveSpotsFilled / opportunity.spotsTotal) * 100));

  const handleShareLink = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        setCopiedLink(true);
        onNotify?.('Event link copied to clipboard.', 'success');
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedLink(false);
          copyTimerRef.current = null;
        }, 2000);
        return;
      }
    } catch {
      // Fallback below
    }
    onNotify?.('Copy the URL from your browser address bar to share this opportunity.', 'info');
  };

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateAndSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!institution.trim()) {
      nextErrors.institution = 'Please enter your college or university.';
    }
    if (!motivation.trim() || motivation.trim().length < 15) {
      nextErrors.motivation = 'Share a short note (at least 15 characters) about your goal.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onRegister({
      opportunityId: opportunity.id,
      fullName: fullName.trim(),
      email: email.trim(),
      institution: institution.trim(),
      teamName: teamName.trim() || undefined,
      roleTrack,
      motivation: motivation.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Opportunities
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            {copiedLink ? (
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4" aria-hidden="true" />
            )}
            {copiedLink ? 'Link Copied' : 'Share'}
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(opportunity.id)}
            aria-pressed={isSaved}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
              isSaved
                ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
            {isSaved ? 'Saved' : 'Save Opportunity'}
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="mt-6 border-b border-slate-200 pb-8">
        <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-slate-600">
          <span className="text-blue-700">{opportunity.category}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{opportunity.mode}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{opportunity.cost}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>Organized by {opportunity.organizer}</span>
        </p>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {opportunity.title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">{opportunity.summary}</p>

        {/* Key Specs Row */}
        <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Deadline
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {formatDeadline(opportunity.deadline)}
            </dd>
            <p className={`text-xs tabular-nums ${urgencyClass}`}>{deadlineInfo.label}</p>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Schedule
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">{opportunity.eventDate}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Location
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">{opportunity.location}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Format & Reward
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">{opportunity.reward}</dd>
            <p className="text-xs text-slate-500">{opportunity.teamSize}</p>
          </div>
        </dl>

        <div className="mt-6 lg:hidden">
          <button
            type="button"
            onClick={() => {
              document.getElementById('registration-panel')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            {existingRegistration
              ? 'View Registration Status'
              : opportunity.category === 'Internship'
                ? 'Jump to Application Form'
                : 'Jump to Free Registration'}
          </button>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-7">
          {opportunity.image && (
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <MediaFrame
                src={opportunity.image}
                alt={opportunity.imageAlt || opportunity.title}
                category={opportunity.category}
                className="aspect-[16/9] w-full"
                loading="eager"
              />
            </div>
          )}

          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">About this Opportunity</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">{opportunity.description}</p>
            <p className="mt-4 text-sm text-slate-500">
              Recommended focus: {opportunity.skills.join(' · ')}
            </p>
          </section>

          <section className="border-t border-slate-200 pt-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Eligibility</h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
              {opportunity.eligibility.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-slate-200 pt-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Prizes, Stipends & Grants</h2>
            <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
              {opportunity.prizes.map((p) => (
                <div
                  key={p.place}
                  className="flex flex-col justify-between gap-1 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{p.place}</p>
                    <p className="text-xs text-slate-500">{p.perk}</p>
                  </div>
                  <p className="font-mono text-base font-bold text-blue-700 tabular-nums">{p.value}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-slate-200 pt-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Timeline</h2>
            <ol className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
              {opportunity.timeline.map((step, i) => (
                <li key={step.label} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                  <span className="font-medium text-slate-800">
                    {String(i + 1).padStart(2, '0')}. {step.label}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                    {step.date}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-t border-slate-200 pt-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Rules & Guidelines</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
              {opportunity.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sticky Registration Form */}
        <aside id="registration-panel" className="scroll-mt-24 lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Seat capacity</span>
                <span className="font-mono tabular-nums">
                  {liveSpotsFilled.toLocaleString('en-IN')} /{' '}
                  {opportunity.spotsTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${capacityPct}%` }}
                />
              </div>
            </div>

            {existingRegistration ? (
              <div className="space-y-4">
                <div className="rounded-lg bg-blue-50 p-4 text-sm text-slate-800">
                  <p className="font-semibold text-blue-800">Application Status: {existingRegistration.status}</p>
                  <p className="mt-1 text-xs text-slate-600">
                    Submitted on {existingRegistration.submittedAt} · {existingRegistration.institution}
                  </p>
                  {existingRegistration.teamName && (
                    <p className="mt-1 text-xs text-slate-600">Team: {existingRegistration.teamName}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('#/dashboard')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0a1628] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Open Student Dashboard
                </button>
                {confirmWithdraw ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-center">
                    <p className="text-xs font-medium text-red-800">
                      Remove your registration for this opportunity?
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmWithdraw(false);
                          onWithdraw(existingRegistration.id);
                        }}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        Confirm Withdraw
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmWithdraw(false)}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Keep Spot
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmWithdraw(true)}
                    className="inline-flex min-h-[40px] w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    Withdraw Registration
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={validateAndSubmit} noValidate className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {opportunity.category === 'Internship' ? 'Submit Application' : 'Register for Free'}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Confirmation and timeline updates appear in your Student Dashboard.
                  </p>
                </div>

                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError('fullName');
                    }}
                    placeholder="e.g. Aarav Patel"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-blue-600"
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700">
                    Student Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    placeholder="you@college.edu"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-blue-600"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="reg-inst" className="block text-xs font-semibold text-slate-700">
                    College / University
                  </label>
                  <input
                    id="reg-inst"
                    type="text"
                    value={institution}
                    onChange={(e) => {
                      setInstitution(e.target.value);
                      clearFieldError('institution');
                    }}
                    placeholder="e.g. COEP Technological University"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-blue-600"
                  />
                  {errors.institution && <p className="mt-1 text-xs text-red-600">{errors.institution}</p>}
                </div>

                {opportunity.teamSize !== 'Individual' && opportunity.teamSize !== 'Individual Role' && (
                  <div>
                    <label htmlFor="reg-team" className="block text-xs font-semibold text-slate-700">
                      Team Name <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="reg-team"
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="Leave blank if joining a team later"
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-blue-600"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="reg-role" className="block text-xs font-semibold text-slate-700">
                    Role / Track
                  </label>
                  <select
                    id="reg-role"
                    value={roleTrack}
                    onChange={(e) => setRoleTrack(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600"
                  >
                    <option>Builder / Participant</option>
                    <option>Frontend & UX Lead</option>
                    <option>Backend & Systems</option>
                    <option>Product & Pitch Lead</option>
                    <option>Software / Product Applicant</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-note" className="block text-xs font-semibold text-slate-700">
                    What do you hope to build or learn?
                  </label>
                  <textarea
                    id="reg-note"
                    rows={3}
                    value={motivation}
                    onChange={(e) => {
                      setMotivation(e.target.value);
                      clearFieldError('motivation');
                    }}
                    placeholder="Share a quick summary of your interest, relevant link, or team goal."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600"
                  />
                  {errors.motivation && <p className="mt-1 text-xs text-red-600">{errors.motivation}</p>}
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Confirm Registration
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
