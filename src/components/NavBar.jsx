import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, FileText, Calendar, BarChart2, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useJobContext } from '../context/JobContext';

const LINKS = [
  { to: '/post-job',    icon: Briefcase, label: 'Post Job',   step: '01' },
  { to: '/shortlist',   icon: FileText,  label: 'Shortlist',  step: '02' },
  { to: '/interviews',  icon: Calendar,  label: 'Interviews', step: '03' },
  { to: '/tracker',     icon: BarChart2, label: 'Tracker',    step: '04' },
];

function JobItem({ job, isActive, onSelect, onDelete }) {
  return (
    <div className={`flex items-center gap-1.5 rounded-rm px-2 py-1.5 group transition-all ${
      isActive
        ? 'bg-rm-teal/15 border-l-2 border-rm-teal pl-1.5'
        : 'hover:bg-white/5'
    }`}>
      <button
        onClick={onSelect}
        className={`flex-1 text-left truncate text-xs font-sans leading-snug transition-colors ${
          isActive ? 'text-rm-teal font-medium' : 'text-white/60 hover:text-white/90'
        }`}
        title={job.title}
      >
        {job.title}
      </button>
      <button
        onClick={onDelete}
        className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-white/30 hover:text-rm-pink transition-all p-0.5 rounded"
        title="Delete job"
      >
        <Trash2 size={11} />
      </button>
    </div>
  );
}

export function NavBar() {
  const [jobsOpen, setJobsOpen] = useState(true);
  const { jobs, activeJobId, setActiveJobId, deleteJob } = useJobContext();
  const navigate = useNavigate();

  const drafts = jobs.filter(j => j.status === 'DRAFT');
  const posted = jobs.filter(j => j.status === 'POSTED');

  const handleSelect = (job) => {
    setActiveJobId(job.id);
    navigate(job.status === 'DRAFT' ? `/post-job?edit=${job.id}` : '/shortlist');
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Mark "${job.title}" as deleted?`)) return;
    await deleteJob(job.id);
  };

  return (
    <aside className="w-56 min-h-screen bg-rm-black flex flex-col flex-shrink-0 relative overflow-hidden">

      {/* RAKETMAN watermark */}
      <div className="absolute bottom-8 left-0 pointer-events-none select-none" aria-hidden="true">
        <div
          className="font-condensed font-black text-white leading-none tracking-tighter"
          style={{ fontSize: '86px', lineHeight: '0.82', opacity: 0.045, marginLeft: '-6px' }}
        >
          RAKET<br />MAN
        </div>
      </div>

      {/* Top teal accent bar */}
      <div className="h-0.5 w-full bg-rm-teal flex-shrink-0" />

      {/* Logo strip */}
      <div className="px-5 py-5 flex-shrink-0">
        <div className="text-white font-heading font-bold text-lg tracking-tight leading-none">
          Raketman<sup className="text-[9px] align-super ml-0.5 text-rm-teal">™</sup>
        </div>
        <div className="text-rm-teal text-[10px] font-sans uppercase tracking-widest mt-1.5 opacity-70">
          HirePulse AI
        </div>
      </div>

      {/* Nav links */}
      <nav className="py-2 px-3 flex flex-col gap-0.5 border-b border-white/8 flex-shrink-0">
        {LINKS.map(({ to, icon: Icon, label, step }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-rm text-sm font-sans transition-all duration-150 ${
                isActive
                  ? 'bg-rm-teal text-rm-black font-semibold shadow-teal'
                  : 'text-white/55 hover:text-white hover:bg-white/6'
              }`
            }>
            {({ isActive }) => (
              <>
                <Icon size={15} className={isActive ? 'text-rm-black' : ''} />
                <span>{label}</span>
                <span className={`ml-auto font-mono text-[9px] tracking-widest ${isActive ? 'opacity-50' : 'opacity-25'}`}>{step}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Jobs section */}
      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        <button
          onClick={() => setJobsOpen(o => !o)}
          className="flex items-center justify-between px-4 py-3 text-[10px] font-sans font-semibold uppercase tracking-widest text-white/35 hover:text-rm-teal transition-colors flex-shrink-0"
        >
          <span>Jobs</span>
          <span className="flex items-center gap-1">
            <span className="text-white/25">{jobs.length}</span>
            {jobsOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </span>
        </button>

        {jobsOpen && (
          <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-3 min-h-0">
            {jobs.length === 0 && (
              <p className="text-xs text-white/25 px-2">No jobs yet — Post a job to get started.</p>
            )}

            {/* Drafts */}
            {drafts.length > 0 && (
              <div>
                <div className="text-[9px] font-mono uppercase tracking-widest text-white/25 mb-1 px-2">
                  Drafts · {drafts.length}
                </div>
                <div className="space-y-0.5">
                  {drafts.map(j => (
                    <JobItem
                      key={j.id}
                      job={j}
                      isActive={j.id === activeJobId}
                      onSelect={() => handleSelect(j)}
                      onDelete={() => handleDelete(j)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Posted */}
            {posted.length > 0 && (
              <div>
                <div className="text-[9px] font-mono uppercase tracking-widest text-rm-teal/60 mb-1 px-2">
                  Posted · {posted.length}
                </div>
                <div className="space-y-0.5">
                  {posted.map(j => (
                    <JobItem
                      key={j.id}
                      job={j}
                      isActive={j.id === activeJobId}
                      onSelect={() => handleSelect(j)}
                      onDelete={() => handleDelete(j)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/8 flex-shrink-0">
        <div className="text-[9px] font-condensed font-bold text-white/20 uppercase tracking-[0.2em]">Consider It Done.</div>
      </div>
    </aside>
  );
}
