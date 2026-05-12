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
    <div className={`flex items-center gap-1.5 rounded-rm px-2 py-1.5 group transition-colors ${
      isActive ? 'bg-rm-purpleLt border-l-2 border-rm-purple pl-1.5' : 'hover:bg-rm-surface'
    }`}>
      <button
        onClick={onSelect}
        className="flex-1 text-left truncate text-xs font-sans text-rm-text leading-snug"
        title={job.title}
      >
        {job.title}
      </button>
      <button
        onClick={onDelete}
        className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-rm-muted hover:text-rm-pink transition-all p-0.5 rounded"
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
    <aside className="w-56 min-h-screen bg-white border-r border-rm-border flex flex-col flex-shrink-0">
      {/* Logo strip */}
      <div className="bg-rm-black px-5 py-5">
        <div className="text-white font-heading font-bold text-lg tracking-tight leading-none">
          Raketman<sup className="text-[9px] align-super ml-0.5">™</sup>
        </div>
        <div className="text-rm-teal text-[10px] font-sans uppercase tracking-widest mt-1.5 opacity-80">
          AI Recruiter
        </div>
      </div>

      {/* Nav links */}
      <nav className="py-4 px-3 flex flex-col gap-0.5 border-b border-rm-border">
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

      {/* Jobs section */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <button
          onClick={() => setJobsOpen(o => !o)}
          className="flex items-center justify-between px-4 py-3 text-[10px] font-sans font-medium uppercase tracking-widest text-rm-muted hover:text-rm-text transition-colors"
        >
          <span>Jobs</span>
          <span className="flex items-center gap-1">
            <span className="text-rm-hint">{jobs.length}</span>
            {jobsOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </span>
        </button>

        {jobsOpen && (
          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-3">
            {jobs.length === 0 && (
              <p className="text-xs text-rm-hint px-2">No jobs yet — Post a job to get started.</p>
            )}

            {/* Drafts group */}
            {drafts.length > 0 && (
              <div>
                <div className="text-[9px] font-mono uppercase tracking-widest text-rm-hint mb-1 px-2">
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

            {/* Posted group */}
            {posted.length > 0 && (
              <div>
                <div className="text-[9px] font-mono uppercase tracking-widest text-rm-teal mb-1 px-2">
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
      <div className="px-5 py-4 border-t border-rm-border">
        <div className="text-[9px] font-sans text-rm-hint uppercase tracking-widest">Consider IT Done.</div>
      </div>
    </aside>
  );
}
