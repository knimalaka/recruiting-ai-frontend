import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';
import { Sparkles, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';
import { useJobContext } from '../context/JobContext';


export function PostJob() {
  const { setActiveJobId, refresh } = useJobContext();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [intake, setIntake] = useState({});
  const [title, setTitle] = useState('');
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState('');

  // Load existing job data when editing a draft
  useEffect(() => {
    if (!editId) { setTitle(''); setJd(''); setIntake({}); setSaved(null); return; }
    setFetching(true);
    api.get(`/jobs/${editId}`)
      .then(job => {
        setTitle(job.title || '');
        setJd(job.description || '');
        setIntake(job.intake || {});
        setSaved(null);
      })
      .catch(e => setError(e.message))
      .finally(() => setFetching(false));
  }, [editId]);

  const upd = (id, v) => setIntake(p => ({ ...p, [id]: v }));
  const canSubmit = title.trim() && jd.trim() && intake.must_haves?.trim();

  const submit = async (postToLinkedIn) => {
    if (!canSubmit) return setError('Job title, description and must-haves are required.');
    setLoading(true); setError('');
    try {
      const job = editId
        ? await api.patch(`/jobs/${editId}?mock=true`, { title, description: jd, intake, postToLinkedIn })
        : await api.post('/jobs?mock=true', { title, description: jd, intake, postToLinkedIn });
      setActiveJobId(job.id);
      await refresh();
      setSaved(job);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  if (saved) return (
    <div className="space-y-6">
      <div>
        <div className="text-rm-teal font-sans text-xs uppercase tracking-widest mb-1">Job saved</div>
        <h1 className="text-3xl font-bold text-rm-text">{saved.title}</h1>
      </div>
      <Card className="flex items-start gap-4">
        <CheckCircle2 size={24} className="text-rm-teal mt-0.5 flex-shrink-0" />
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-rm-text font-medium">{saved.title}</span>
            <Badge label={saved.status} />
          </div>
          {/* {saved.linkedinPostUrl && (
            <a href={saved.linkedinPostUrl} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-rm-purple text-sm hover:opacity-70 transition-opacity">
              <ExternalLink size={13} />View on LinkedIn
            </a>
          )} */}
          <p className="text-rm-muted text-sm">Head to Shortlist to upload candidate CVs.</p>
        </div>
      </Card>
      <Button variant="secondary" onClick={() => setSaved(null)}>Post another job</Button>
    </div>
  );

  if (fetching) return (
    <div className="flex items-center gap-3 text-rm-muted py-20 justify-center">
      <Loader2 size={20} className="animate-spin" /> Loading draft...
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Step 01</div>
        <h1 className="text-4xl font-bold text-rm-text mb-1">{editId ? 'Continue Draft' : 'Post a Job'}</h1>
        <p className="text-rm-muted">Answer the brief. We'll use these to power the AI shortlist.</p>
      </div>

      <Card className="shadow-gray-800 shadow-[0_0_20px_rgba(0,0,0,0.2)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Job title — full width */}
          <div className="lg:col-span-2">
            <Input label="Job title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Backend Engineer" required />
          </div>

          {/* Role & level | Years of experience */}
          <Input label="Role & level" value={intake.role || ''} onChange={e => upd('role', e.target.value)} placeholder="e.g. Senior Backend Engineer (IC4), Platform team" />
          <Input label="Years of experience" value={intake.experience || ''} onChange={e => upd('experience', e.target.value)} placeholder="e.g. 5+ required, ideal 7–10" />

          {/* Must-haves | Nice-to-haves */}
          <Input label="Must-have skills" type="textarea" rows={3} required value={intake.must_haves || ''} onChange={e => upd('must_haves', e.target.value)} placeholder="e.g. Go in production, distributed systems, on-call experience" />
          <Input label="Nice-to-haves" type="textarea" rows={3} value={intake.nice_to_haves || ''} onChange={e => upd('nice_to_haves', e.target.value)} placeholder="e.g. fintech background, open-source contributions" />

          {/* Deal-breakers | Domain */}
          <Input label="Deal-breakers" type="textarea" rows={3} value={intake.deal_breakers || ''} onChange={e => upd('deal_breakers', e.target.value)} placeholder="e.g. under 5 years experience, no production systems" />
          <Input label="Domain / industry" value={intake.domain || ''} onChange={e => upd('domain', e.target.value)} placeholder="e.g. fintech preferred, not required" />

          {/* Location | Culture */}
          <Input label="Location, remote, comp" type="textarea" rows={2} value={intake.logistics || ''} onChange={e => upd('logistics', e.target.value)} placeholder="e.g. Colombo hybrid, LKR 500k–700k" />
          <Input label="Culture & soft signals" type="textarea" rows={2} value={intake.soft || ''} onChange={e => upd('soft', e.target.value)} placeholder="e.g. mentors juniors, craftsmanship mindset" />

          {/* Shortlist weighting — half width */}
          <Input label="Shortlist size & weighting" value={intake.weighting || ''} onChange={e => upd('weighting', e.target.value)} placeholder="e.g. top 5, skills 60% / trajectory 30%" />

          {/* Job description — full width */}
          <div className="lg:col-span-2">
            <Input label="Job description" rows={10} value={jd} onChange={e => setJd(e.target.value)}
              placeholder="Paste the full JD: requirements, responsibilities, nice-to-haves..." required />
          </div>

        </div>
      </Card>

      {error && <p className="text-rm-pink text-sm font-mono">{error}</p>}

      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => submit(false)} disabled={loading || !canSubmit}>
          Save as draft
        </Button>
        <Button onClick={() => submit(true)} disabled={loading || !canSubmit}>
          {loading ? 'Posting...' : <><Sparkles size={15} />Post Job</>}
        </Button>
      </div>
    </div>
  );
}
