import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Briefcase } from 'lucide-react';
import { useJobContext } from '../context/JobContext';
import { Badge } from './Badge';

export function JobSelector() {
  const { jobs, activeJobId, setActiveJobId } = useJobContext();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef();

  const postedJobs = jobs.filter(j => j.status === 'POSTED');
  const activeJob = postedJobs.find(j => j.id === activeJobId);

  const filtered = postedJobs.filter(j =>
    j.title.toLowerCase().includes(query.toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (id) => {
    setActiveJobId(id);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={ref} className="relative w-full max-w-sm ">
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-4 py-2.5 bg-white border border-rm-border rounded-rm text-sm font-sans text-left hover:border-rm-borderMd transition-colors focus:outline-none focus:border-rm-purple shadow-gray-800 shadow-[0_0_10px_rgba(0,0,0,0.2)]"
      >
        <Briefcase size={14} className="text-rm-muted flex-shrink-0" />
        <span className={`flex-1 truncate ${activeJob ? 'text-rm-text' : 'text-rm-hint'}`}>
          {activeJob ? activeJob.title : 'Select a job…'}
        </span>
        {activeJob && (
          <Badge label={activeJob.status} />
        )}
        <ChevronDown size={14} className={`text-rm-muted flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-rm-border rounded-rm overflow-hidden shadow-gray-800 shadow-[0_0_10px_rgba(0,0,0,0.2)]">
          {/* Search input */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-rm-border">
            <Search size={13} className="text-rm-muted flex-shrink-0" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search jobs…"
              className="flex-1 text-sm font-sans bg-transparent outline-none text-rm-text placeholder-rm-hint"
            />
          </div>

          {/* Job list */}
          <ul className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-rm-muted text-sm text-center">No jobs found</li>
            )}
            {filtered.map(j => (
              <li key={j.id}>
                <button
                  onClick={() => select(j.id)}
                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 text-sm font-sans transition-colors ${
                    j.id === activeJobId
                      ? 'bg-rm-tealLt text-black'
                      : 'text-rm-text hover:bg-rm-surface'
                  }`}
                >
                  <span className="truncate">{j.title}</span>
                  <Badge label={j.status} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
