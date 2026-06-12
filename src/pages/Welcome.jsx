import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useUser } from '../context/UserContext';

function ModuleTile({ title, description, stat, statLabel, onClick, disabled }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={`group relative flex flex-col items-start gap-3 p-6 rounded-rm-lg border text-left transition-all
        ${disabled
          ? 'border-rm-border bg-rm-surface opacity-50 cursor-not-allowed'
          : 'border-rm-border bg-white hover:border-rm-purple hover:shadow-purple cursor-pointer'
        }`}
    >
      {disabled && (
        <span className="absolute top-3 right-3 text-[10px] font-mono text-rm-muted uppercase tracking-widest border border-rm-border rounded px-1.5 py-0.5">
          Coming soon
        </span>
      )}
      <div className="text-2xl">{title === 'Recruitment' ? '🎯' : title === 'Onboarding' ? '🚀' : title === 'Offboarding' ? '📦' : '⚙️'}</div>
      <div>
        <div className="font-bold text-rm-text text-lg">{title}</div>
        <div className="text-rm-muted text-sm mt-0.5">{description}</div>
      </div>
      {stat !== undefined && (
        <div className="mt-auto pt-3 border-t border-rm-border w-full">
          <span className="text-2xl font-bold text-rm-purple">{stat}</span>
          <span className="text-rm-muted text-xs font-mono ml-2">{statLabel}</span>
        </div>
      )}
    </button>
  );
}

export function Welcome() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [jobStats, setJobStats] = useState(null);
  const [onbStats, setOnbStats] = useState(null);

  useEffect(() => {
    api.get('/jobs/stats').then(setJobStats).catch(() => {});
    api.get('/onboarding/stats').then(setOnbStats).catch(() => {});
  }, []);

  const firstName = user?.name?.split(' ')[0] ?? '';

  return (
    <div className="min-h-screen rm-icon-bg flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-8 py-4 border-b border-rm-border bg-rm-black">
        <div className="flex items-center gap-3">
          <img src="/vcf_logo_white.svg" alt="VCF" className="h-9 w-auto" />
          <div>
            <span className="text-white font-bold text-lg font-heading tracking-tight">HR with Annemone</span>
            <span className="text-white/40 text-[10px] font-condensed uppercase tracking-[0.25em] ml-3">Vandermarliere Cigar Family</span>
          </div>
        </div>
        {user && (
          <div className="flex items-center gap-3">
            <span className="text-white/70 font-mono text-sm">Hi {firstName}</span>
            {user.photoUrl ? (
              <img src={user.photoUrl} alt={user.name} className="w-7 h-7 rounded-full object-cover border-2 border-rm-teal" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-rm-purpleLt border-2 border-rm-purple flex items-center justify-center">
                <span className="text-rm-purple font-bold text-sm select-none">
                  {user.name ? user.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase() : '?'}
                </span>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          <div className="mb-10 text-center">
            <h1 className="text-5xl font-bold text-rm-text font-heading tracking-tight mb-2">
              Welcome back{firstName ? `, ${firstName}` : ''}
            </h1>
            <p className="text-rm-muted text-sm">Select a module to get started</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <ModuleTile
              title="Recruitment"
              description="Post jobs, shortlist candidates, schedule interviews"
              stat={jobStats?.open}
              statLabel="open jobs"
              onClick={() => navigate('/recruitment/post-job')}
            />
            <ModuleTile
              title="Onboarding"
              description="Manage new hire onboarding across departments"
              stat={onbStats?.inProgress}
              statLabel="in progress"
              onClick={() => navigate('/onboarding')}
            />
            <ModuleTile
              title="Offboarding"
              description="Handle employee offboarding processes"
              disabled
            />
            <ModuleTile
              title="More"
              description="Additional HR tools and features"
              disabled
            />
          </div>
        </div>
      </main>
    </div>
  );
}
