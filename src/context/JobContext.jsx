import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

const JobContext = createContext(null);

export function JobProvider({ children }) {
  const [jobs, setJobs] = useState([]);
  const [activeJobId, _setActiveJobId] = useState(
    () => localStorage.getItem('activeJobId') || null
  );
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (window.location.pathname === '/login') { setLoading(false); return; }
    try {
      const data = await api.get('/jobs');
      setJobs(data);
    } catch {
      // silently ignore fetch errors (backend may not be running)
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const setActiveJobId = (id) => {
    _setActiveJobId(id);
    if (id) localStorage.setItem('activeJobId', id);
    else localStorage.removeItem('activeJobId');
  };

  const deleteJob = async (id) => {
    await api.patch(`/jobs/${id}/status`, { status: 'DELETED' });
    // If the deleted job was active, clear the active selection
    if (activeJobId === id) setActiveJobId(null);
    await refresh();
  };

  return (
    <JobContext.Provider value={{ jobs, activeJobId, setActiveJobId, deleteJob, refresh, loading }}>
      {children}
    </JobContext.Provider>
  );
}

export function useJobContext() {
  const ctx = useContext(JobContext);
  if (!ctx) throw new Error('useJobContext must be used inside JobProvider');
  return ctx;
}
