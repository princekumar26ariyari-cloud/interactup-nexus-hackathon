import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { MEDIA } from '../data/seed';
import { MediaFrame } from '../components/MediaFrame';

interface AuthPageProps {
  onLogin: (email: string, password: string) => string | null;
  onSignup: (payload: {
    name: string;
    email: string;
    password: string;
    college: string;
    degree: string;
  }) => string | null;
  onDemoLogin: () => void;
}

export function AuthPage({ onLogin, onSignup, onDemoLogin }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('B.Tech Computer Science');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!college.trim()) {
        setError('Please enter your college or university.');
        return;
      }
      const res = onSignup({
        name: name.trim(),
        email: cleanEmail,
        password,
        college: college.trim(),
        degree: degree.trim() || 'Undergraduate Student',
      });
      if (res) {
        setError(res);
        return;
      }
    } else {
      const res = onLogin(cleanEmail, password);
      if (res) {
        setError(res);
        return;
      }
    }
    setError('');
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-12">
        {/* Brand visual panel */}
        <div className="relative hidden flex-col justify-between bg-[#0a1628] p-10 text-white lg:col-span-5 lg:flex">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(109,40,217,0.3),transparent_60%)]"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="text-sm font-semibold text-blue-300">InteractUp Nexus</p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-white">
              One free account for every challenge, team, and internship.
            </h1>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                <span>Register for hackathons & workshops without retyping your details.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                <span>Form cross-college squads and publish builds to the showcase.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                <span>Track application statuses and deadlines from one dashboard.</span>
              </li>
            </ul>
          </div>

          <div className="relative mt-8 overflow-hidden rounded-xl border border-white/10">
            <MediaFrame
              src={MEDIA.networkingMixer}
              alt="Students networking inside an innovation hub"
              category="Community"
              className="aspect-[16/10] w-full"
            />
          </div>
        </div>

        {/* Form panel */}
        <div className="p-8 sm:p-12 lg:col-span-7">
          <div className="mx-auto max-w-md">
            <div className="inline-flex rounded-lg bg-slate-100 p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                  mode === 'signup' ? 'bg-white text-[#0a1628] shadow-sm' : 'text-slate-600'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                  mode === 'login' ? 'bg-white text-[#0a1628] shadow-sm' : 'text-slate-600'
                }`}
              >
                Log In
              </button>
            </div>

            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
              {mode === 'signup' ? 'Join InteractUp for free' : 'Welcome back'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {mode === 'signup'
                ? 'Set up your student builder profile in under a minute.'
                : 'Sign in with your student email to access your dashboard.'}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {mode === 'signup' && (
                <>
                  <div>
                    <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rohan Sharma"
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="auth-college" className="block text-xs font-semibold text-slate-700">
                        College / University
                      </label>
                      <input
                        id="auth-college"
                        type="text"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="e.g. IIIT Delhi"
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-degree" className="block text-xs font-semibold text-slate-700">
                        Degree / Stream
                      </label>
                      <input
                        id="auth-degree"
                        type="text"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700">
                  Student Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-blue-600"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                {mode === 'signup' ? 'Create Free Account' : 'Sign In'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={onDemoLogin}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                Continue with Demo Student Account
              </button>
              <p className="mt-3 text-center text-xs text-slate-500">
                Demo credentials: <span className="font-mono">priya.sharma@interactup.in</span> /{' '}
                <span className="font-mono">password123</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
