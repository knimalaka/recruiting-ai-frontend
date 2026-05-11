import { NavLink } from 'react-router-dom';
import { Briefcase, FileText, Calendar, BarChart2 } from 'lucide-react';

const LINKS = [
  { to: '/post-job',    icon: Briefcase, label: 'Post Job',   step: '01' },
  { to: '/shortlist',   icon: FileText,  label: 'Shortlist',  step: '02' },
  { to: '/interviews',  icon: Calendar,  label: 'Interviews', step: '03' },
  { to: '/tracker',     icon: BarChart2, label: 'Tracker',    step: '04' },
];d

export function NavBar() {
  return (
    <aside className="w-56 min-h-screen bg-white border-r border-rm-border flex flex-col flex-shrink-0">
      {/* Logo strip — black background, white wordmark per brand guide */}
      <div className="bg-rm-black px-5 py-5">
        <div className="text-white font-heading font-bold text-lg tracking-tight leading-none">
          Raketman<sup className="text-[9px] align-super ml-0.5">™</sup>
        </div>
        <div className="text-rm-teal text-[10px] font-sans uppercase tracking-widest mt-1.5 opacity-80">
          AI Recruiter
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5">
        {LINKS.map(({ to, icon: Icon, label, step }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-rm text-sm font-sans transition-all ${
                isActive
                  ? 'bg-rm-teal text-black font-medium'
                  : 'text-rm-muted hover:text-rm-text hover:bg-rm-surface'
              }`
            }>
            <Icon size={16} />
            <span>{label}</span>
            <span className="ml-auto font-mono text-[9px] opacity-40 tracking-widest">{step}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-rm-border">
        <div className="text-[9px] font-sans text-rm-hint uppercase tracking-widest">Consider IT Done.</div>
      </div>
    </aside>
  );
}
