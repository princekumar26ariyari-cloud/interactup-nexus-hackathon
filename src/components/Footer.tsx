interface FooterProps {
  onNavigate: (hash: string) => void;
  onFilterCategory: (category: string) => void;
}

export function Footer({ onNavigate, onFilterCategory }: FooterProps) {
  return (
    <footer className="border-t border-slate-800 bg-[#060f1e] text-slate-300">
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/');
              }}
              className="text-xl font-extrabold tracking-tight text-white"
            >
              InteractUp
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              A national student-led community bridging academic theory and real-world execution through free
              hackathons, public speaking rooms, internships, and mentorship.
            </p>
            <p className="mt-5 text-xs text-slate-400">
              New Delhi · Pune · Bengaluru · Mumbai · Remote Worldwide
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#/');
                  }}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#/opportunities"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#/opportunities');
                  }}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Opportunities
                </a>
              </li>
              <li>
                <a
                  href="#/community"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#/community');
                  }}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Community
                </a>
              </li>
              <li>
                <a
                  href="#/dashboard"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#/dashboard');
                  }}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Dashboard
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-white">Opportunities</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {['Hackathon', 'Internship', 'Competition', 'Workshop', 'Scholarship'].map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onFilterCategory(cat)}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {cat}s
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white">Get Involved</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('#/auth')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Create Student Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('#/community?tab=teams')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Find a Hackathon Team
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('#/community?tab=projects')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Student Project Showcase
                </button>
              </li>
              <li>
                <a
                  href="mailto:hello@interactup.in"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  hello@interactup.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} InteractUp Foundation. Free and open to students everywhere.</p>
          <p>Built for student builders, speakers, and campus chapters.</p>
        </div>
      </div>
    </footer>
  );
}
