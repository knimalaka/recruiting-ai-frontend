import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { AlertCircle, Loader2, Users, UserPlus } from 'lucide-react';

export function OnboardingCreate() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(''); // '' | 'candidate' | 'manual'
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [form, setForm] = useState({ fullName: '', designation: '', email: '', startDate: '', sendWelcomeEmail: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'candidate') {
      api.get('/candidates').then(setCandidates).catch(e => setError(e.message));
    }
  }, [mode]);

  const pickCandidate = (c) => {
    setSelectedCandidate(c);
    setForm(f => ({ ...f, fullName: c.fullName, email: '' }));
  };

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.fullName || !form.email) return setError('Full name and email are required');
    setSaving(true);
    setError('');
    try {
      const body = {
        fullName: form.fullName,
        designation: form.designation || undefined,
        email: form.email,
        startDate: form.startDate || undefined,
        sendWelcomeEmail: form.sendWelcomeEmail,
        candidateId: selectedCandidate?.id || undefined,
      };
      const s = await api.post('/onboarding', body);
      navigate(`/onboarding/${s.id}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Onboarding</div>
        <h1 className="text-4xl font-bold text-rm-text mb-1">New Hire</h1>
        <p className="text-rm-muted">Create an onboarding record for a new employee.</p>
      </div>

      {!mode && (
        <div className="grid grid-cols-2 gap-4">
          <Card
            className="flex flex-col items-center gap-3 p-6 cursor-pointer hover:border-rm-purple transition-colors"
            onClick={() => setMode('candidate')}
          >
            <Users size={28} className="text-rm-purple" />
            <div className="text-center">
              <div className="font-semibold text-rm-text">From Candidate</div>
              <div className="text-rm-muted text-xs mt-1">Pre-fill from a recruitment candidate</div>
            </div>
          </Card>
          <Card
            className="flex flex-col items-center gap-3 p-6 cursor-pointer hover:border-rm-purple transition-colors"
            onClick={() => setMode('manual')}
          >
            <UserPlus size={28} className="text-rm-purple" />
            <div className="text-center">
              <div className="font-semibold text-rm-text">Manual Entry</div>
              <div className="text-rm-muted text-xs mt-1">Enter new hire details manually</div>
            </div>
          </Card>
        </div>
      )}

      {mode === 'candidate' && !selectedCandidate && (
        <Card className="space-y-3">
          <p className="text-rm-muted text-sm font-mono">Select a candidate:</p>
          {candidates.length === 0 && <p className="text-rm-muted text-sm">No candidates found.</p>}
          {candidates.map(c => (
            <button
              key={c.id}
              onClick={() => pickCandidate(c)}
              className="w-full text-left px-3 py-2 rounded-rm border border-rm-border hover:border-rm-purple hover:bg-rm-purpleLt transition-colors text-sm"
            >
              <span className="font-medium text-rm-text">{c.fullName}</span>
              <span className="text-rm-muted ml-2 font-mono text-xs">{c.cvFileName}</span>
            </button>
          ))}
        </Card>
      )}

      {(mode === 'manual' || selectedCandidate) && (
        <Card className="space-y-4">
          {selectedCandidate && (
            <div className="text-xs font-mono text-rm-teal border border-rm-teal bg-rm-tealLt px-3 py-1.5 rounded-rm">
              Pre-filled from candidate: {selectedCandidate.fullName}
            </div>
          )}
          <Input label="Full name *" value={form.fullName} onChange={e => upd('fullName', e.target.value)} placeholder="e.g. John Cortes" />
          <Input label="Designation / Role" value={form.designation} onChange={e => upd('designation', e.target.value)} placeholder="e.g. Software Engineer" />
          <Input label="Work email *" type="email" value={form.email} onChange={e => upd('email', e.target.value)} placeholder="john.cortes@raketman.io" />
          <Input label="Start date" type="date" value={form.startDate} onChange={e => upd('startDate', e.target.value)} />
          <label className="flex items-center gap-2 text-sm text-rm-text cursor-pointer">
            <input
              type="checkbox"
              checked={form.sendWelcomeEmail}
              onChange={e => upd('sendWelcomeEmail', e.target.checked)}
              className="accent-rm-purple"
            />
            Send welcome email when onboarding starts
          </label>

          {error && <p className="text-rm-pink text-xs font-mono flex items-center gap-1"><AlertCircle size={11} />{error}</p>}

          <div className="flex gap-2 pt-2">
            <Button variant="secondary" onClick={() => { setMode(''); setSelectedCandidate(null); }}>Back</Button>
            <Button variant="primary" onClick={submit} disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : 'Create & Start'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
