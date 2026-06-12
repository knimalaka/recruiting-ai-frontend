import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { Button } from '../../components/Button';
import { DeptStatusDot } from '../../components/DeptStatusDot';
import { AlertCircle, Loader2, Plus } from 'lucide-react';

const DEPT_ORDER = ['HRM', 'HR_BP', 'HR_LD', 'HR_FLEET', 'IT', 'MARKETING', 'PURCHASING', 'OWN_DEPT', 'FINANCE', 'SALES'];
const DEPT_LABELS = {
  HRM: 'HRM', HR_BP: 'HR BP', HR_LD: 'HR L&D', HR_FLEET: 'Fleet',
  IT: 'IT', MARKETING: 'Mktg', PURCHASING: 'Purch', OWN_DEPT: 'Own', FINANCE: 'Finance', SALES: 'Sales',
};

const LEGEND = [
  { status: 'COMPLETED',   label: 'Completed' },
  { status: 'IN_PROGRESS', label: 'In progress' },
  { status: 'NOT_STARTED', label: 'Not started' },
  { status: 'NOT_NEEDED',  label: 'Not needed' },
];

export function OnboardingDashboard() {
  const navigate = useNavigate();
  const [matrix, setMatrix] = useState([]);
  const [filter, setFilter] = useState('IN_PROGRESS');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/onboarding/dashboard')
      .then(setMatrix)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter
    ? matrix.filter(row => row.status === filter)
    : matrix;

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 size={24} className="animate-spin text-rm-muted" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Onboarding</div>
        <h1 className="text-4xl font-bold text-rm-text mb-1">Dashboard</h1>
        <p className="text-rm-muted">Track onboarding progress across all departments.</p>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-2">
          {[['', 'All'], ['IN_PROGRESS', 'In Progress'], ['COMPLETED', 'Completed']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`px-3 py-1.5 rounded-rm text-xs font-mono border transition-colors ${
                filter === val
                  ? 'bg-rm-purple text-white border-rm-purple'
                  : 'border-rm-border text-rm-muted hover:border-rm-purple hover:text-rm-purple'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="ml-auto">
          <Button variant="primary" onClick={() => navigate('/onboarding/new')}>
            <Plus size={14} />New Hire
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 flex-wrap">
        {LEGEND.map(({ status, label }) => (
          <div key={status} className="flex items-center gap-1.5">
            <DeptStatusDot status={status} size="sm" />
            <span className="text-rm-muted text-xs font-mono">{label}</span>
          </div>
        ))}
      </div>

      {error && <p className="text-rm-pink text-sm font-mono flex items-center gap-1"><AlertCircle size={13} />{error}</p>}

      {filtered.length === 0 && !error && (
        <p className="text-rm-muted text-sm">No onboarding records found.</p>
      )}

      {filtered.length > 0 && (
        <div className="overflow-x-auto rounded-rm-lg border border-rm-border bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-rm-border bg-rm-surface">
                <th className="text-left px-4 py-3 font-mono text-xs text-rm-muted uppercase tracking-widest min-w-[200px]">
                  Name / Designation
                </th>
                {DEPT_ORDER.map(d => (
                  <th key={d} className="px-3 py-3 font-mono text-xs text-rm-muted uppercase tracking-widest text-center">
                    {DEPT_LABELS[d]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(row => {
                const deptMap = {};
                row.depts.forEach(d => { deptMap[d.dept] = d.status; });
                return (
                  <tr key={row.id} className="border-b border-rm-border last:border-0 hover:bg-rm-surface transition-colors">
                    <td className="px-4 py-3">
                      <div
                        className="font-semibold text-rm-text cursor-pointer hover:text-rm-purple transition-colors"
                        onClick={() => navigate(`/onboarding/${row.id}?dept=HRM`)}
                      >
                        {row.fullName || <span className="text-rm-muted italic font-normal">No name yet</span>}
                      </div>
                      {row.designation && <div className="text-rm-muted text-xs font-mono">{row.designation}</div>}
                    </td>
                    {DEPT_ORDER.map(d => (
                      <td key={d} className="px-3 py-3 text-center">
                        <div className="flex justify-center">
                          <DeptStatusDot
                            status={deptMap[d] ?? 'NOT_STARTED'}
                            size="lg"
                            onClick={() => navigate(`/onboarding/${row.id}?dept=${d}`)}
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
