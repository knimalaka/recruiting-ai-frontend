import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';
import { JobSelector } from '../components/JobSelector';
import { useJobContext } from '../context/JobContext';
import { Calendar, ExternalLink, Check, Loader2, AlertCircle, X, Video, Camera } from 'lucide-react';
import { SnapshotCapture } from '../components/SnapshotCapture';

function extractEmailFromCv(text) {
  if (!text) return '';
  const match = text.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  return match ? match[0] : '';
}

export function Interviews() {
  const { activeJobId: jobId } = useJobContext();
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ scheduledAt: '', durationMinutes: 30, candidateEmail: '', interviewerEmail: '' });
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [plannedInterviews, setPlannedInterviews] = useState([]);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [msConnected, setMsConnected] = useState(false);
  const [captureTarget, setCaptureTarget] = useState(null);

  useEffect(() => {
    api.get('/auth/microsoft/status').then(d => setMsConnected(d.connected)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!jobId) return;
    api.get(`/candidates?jobId=${jobId}`).then(setCandidates).catch(e => setError(e.message));
    fetchPlanned();
  }, [jobId]);

  const fetchPlanned = async () => {
    if (!jobId) return;
    setDrawerLoading(true);
    try {
      const data = await api.get(`/interviews?jobId=${jobId}`);
      setPlannedInterviews(data);
    } catch {
      // silently ignore
    }
    setDrawerLoading(false);
  };

  const liveInterview = () => {
    const now = Date.now();
    return plannedInterviews.find(iv => {
      if (iv.status !== 'SCHEDULED') return false;
      const start = new Date(iv.scheduledAt).getTime();
      const end   = start + iv.durationMinutes * 60_000;
      return now >= start && now <= end;
    }) ?? null;
  };

  const upd = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const selectCandidate = (candidate) => {
    setSelected(candidate.id);
    setSuccess(null);
    setError('');
    setForm(f => ({ ...f, candidateEmail: extractEmailFromCv(candidate.cvText) }));
  };

  const schedule = async () => {
    if (!selected || !form.scheduledAt || !form.interviewerEmail)
      return setError('Select a candidate and fill all fields.');
    setBusy(true); setError('');
    try {
      const endpoint = msConnected ? '/interviews' : '/interviews?mock=true';
      const interview = await api.post(endpoint, { candidateId: selected, ...form });
      setSuccess(interview);
      const updated = await api.get(`/candidates?jobId=${jobId}`);
      setCandidates(updated);
      await fetchPlanned();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  const changeStatus = async (interviewId, status) => {
    try {
      await api.patch(`/interviews/${interviewId}/status`, { status });
      await fetchPlanned();
    } catch (e) {
      setError(e.message);
    }
  };

  const selectedCandidate = candidates.find(c => c.id === selected);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Step 03</div>
          <h1 className="text-4xl font-bold text-rm-text mb-1">Schedule Interviews</h1>
          <p className="text-rm-muted">Pick a candidate and create a Teams meeting directly from the shortlist.</p>
        </div>
        {jobId && (
          <button
            onClick={() => { setDrawerOpen(true); fetchPlanned(); }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-bold uppercase tracking-widest border bg-rm-purpleLt text-rm-black border-rm-purple hover:bg-rm-purple hover:text-white transition-colors"
          >
            <Calendar size={13} />
            Planned Interviews{plannedInterviews.length > 0 ? ` · ${plannedInterviews.length}` : ''}
          </button>
        )}
      </div>

      <JobSelector />

      {/* Microsoft Teams connection banner */}
      <div className="flex items-center justify-between bg-rm-surface border border-[#d4d4ff] rounded-rm px-4 py-3 shadow-gray-800 shadow-[0_0_10px_rgba(0,0,0,0.2)]">
        <div className="flex items-center gap-2 text-sm">
          <Video size={16} className={msConnected ? 'text-rm-purple' : 'text-rm-muted'} />
          {msConnected
            ? <span className="text-rm-text">Microsoft Teams connected. Meetings will be created in your calendar.</span>
            : <span className="text-rm-muted">Microsoft Teams not connected. Meetings will be mocked.</span>
          }
        </div>
        {!msConnected && (
          <a href={`${import.meta.env.VITE_API_URL ?? ''}/auth/microsoft`}>
            <Button variant="secondary"><Video size={14} />Connect Teams</Button>
          </a>
        )}
      </div>

      {!jobId && <div className="bg-rm-purpleLt border border-rm-purple rounded-rm px-4 py-3 text-rm-purple text-sm">⚠ No active job. Go to Post Job first.</div>}

      {/* Auto-prompt: show when an interview is currently live and has no snapshot */}
      {(() => {
        const live = liveInterview();
        if (!live) return null;
        const candidate = candidates.find(c => c.id === live.candidateId);
        if (!candidate || candidate.snapshotUrl) return null;
        return (
          <div className="flex items-center justify-between bg-rm-tealLt border border-rm-teal rounded-rm px-4 py-3">
            <div className="flex items-center gap-2 text-sm">
              <Camera size={16} className="text-rm-teal" />
              <span className="text-rm-text font-medium">
                Interview with <strong>{live.candidate.fullName}</strong> is live. Capture a snapshot now.
              </span>
            </div>
            <button
              onClick={() => setCaptureTarget({ id: live.candidateId, fullName: live.candidate.fullName })}
              className="inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-bold uppercase tracking-widest bg-rm-teal text-white hover:bg-rm-tealDk transition-colors whitespace-nowrap"
            >
              <Camera size={12} /> Capture Now
            </button>
          </div>
        );
      })()}

      <div className="grid grid-cols-5 gap-6">
        {/* Candidate list */}
        <div className="col-span-2 space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-rm-muted mb-3">Candidates</div>
          {candidates.length === 0 && <p className="text-rm-muted text-sm">No candidates yet. Upload CVs in Shortlist.</p>}
          {candidates.map(c => (
            <button key={c.id} onClick={() => selectCandidate(c)}
              className={`w-full text-left px-4 py-3 rounded-rm border transition-all shadow-gray-600 shadow-[0_0_5px_rgba(0,0,0,0.2)] rounded-lg${
                selected === c.id
                  ? 'bg-rm-tealLt border-rm-teal'
                  : 'bg-rm-surface border-[#d4d4ff] hover:border-rm-purple'
              }`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-rm-text text-sm font-medium">{c.fullName}</div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {c.verdict && <Badge label={c.verdict} />}
                    <span className="text-rm-muted text-xs font-mono">{c.overallScore ?? '–'}/100</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {c.interviews?.length > 0 && <Check size={14} className="text-rm-teal flex-shrink-0" />}
                  <button
                    onClick={e => { e.stopPropagation(); setCaptureTarget({ id: c.id, fullName: c.fullName }); }}
                    className="text-rm-muted hover:text-rm-teal transition-colors flex-shrink-0"
                    title="Take snapshot"
                  >
                    <Camera size={14} />
                  </button>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Schedule form */}
        <div className="col-span-3">
          <div className="text-xs font-mono uppercase tracking-widest text-rm-muted mb-3">Meeting details</div>
          <Card className="space-y-4 shadow-gray-800 shadow-[0_0_10px_rgba(0,0,0,0.2)]">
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
            <Input label="Candidate email" type="email" value={form.candidateEmail} onChange={e => upd('candidateEmail', e.target.value)} placeholder="candidate@email.com" />
            <Input label="Interviewer email" type="email" value={form.interviewerEmail} onChange={e => upd('interviewerEmail', e.target.value)} placeholder="interviewer@vcfcigars.com" />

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

      {/* Planned Interviews Drawer */}
      {drawerOpen && (
        <>
          <div className="fixed inset-0 bg-black/30 z-40" onClick={() => setDrawerOpen(false)} />
          <div className="fixed right-0 top-0 h-full w-[420px] bg-white shadow-rm z-50 flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-rm-border">
              <div>
                <div className="text-rm-text font-bold text-lg">Planned Interviews</div>
                <div className="text-rm-muted text-xs font-mono">{plannedInterviews.length} interview{plannedInterviews.length !== 1 ? 's' : ''}</div>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="text-rm-muted hover:text-rm-text transition-colors p-1 rounded">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pt-4 pb-10 space-y-4">
              {drawerLoading && (
                <div className="flex items-center gap-2 text-rm-muted text-sm">
                  <Loader2 size={14} className="animate-spin" />Loading...
                </div>
              )}
              {!drawerLoading && plannedInterviews.length === 0 && (
                <p className="text-rm-muted text-sm">No interviews scheduled yet.</p>
              )}
              {plannedInterviews.map(iv => (
                <Card key={iv.id} className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 pb-2 border-b border-rm-border">
                    <div className="w-7 h-7 rounded-rm bg-rm-purpleLt border border-rm-purple flex items-center justify-center text-rm-purple font-bold text-xs">
                      {iv.candidate.fullName[0]}
                    </div>
                    <div>
                      <div className="text-rm-text font-medium">{iv.candidate.fullName}</div>
                      {iv.candidate.verdict && <Badge label={iv.candidate.verdict} />}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-mono text-xs uppercase tracking-wider text-rm-muted">Date & time</span>
                      <span className="text-rm-text text-xs">
                        {new Date(iv.scheduledAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-mono text-xs uppercase tracking-wider text-rm-muted">Duration</span>
                      <span className="text-rm-text text-xs">{iv.durationMinutes} min</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="font-mono text-xs uppercase tracking-wider text-rm-muted flex-shrink-0">Interviewer</span>
                      <span className="text-rm-text text-xs truncate">{iv.interviewerEmail}</span>
                    </div>
                    {iv.candidateEmail && (
                      <div className="flex justify-between gap-4">
                        <span className="font-mono text-xs uppercase tracking-wider text-rm-muted flex-shrink-0">Candidate</span>
                        <span className="text-rm-text text-xs truncate">{iv.candidateEmail}</span>
                      </div>
                    )}
                  </div>

                  {iv.teamsMeetingUrl && (
                    <a href={iv.teamsMeetingUrl} target="_blank" rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-rm-purple text-xs hover:opacity-70 transition-opacity">
                      <ExternalLink size={11} />Join Teams meeting
                    </a>
                  )}

                  <select
                    value={iv.status}
                    onChange={e => changeStatus(iv.id, e.target.value)}
                    className="w-full text-xs font-mono border border-rm-border rounded-rm px-2 py-1.5 bg-white text-rm-text focus:outline-none focus:border-rm-purple"
                  >
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}

      {captureTarget && (
        <SnapshotCapture
          candidateId={captureTarget.id}
          candidateName={captureTarget.fullName}
          onComplete={() => setCaptureTarget(null)}
          onClose={() => setCaptureTarget(null)}
        />
      )}
    </div>
  );
}
