import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';
import { JobSelector } from '../components/JobSelector';
import { useJobContext } from '../context/JobContext';
import { Calendar, ExternalLink, Check, Loader2, AlertCircle } from 'lucide-react';

export function Interviews() {
  const { activeJobId: jobId } = useJobContext();
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ scheduledAt: '', durationMinutes: 45, interviewerEmail: '' });
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!jobId) return;
    api.get(`/candidates?jobId=${jobId}`).then(setCandidates).catch(e => setError(e.message));
  }, [jobId]);

  const upd = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const schedule = async () => {
    if (!selected || !form.scheduledAt || !form.interviewerEmail)
      return setError('Select a candidate and fill all fields.');
    setBusy(true); setError('');
    try {
      const interview = await api.post('/interviews?mock=true', { candidateId: selected, ...form });
      setSuccess(interview);
      const updated = await api.get(`/candidates?jobId=${jobId}`);
      setCandidates(updated);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  const selectedCandidate = candidates.find(c => c.id === selected);

  return (
    <div className="space-y-8">
      <div>
        <div className="text-rm-teal font-sans text-xs uppercase tracking-widest mb-1">Step 03</div>
        <h1 className="text-4xl font-bold text-rm-text mb-1">Schedule Interviews</h1>
        <p className="text-rm-muted">Pick a candidate and create a Teams meeting directly from the shortlist.</p>
      </div>

      <JobSelector />

      {!jobId && <div className="bg-rm-purpleLt border border-rm-purple rounded-rm px-4 py-3 text-rm-purple text-sm">⚠ No active job. Go to Post Job first.</div>}

      <div className="grid grid-cols-5 gap-6">
        {/* Candidate list — 2 cols */}
        <div className="col-span-2 space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-rm-muted mb-3">Candidates</div>
          {candidates.length === 0 && <p className="text-rm-muted text-sm">No candidates yet. Upload CVs in Shortlist.</p>}
          {candidates.map(c => (
            <button key={c.id} onClick={() => { setSelected(c.id); setSuccess(null); setError(''); }}
              className={`w-full text-left px-4 py-3 rounded-rm border transition-all ${
                selected === c.id
                  ? 'bg-rm-tealLt border-rm-teal'
                  : 'bg-rm-surface border-rm-border hover:border-rm-purple'
              }`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-rm-text text-sm font-medium">{c.fullName}</div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {c.verdict && <Badge label={c.verdict} />}
                    <span className="text-rm-muted text-xs font-mono">{c.overallScore ?? '–'}/100</span>
                  </div>
                </div>
                {c.interviews?.length > 0 && <Check size={14} className="text-rm-teal flex-shrink-0 mt-0.5" />}
              </div>
            </button>
          ))}
        </div>

        {/* Schedule form — 3 cols */}
        <div className="col-span-3">
          <div className="text-xs font-mono uppercase tracking-widest text-rm-muted mb-3">Meeting details</div>
          <Card className="space-y-4">
            {selectedCandidate && (
              <div className="flex items-center gap-3 pb-3 border-b border-rm-border">
                <div className="w-8 h-8 rounded-rm bg-rm-purpleLt border border-rm-purple flex items-center justify-center text-rm-purple font-bold text-sm">
                  {selectedCandidate.fullName[0]}
                </div>
                <div>
                  <div className="text-rm-text font-medium text-sm">{selectedCandidate.fullName}</div>
                  {selectedCandidate.verdict && <Badge label={selectedCandidate.verdict} />}
                </div>
              </div>
            )}

            <Input label="Date & time" type="datetime-local" value={form.scheduledAt} onChange={e => upd('scheduledAt', e.target.value)} />
            <Input label="Duration (minutes)" type="number" value={form.durationMinutes} onChange={e => upd('durationMinutes', Number(e.target.value))} />
            <Input label="Interviewer email" type="email" value={form.interviewerEmail} onChange={e => upd('interviewerEmail', e.target.value)} placeholder="interviewer@raketman.io" />

            {error && <p className="text-rm-pink text-sm font-mono flex items-center gap-1"><AlertCircle size={13} />{error}</p>}

            {success && (
              <div className="bg-rm-tealLt border border-rm-teal rounded-rm px-4 py-3 flex items-start gap-2">
                <Check size={16} className="text-rm-teal flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-black text-sm font-medium">Interview scheduled!</div>
                  <a href={success.teamsMeetingUrl} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 text-rm-purple text-xs mt-1 hover:opacity-70 transition-opacity">
                    <ExternalLink size={11} />Join Teams meeting
                  </a>
                </div>
              </div>
            )}

            <Button onClick={schedule} disabled={busy || !selected} className="w-full justify-center">
              {busy ? <><Loader2 size={15} className="animate-spin" />Scheduling...</> : <><Calendar size={15} />Schedule Teams meeting</>}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
