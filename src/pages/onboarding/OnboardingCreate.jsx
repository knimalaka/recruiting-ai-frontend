import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { AlertCircle, Loader2, Users, UserPlus, ChevronLeft, Briefcase, Sparkles } from 'lucide-react';

export function OnboardingCreate() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(''); // '' | 'candidate' | 'manual'
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [form, setForm] = useState({
    fullName: '', designation: '', email: '', startDate: '', sendWelcomeEmail: false,
    // Personeelsfiche fields
    street_number: '', postal_number: '', telephone_number: '', cell_phone: '',
    private_email: '', date_of_birth: '', birthplace: '', marital_status: '',
    nationality: '', passport_ni_number: '',
    name_partner: '', birth_date_partner: '', profession_partner: '', kids: '', dependants: '',
    bank_account_holder: '', bank_account_number: '', bic_code: '',
    emergency_contact: '', monizze_card: '', home_work_km: '',
    study_certificate: '', date_finished_school: '', introduce_yourself: '',
  });
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Load jobs when entering candidate mode
  useEffect(() => {
    if (mode === 'candidate') {
      api.get('/jobs').then(setJobs).catch(e => setError(e.message));
    }
  }, [mode]);

  // Load candidates when a job is selected
  useEffect(() => {
    if (selectedJob) {
      setCandidates([]);
      api.get(`/candidates?jobId=${selectedJob.id}`).then(setCandidates).catch(e => setError(e.message));
    }
  }, [selectedJob]);

  const pickJob = (job) => {
    setSelectedJob(job);
    setError('');
  };

  const pickCandidate = async (c) => {
    setSelectedCandidate(c);
    setError('');
    setExtracting(true);
    // Start with known fields
    setForm(f => ({ ...f, fullName: c.fullName || '', designation: selectedJob?.title || '' }));
    try {
      const extracted = await api.get(`/candidates/${c.id}/extract-personal`);
      const { name_surname, ...personalFields } = extracted;
      setForm(f => ({
        ...f,
        fullName: c.fullName || name_surname || f.fullName,
        designation: selectedJob?.title || f.designation,
        ...personalFields,
      }));
    } catch (e) {
      setError(`CV extraction failed: ${e.message}`);
    } finally {
      setExtracting(false);
    }
  };

  const resetToCards = () => {
    setMode('');
    setSelectedJob(null);
    setSelectedCandidate(null);
    setError('');
    setForm({
      fullName: '', designation: '', email: '', startDate: '', sendWelcomeEmail: false,
      street_number: '', postal_number: '', telephone_number: '', cell_phone: '',
      private_email: '', date_of_birth: '', birthplace: '', marital_status: '',
      nationality: '', passport_ni_number: '',
      name_partner: '', birth_date_partner: '', profession_partner: '', kids: '', dependants: '',
      bank_account_holder: '', bank_account_number: '', bic_code: '',
      emergency_contact: '', monizze_card: '', home_work_km: '',
      study_certificate: '', date_finished_school: '', introduce_yourself: '',
    });
  };

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.designation) return setError('Designation is required');
    setSaving(true);
    setError('');
    try {
      const personalData = {};
      const personalKeys = ['street_number','postal_number','telephone_number','cell_phone','private_email','date_of_birth','birthplace','marital_status','nationality','passport_ni_number','name_partner','birth_date_partner','profession_partner','kids','dependants','bank_account_holder','bank_account_number','bic_code','emergency_contact','monizze_card','home_work_km','study_certificate','date_finished_school','introduce_yourself'];
      personalKeys.forEach(k => { if (form[k]) personalData[k] = form[k]; });
      const body = {
        fullName: form.fullName || undefined,
        designation: form.designation,
        email: form.email || undefined,
        startDate: form.startDate || undefined,
        sendWelcomeEmail: form.sendWelcomeEmail,
        candidateId: selectedCandidate?.id || undefined,
        personalData: Object.keys(personalData).length ? personalData : undefined,
      };
      await api.post('/onboarding', body);
      navigate('/onboarding/dashboard');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const showForm = mode === 'manual' || selectedCandidate;

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Onboarding</div>
        <h1 className="text-4xl font-bold text-rm-text mb-1">New Hire</h1>
        <p className="text-rm-muted">Create an onboarding record for a new employee.</p>
      </div>

      {/* ── Mode selection cards ── */}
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

      {/* ── From Candidate: job list ── */}
      {mode === 'candidate' && !selectedJob && (
        <div className="space-y-3">
          <button onClick={resetToCards} className="flex items-center gap-1 text-rm-muted text-xs font-mono hover:text-rm-purple transition-colors">
            <ChevronLeft size={12} />Back
          </button>
          <p className="text-rm-muted text-sm font-mono">Select a recruiting job:</p>
          {jobs.length === 0 && !error && <p className="text-rm-muted text-sm">No active jobs found.</p>}
          {jobs.filter(j => j.status !== 'DELETED').map(job => (
            <button
              key={job.id}
              onClick={() => pickJob(job)}
              className="w-full text-left px-4 py-3 rounded-rm border border-rm-border hover:border-rm-purple hover:bg-rm-purpleLt transition-colors"
            >
              <div className="flex items-center gap-2">
                <Briefcase size={14} className="text-rm-purple flex-shrink-0" />
                <span className="font-medium text-rm-text text-sm">{job.title}</span>
                <span className={`ml-auto text-[10px] font-mono px-2 py-0.5 rounded border ${
                  job.status === 'POSTED'
                    ? 'border-rm-teal text-rm-teal bg-rm-tealLt'
                    : 'border-rm-border text-rm-muted'
                }`}>{job.status}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* ── From Candidate: candidate list ── */}
      {mode === 'candidate' && selectedJob && !selectedCandidate && (
        <div className="space-y-3">
          <button
            onClick={() => { setSelectedJob(null); setError(''); }}
            className="flex items-center gap-1 text-rm-muted text-xs font-mono hover:text-rm-purple transition-colors"
          >
            <ChevronLeft size={12} />Back to jobs
          </button>
          <div className="text-xs font-mono text-rm-purple border border-rm-purple bg-rm-purpleLt px-3 py-1.5 rounded-rm">
            Job: {selectedJob.title}
          </div>
          <p className="text-rm-muted text-sm font-mono">Select a candidate from tracker:</p>
          {candidates.length === 0 && !error && <p className="text-rm-muted text-sm">No candidates found for this job.</p>}
          {candidates.map(c => (
            <button
              key={c.id}
              onClick={() => pickCandidate(c)}
              className="w-full text-left px-4 py-3 rounded-rm border border-rm-border hover:border-rm-purple hover:bg-rm-purpleLt transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-rm-text text-sm">{c.fullName}</span>
                {c.overallScore != null && (
                  <span className="text-[10px] font-mono text-rm-muted">Score: {c.overallScore}</span>
                )}
              </div>
              {c.verdict && <div className="text-xs text-rm-muted font-mono mt-0.5">{c.verdict}</div>}
            </button>
          ))}
        </div>
      )}

      {/* ── Form (manual or from candidate) ── */}
      {showForm && (
        <div className="space-y-4">
          <button onClick={resetToCards} className="flex items-center gap-1 text-rm-muted text-xs font-mono hover:text-rm-purple transition-colors">
            <ChevronLeft size={12} />Back
          </button>

          {selectedCandidate && (
            <div className={`flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-rm border ${
              error
                ? 'border-rm-pink text-rm-pink bg-pink-50'
                : 'border-rm-teal text-rm-teal bg-rm-tealLt'
            }`}>
              {extracting
                ? <><Loader2 size={11} className="animate-spin" />Extracting CV data with AI…</>
                : error
                  ? <><AlertCircle size={11} />{error}</>
                  : <><Sparkles size={11} />Pre-filled from: {selectedCandidate.fullName} — {selectedJob?.title}</>
              }
            </div>
          )}

          {/* ── Role & start ── */}
          <Card className="space-y-4">
            <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">Role Details</div>
            <Input label="Designation / Role *" value={form.designation} onChange={e => upd('designation', e.target.value)} placeholder="e.g. Software Engineer" />
            <Input label="Full name" value={form.fullName} onChange={e => upd('fullName', e.target.value)} placeholder="e.g. John Cortes" />
            <Input label="Work email" type="email" value={form.email} onChange={e => upd('email', e.target.value)} placeholder="john.cortes@vcfcigars.com" />
            <Input label="Start date" type="date" value={form.startDate} onChange={e => upd('startDate', e.target.value)} />
          </Card>

          {/* ── Personal ── */}
          <Card className="space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">Personal Data (Personeelsfiche)</div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Private Email" type="email" value={form.private_email} onChange={e => upd('private_email', e.target.value)} />
              <Input label="Street & Number" value={form.street_number} onChange={e => upd('street_number', e.target.value)} />
              <Input label="Postal Number & Residence" value={form.postal_number} onChange={e => upd('postal_number', e.target.value)} />
              <Input label="Telephone Number" value={form.telephone_number} onChange={e => upd('telephone_number', e.target.value)} />
              <Input label="Cell Phone" value={form.cell_phone} onChange={e => upd('cell_phone', e.target.value)} />
              <Input label="Date of Birth (DD/MM/YY)" value={form.date_of_birth} onChange={e => upd('date_of_birth', e.target.value)} />
              <Input label="Birthplace" value={form.birthplace} onChange={e => upd('birthplace', e.target.value)} />
              <Input label="Nationality" value={form.nationality} onChange={e => upd('nationality', e.target.value)} />
              <Input label="Passport / NI Number" value={form.passport_ni_number} onChange={e => upd('passport_ni_number', e.target.value)} />
            </div>
            <div className="pt-1">
              <label className="block text-xs font-mono text-rm-muted uppercase tracking-widest mb-1">Marital Status</label>
              <select value={form.marital_status} onChange={e => upd('marital_status', e.target.value)} className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text bg-white">
                <option value="">Select…</option>
                <option>Not married</option>
                <option>Married</option>
                <option>Actually separated</option>
                <option>Legally divorced</option>
                <option>Living together legally</option>
                <option>Living together actually</option>
              </select>
            </div>
          </Card>

          {/* ── Partner & Family ── */}
          <Card className="space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">Partner & Family</div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Name Partner" value={form.name_partner} onChange={e => upd('name_partner', e.target.value)} />
              <Input label="Birth Date of Partner" value={form.birth_date_partner} onChange={e => upd('birth_date_partner', e.target.value)} placeholder="DD/MM/YY" />
              <Input label="Profession of Partner" value={form.profession_partner} onChange={e => upd('profession_partner', e.target.value)} />
            </div>
            <Input label="Kids (name & date of birth)" value={form.kids} onChange={e => upd('kids', e.target.value)} placeholder="e.g. Emma (12/04/2020)" />
            <Input label="Names of People Depending on You" value={form.dependants} onChange={e => upd('dependants', e.target.value)} />
          </Card>

          {/* ── Banking ── */}
          <Card className="space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">Banking</div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Bank Card Holder Name" value={form.bank_account_holder} onChange={e => upd('bank_account_holder', e.target.value)} />
              <Input label="Bank Account Number" value={form.bank_account_number} onChange={e => upd('bank_account_number', e.target.value)} placeholder="BEXX XXXX XXXX XXXX" />
              <Input label="BIC Code" value={form.bic_code} onChange={e => upd('bic_code', e.target.value)} />
            </div>
          </Card>

          {/* ── Work & Education ── */}
          <Card className="space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">Work & Education</div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Emergency Contact" value={form.emergency_contact} onChange={e => upd('emergency_contact', e.target.value)} placeholder="Name + phone number" />
              <Input label="Monizze Card?" value={form.monizze_card} onChange={e => upd('monizze_card', e.target.value)} placeholder="Yes / No" />
              <Input label="Home–Work km (single travel)" value={form.home_work_km} onChange={e => upd('home_work_km', e.target.value)} placeholder="e.g. 12" />
              <Input label="Study Certificate (highest degree)" value={form.study_certificate} onChange={e => upd('study_certificate', e.target.value)} />
              <Input label="Date Finished School (DD/MM/YY)" value={form.date_finished_school} onChange={e => upd('date_finished_school', e.target.value)} />
            </div>
          </Card>

          {/* ── Introduction ── */}
          <Card className="space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">Introduction</div>
            <div>
              <label className="block text-xs font-mono text-rm-muted uppercase tracking-widest mb-1">Introduce Yourself to New Colleagues</label>
              <textarea rows={3} value={form.introduce_yourself} onChange={e => upd('introduce_yourself', e.target.value)} placeholder="Things you want to share in a fluent text or through bullet points…" className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text resize-none placeholder:text-rm-muted" />
            </div>
          </Card>

          {error && !selectedCandidate && <p className="text-rm-pink text-xs font-mono flex items-center gap-1"><AlertCircle size={11} />{error}</p>}

          <div className="flex gap-2 pb-6">
            <Button variant="primary" onClick={submit} disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : 'Create & Start Onboarding'}
            </Button>
          </div>
        </div>
      )}

      {error && !showForm && (
        <p className="text-rm-pink text-xs font-mono flex items-center gap-1"><AlertCircle size={11} />{error}</p>
      )}
    </div>
  );
}
