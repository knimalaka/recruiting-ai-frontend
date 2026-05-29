import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { DeptStatusDot } from '../../components/DeptStatusDot';
import { AlertCircle, Plus, LayoutDashboard } from 'lucide-react';

const DEPT_LABELS = {
  HRM: 'HRM', HR_BP: 'HR BP', HR_LD: 'HR L&D', HR_FLEET: 'Fleet',
  IT: 'IT', MARKETING: 'Marketing', PURCHASING: 'Purchasing',
  OWN_DEPT: 'Own Dept', FINANCE: 'Finance', SALES: 'Sales',
};

export function OnboardingList() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const q = filter ? `?status=${filter}` : '';
    api.get(`/onboarding${q}`).then(setSubmissions).catch(e => setError(e.message));
  }, [filter]);

  return (
    <div className="space-y-8">
      <div>
        <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Onboarding</div>
        <h1 className="text-4xl font-bold text-rm-text mb-1">New Hires</h1>
        <p className="text-rm-muted">Track onboarding progress across all departments.</p>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-2">
          {['', 'IN_PROGRESS', 'COMPLETED'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-rm text-xs font-mono border transition-colors ${
                filter === s
                  ? 'bg-rm-purple text-white border-rm-purple'
                  : 'border-rm-border text-rm-muted hover:border-rm-purple hover:text-rm-purple'
              }`}
            >
              {s === '' ? 'All' : s === 'IN_PROGRESS' ? 'In Progress' : 'Completed'}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" onClick={() => navigate('/onboarding/dashboard')}>
            <LayoutDashboard size={14} />Dashboard
          </Button>
          <Button variant="primary" onClick={() => navigate('/onboarding/new')}>
            <Plus size={14} />New Hire
          </Button>
        </div>
      </div>

      {error && <p className="text-rm-pink text-sm font-mono flex items-center gap-1"><AlertCircle size={13} />{error}</p>}

      <div className="space-y-3">
        {submissions.map(s => {
          const hrmDone = s.formData?.find(f => f.dept === 'HRM' || f.department === 'HRM')?.status === 'COMPLETED';
          return (
            <Card
              key={s.id}
              className="flex items-center gap-4 cursor-pointer hover:border-rm-purple transition-colors"
              onClick={() => navigate(`/onboarding/${s.id}`)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-rm-text">{s.fullName}</span>
                  {s.designation && <span className="text-rm-muted text-xs font-mono">{s.designation}</span>}
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    s.status === 'COMPLETED'
                      ? 'border-rm-teal text-rm-teal bg-rm-tealLt'
                      : 'border-amber-400 text-amber-600 bg-amber-50'
                  }`}>
                    {s.status === 'COMPLETED' ? 'Completed' : 'In Progress'}
                  </span>
                </div>
                <div className="text-rm-muted text-xs font-mono mt-0.5">{s.email}</div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {(s.formData ?? []).map(f => (
                  <DeptStatusDot
                    key={f.department || f.dept}
                    status={f.status}
                    size="sm"
                    title={DEPT_LABELS[f.department || f.dept]}
                  />
                ))}
              </div>
            </Card>
          );
        })}
        {submissions.length === 0 && !error && (
          <p className="text-rm-muted text-sm">No onboarding records yet. Click "New Hire" to start one.</p>
        )}
      </div>
    </div>
  );
}
