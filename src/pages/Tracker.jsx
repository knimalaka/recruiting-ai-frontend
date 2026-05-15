import { useState, useEffect, useRef } from 'react';
import { api } from '../api/client';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Input } from '../components/Input';
import { JobSelector } from '../components/JobSelector';
import { SnapshotCapture } from '../components/SnapshotCapture';
import { useJobContext } from '../context/JobContext';
import { Check, Loader2, Star, FileText, Calendar, AlertCircle, Camera } from 'lucide-react';

function ScoreRing({ score }) {
  const r = 28, c = 2 * Math.PI * r;
  const pct = score != null ? score / 100 : 0;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" className="flex-shrink-0">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#EFEFEF" strokeWidth="5" />
      <circle cx="36" cy="36" r={r} fill="none" stroke="#43EFCE" strokeWidth="5"
        strokeDasharray={c} strokeDashoffset={c - pct * c}
        strokeLinecap="round" transform="rotate(-90 36 36)" />
      <text x="36" y="36" textAnchor="middle" dominantBaseline="central"
        fill="#000000" fontSize="14" fontWeight="700" fontFamily="Inter, sans-serif">
        {score ?? '–'}
      </text>
    </svg>
  );
}

function CandidateAvatar({ snapshotUrl, score }) {
  const [zoomed, setZoomed] = useState(false);
  const imgRef = useRef(null);

  if (snapshotUrl) {
    return (
      <>
        <div
          className="w-[72px] h-[72px] rounded-full overflow-hidden flex-shrink-0 border-2 border-rm-teal cursor-zoom-in"
          onClick={() => setZoomed(true)}
          title="Click to enlarge"
        >
          <img src={snapshotUrl} alt="Candidate" className="w-full h-full object-cover" />
        </div>

        {zoomed && (
          <div
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6"
            onClick={() => setZoomed(false)}
          >
            <img
              ref={imgRef}
              src={snapshotUrl}
              alt="Candidate enlarged"
              className="max-w-sm max-h-[80vh] rounded-full object-cover border-4 border-rm-teal shadow-2xl"
              style={{ animation: 'zoomIn 0.2s ease forwards' }}
              onClick={e => e.stopPropagation()}
            />
            <style>{`
              @keyframes zoomIn {
                from { transform: scale(0.75); opacity: 0; }
                to   { transform: scale(1);    opacity: 1; }
              }
            `}</style>
          </div>
        )}
      </>
    );
  }
  return <ScoreRing score={score} />;
}

export function Tracker() {
  const { activeJobId: jobId } = useJobContext();
  const [candidates, setCandidates] = useState([]);
  const [local, setLocal]     = useState({});
  const [saving, setSaving]   = useState({});
  const [saved, setSaved]     = useState({});
  const [error, setError]     = useState('');
  const [captureTarget, setCaptureTarget] = useState(null);

  useEffect(() => {
    if (!jobId) return;
    api.get(`/candidates?jobId=${jobId}`).then(cs => {
      setCandidates(cs);
      const init = {};
      cs.forEach(c => { init[c.id] = { interviewMark: c.interviewMark ?? '', interviewRemark: c.interviewRemark ?? '' }; });
      setLocal(init);
    }).catch(e => setError(e.message));
  }, [jobId]);

  const upd = (id, k, v) => setLocal(p => ({ ...p, [id]: { ...p[id], [k]: v } }));

  const save = async (id) => {
    setSaving(p => ({ ...p, [id]: true }));
    try {
      await api.patch(`/candidates/${id}`, {
        interviewMark:   local[id]?.interviewMark !== '' ? Number(local[id].interviewMark) : null,
        interviewRemark: local[id]?.interviewRemark || null,
      });
      setSaved(p => ({ ...p, [id]: true }));
      setTimeout(() => setSaved(p => ({ ...p, [id]: false })), 2000);
    } catch (e) {
      setError(e.message);
    }
    setSaving(p => ({ ...p, [id]: false }));
  };

  const handleSnapshotComplete = (snapshotUrl) => {
    if (!captureTarget) return;
    setCandidates(prev => prev.map(c =>
      c.id === captureTarget.id ? { ...c, snapshotUrl } : c
    ));
    setCaptureTarget(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Step 04</div>
        <h1 className="text-4xl font-bold text-rm-text mb-1">Interview Tracker</h1>
        <p className="text-rm-muted">Record marks and remarks. Everything maps back to the original CV and AI score.</p>
      </div>

      <JobSelector />

      {!jobId && <div className="bg-rm-purpleLt border border-rm-purple rounded-rm px-4 py-3 text-rm-purple text-sm">⚠ No active job. Go to Post Job first.</div>}
      {error && <p className="text-rm-pink text-sm font-mono flex items-center gap-1"><AlertCircle size={13} />{error}</p>}

      <div className="space-y-4">
        {candidates.filter(c => c.interviews?.length > 0).map((c, i) => (
          <Card key={c.id} className="space-y-5 shadow-gray-800 shadow-[0_0_10px_rgba(0,0,0,0.2)]">
            {/* Header row */}
            <div className="flex items-start gap-4 flex-wrap">
              <CandidateAvatar snapshotUrl={c.snapshotUrl} score={c.overallScore} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="w-6 h-6 rounded bg-rm-purpleLt border border-rm-purple flex items-center justify-center text-rm-purple text-xs font-bold">{i + 1}</div>
                  <span className="text-rm-text font-semibold text-lg">{c.fullName}</span>
                  {c.verdict && <Badge label={c.verdict} />}
                </div>

                <div className="flex flex-wrap gap-3 mt-2 text-xs font-mono text-rm-muted">
                  <span className="flex items-center gap-1"><FileText size={11} />{c.cvFileName}</span>
                  <span>AI score: {c.overallScore ?? '–'}/100</span>
                  {c.interviews?.length > 0 && (
                    <span className="flex items-center gap-1 text-rm-teal">
                      <Calendar size={11} />{new Date(c.interviews[0].scheduledAt).toLocaleDateString()} · {c.interviews[0].status}
                    </span>
                  )}
                </div>

                {c.rationale && <p className="text-rm-muted text-sm italic mt-2 border-l-2 border-rm-purple pl-3">{c.rationale}</p>}
              </div>

              {/* Right: interview mark + snapshot button */}
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <div className="text-right">
                  <div className={`text-4xl font-bold leading-none ${local[c.id]?.interviewMark ? 'text-rm-text' : 'text-rm-border'}`}>
                    {local[c.id]?.interviewMark || '–'}
                  </div>
                  <div className="text-rm-muted font-mono text-[10px] uppercase tracking-widest">interview mark</div>
                </div>
                <button
                  onClick={() => setCaptureTarget({ id: c.id, fullName: c.fullName })}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold uppercase tracking-widest border border-rm-teal text-rm-teal hover:bg-rm-teal hover:text-white transition-colors"
                  title={c.snapshotUrl ? 'Retake snapshot' : 'Take snapshot'}
                >
                  <Camera size={11} />
                  {c.snapshotUrl ? 'Retake' : 'Snapshot'}
                </button>
              </div>
            </div>

            {/* Input row */}
            <div className="flex gap-3 items-end flex-wrap">
              <div className="w-28 flex-shrink-0">
                <Input label={<><Star size={10} className="inline mr-1" />Mark /100</>}
                  type="number" value={local[c.id]?.interviewMark ?? ''}
                  onChange={e => upd(c.id, 'interviewMark', e.target.value)} placeholder="0–100" />
              </div>
              <div className="flex-1 min-w-48">
                <Input label="Interview remarks" rows={2}
                  value={local[c.id]?.interviewRemark ?? ''}
                  onChange={e => upd(c.id, 'interviewRemark', e.target.value)}
                  placeholder="Notes from the interview — strengths observed, concerns, culture fit..." />
              </div>
              <Button variant={saved[c.id] ? 'secondary' : 'primary'} onClick={() => save(c.id)} disabled={saving[c.id]}>
                {saving[c.id] ? <Loader2 size={14} className="animate-spin" />
                  : saved[c.id] ? <><Check size={14} />Saved</>
                  : 'Save'}
              </Button>
            </div>
          </Card>
        ))}
        {candidates.filter(c => c.interviews?.length > 0).length === 0 && !error && jobId && (
          <p className="text-rm-muted text-sm">No interviews scheduled yet. Go to Interviews to schedule one.</p>
        )}
      </div>

      {captureTarget && (
        <SnapshotCapture
          candidateId={captureTarget.id}
          candidateName={captureTarget.fullName}
          onComplete={handleSnapshotComplete}
          onClose={() => setCaptureTarget(null)}
        />
      )}
    </div>
  );
}
