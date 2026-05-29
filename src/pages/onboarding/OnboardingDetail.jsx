import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { DeptStatusDot } from '../../components/DeptStatusDot';
import { useUser } from '../../context/UserContext';
import { AlertCircle, Loader2, Check, ChevronLeft } from 'lucide-react';

const DEPTS = [
  { key: 'PERSONAL', label: 'Personal Data', alwaysOpen: true },
  { key: 'HRM',      label: 'HRM' },
  { key: 'HR_BP',    label: 'HR BP' },
  { key: 'HR_LD',    label: 'HR L&D' },
  { key: 'HR_FLEET', label: 'HR Fleet' },
  { key: 'IT',       label: 'IT' },
  { key: 'MARKETING',  label: 'Marketing' },
  { key: 'PURCHASING', label: 'Purchasing' },
  { key: 'OWN_DEPT',   label: 'Own Dept' },
  { key: 'FINANCE',    label: 'Finance' },
  { key: 'SALES',      label: 'Sales' },
];

const PERSONAL_SECTIONS = [
  {
    title: 'Personal',
    fields: [
      { key: 'name_surname',       label: 'Name & Surname' },
      { key: 'street_number',      label: 'Street & Number' },
      { key: 'postal_number',      label: 'Postal Number & Residence' },
      { key: 'telephone_number',   label: 'Telephone Number' },
      { key: 'cell_phone',         label: 'Cell Phone' },
      { key: 'private_email',      label: 'Private Email' },
      { key: 'date_of_birth',      label: 'Date of Birth (DD/MM/YY)' },
      { key: 'birthplace',         label: 'Birthplace' },
      { key: 'marital_status',     label: 'Marital Status' },
      { key: 'nationality',        label: 'Nationality' },
      { key: 'passport_ni_number', label: 'Passport / NI Number' },
    ]
  },
  {
    title: 'Partner & Family',
    fields: [
      { key: 'name_partner',         label: 'Name Partner' },
      { key: 'birth_date_partner',   label: 'Birth Date of Partner' },
      { key: 'profession_partner',   label: 'Profession of Partner' },
      { key: 'kids',                 label: 'Kids (name & date of birth)' },
      { key: 'dependants',           label: 'Names of People Depending on You' },
    ]
  },
  {
    title: 'Banking',
    fields: [
      { key: 'bank_account_holder', label: 'Bank Card Holder Name' },
      { key: 'bank_account_number', label: 'Bank Account Number' },
      { key: 'bic_code',            label: 'BIC Code' },
    ]
  },
  {
    title: 'Work & Education',
    fields: [
      { key: 'emergency_contact',     label: 'Emergency Contact' },
      { key: 'monizze_card',          label: 'Monizze Card?' },
      { key: 'home_work_km',          label: 'Home–Work km (single travel)' },
      { key: 'study_certificate',     label: 'Study Certificate (highest degree)' },
      { key: 'date_finished_school',  label: 'Date Finished School (DD/MM/YY)' },
    ]
  },
  {
    title: 'Introduction',
    fields: [
      { key: 'introduce_yourself', label: 'Introduce Yourself to New Colleagues', multiline: true },
    ]
  },
];

function JsonForm({ data = {}, onChange, disabled }) {
  const [localData, setLocalData] = useState(data);

  useEffect(() => { setLocalData(data); }, [JSON.stringify(data)]);

  const upd = (k, v) => {
    const next = { ...localData, [k]: v };
    setLocalData(next);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {Object.entries(localData).map(([k, v]) => (
        <div key={k} className="flex gap-2 items-center">
          <span className="text-rm-muted text-xs font-mono w-32 flex-shrink-0">{k}</span>
          <input
            value={v ?? ''}
            onChange={e => upd(k, e.target.value)}
            disabled={disabled}
            className="flex-1 text-sm border border-rm-border rounded-rm px-3 py-1.5 focus:outline-none focus:border-rm-purple text-rm-text placeholder:text-rm-muted disabled:opacity-50 disabled:bg-rm-surface"
          />
          <button onClick={() => { const n = { ...localData }; delete n[k]; setLocalData(n); onChange(n); }} disabled={disabled} className="text-rm-muted hover:text-rm-pink text-xs disabled:hidden">✕</button>
        </div>
      ))}
      {!disabled && (
        <button
          onClick={() => upd(`field_${Object.keys(localData).length + 1}`, '')}
          className="text-xs font-mono text-rm-purple hover:underline"
        >
          + add field
        </button>
      )}
    </div>
  );
}

export function OnboardingDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useUser();

  const [submission, setSubmission] = useState(null);
  const [activeTab, setActiveTab] = useState(searchParams.get('dept') || 'PERSONAL');
  const [localData, setLocalData] = useState({});
  const [saving, setSaving] = useState({});
  const [saved, setSaved] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/onboarding/${id}`).then(s => {
      setSubmission(s);
      const init = {};
      s.formData.forEach(f => { init[f.department] = f.data ?? {}; });
      init['PERSONAL'] = s.personalData ?? {};
      setLocalData(init);
    }).catch(e => setError(e.message));
  }, [id]);

  const hrmCompleted = submission?.formData?.find(f => f.department === 'HRM')?.status === 'COMPLETED';

  const getDeptRow = (deptKey) => submission?.formData?.find(f => f.department === deptKey);

  const isTabEnabled = (deptKey) => {
    if (deptKey === 'PERSONAL' || deptKey === 'HRM') return true;
    return hrmCompleted;
  };

  const save = async (deptKey, newStatus) => {
    setSaving(p => ({ ...p, [deptKey]: true }));
    setError('');
    try {
      if (deptKey === 'PERSONAL') {
        await api.patch(`/onboarding/${id}/personal`, { personalData: localData['PERSONAL'] });
      } else {
        await api.patch(`/onboarding/${id}/dept/${deptKey}`, {
          data: localData[deptKey],
          ...(newStatus && { status: newStatus }),
        });
      }
      // Refresh
      const s = await api.get(`/onboarding/${id}`);
      setSubmission(s);
      setSaved(p => ({ ...p, [deptKey]: true }));
      setTimeout(() => setSaved(p => ({ ...p, [deptKey]: false })), 2000);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(p => ({ ...p, [deptKey]: false }));
    }
  };

  if (!submission) {
    return (
      <div className="flex items-center justify-center py-20">
        {error ? <p className="text-rm-pink text-sm">{error}</p> : <Loader2 size={24} className="animate-spin text-rm-muted" />}
      </div>
    );
  }

  const activeDept = DEPTS.find(d => d.key === activeTab);
  const deptRow = activeTab !== 'PERSONAL' ? getDeptRow(activeTab) : null;
  const tabDisabled = !isTabEnabled(activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button onClick={() => navigate('/onboarding')} className="flex items-center gap-1 text-rm-muted text-xs font-mono hover:text-rm-purple mb-3">
          <ChevronLeft size={12} />Back to list
        </button>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Onboarding</div>
            <h1 className="text-3xl font-bold text-rm-text">{submission.fullName}</h1>
            {submission.designation && <p className="text-rm-muted text-sm mt-0.5">{submission.designation}</p>}
          </div>
          <span className={`text-xs font-mono px-3 py-1 rounded border ${
            submission.status === 'COMPLETED'
              ? 'border-rm-teal text-rm-teal bg-rm-tealLt'
              : 'border-amber-400 text-amber-600 bg-amber-50'
          }`}>
            {submission.status === 'COMPLETED' ? 'Completed' : 'In Progress'}
          </span>
        </div>
        <div className="text-rm-muted text-xs font-mono mt-1">{submission.email}</div>
      </div>

      {/* Dept tabs */}
      <div className="flex flex-wrap gap-1 border-b border-rm-border pb-1">
        {DEPTS.map(({ key, label }) => {
          const row = key !== 'PERSONAL' ? getDeptRow(key) : null;
          const enabled = isTabEnabled(key);
          return (
            <button
              key={key}
              onClick={() => enabled && setActiveTab(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-rm text-xs font-mono transition-colors border
                ${!enabled ? 'opacity-40 cursor-not-allowed border-transparent text-rm-muted' :
                  activeTab === key ? 'bg-rm-purple text-white border-rm-purple' :
                  'border-rm-border text-rm-muted hover:border-rm-purple hover:text-rm-purple'
                }`}
            >
              {row && <DeptStatusDot status={row.status} size="sm" />}
              {label}
            </button>
          );
        })}
      </div>

      {!hrmCompleted && activeTab !== 'PERSONAL' && activeTab !== 'HRM' && (
        <div className="bg-rm-purpleLt border border-rm-purple rounded-rm px-4 py-3 text-rm-purple text-sm">
          ⏳ Waiting for HRM to complete their section before other departments can proceed.
        </div>
      )}

      {/* Tab content */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-rm-text">{activeDept?.label}</span>
            {deptRow && <DeptStatusDot status={deptRow.status} size="md" />}
          </div>
          {deptRow && (
            <div className="flex gap-2">
              {deptRow.status !== 'NOT_NEEDED' && (
                <button
                  onClick={() => save(activeTab, deptRow.status === 'NOT_NEEDED' ? 'NOT_STARTED' : 'NOT_NEEDED')}
                  className="text-xs font-mono text-rm-muted hover:text-rm-text border border-rm-border px-2 py-1 rounded-rm hover:border-rm-text transition-colors"
                >
                  {deptRow.status === 'NOT_NEEDED' ? 'Mark needed' : 'Not needed'}
                </button>
              )}
            </div>
          )}
        </div>

        {activeTab === 'PERSONAL' ? (
          <div className="space-y-6">
            {PERSONAL_SECTIONS.map(({ title, fields }) => (
              <div key={title}>
                <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted mb-3 pb-1 border-b border-rm-border">{title}</div>
                <div className="space-y-3">
                  {fields.map(({ key, label, multiline }) => (
                    multiline ? (
                      <div key={key}>
                        <label className="block text-xs font-mono text-rm-muted uppercase tracking-widest mb-1">{label}</label>
                        <textarea
                          rows={3}
                          value={localData['PERSONAL']?.[key] ?? ''}
                          onChange={e => setLocalData(p => ({ ...p, PERSONAL: { ...(p.PERSONAL ?? {}), [key]: e.target.value } }))}
                          className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text resize-none"
                        />
                      </div>
                    ) : (
                      <Input
                        key={key}
                        label={label}
                        value={localData['PERSONAL']?.[key] ?? ''}
                        onChange={e => setLocalData(p => ({ ...p, PERSONAL: { ...(p.PERSONAL ?? {}), [key]: e.target.value } }))}
                      />
                    )
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <JsonForm
            data={localData[activeTab] ?? {}}
            onChange={v => setLocalData(p => ({ ...p, [activeTab]: v }))}
            disabled={tabDisabled}
          />
        )}

        {error && <p className="text-rm-pink text-xs font-mono flex items-center gap-1"><AlertCircle size={11} />{error}</p>}

        {!tabDisabled && (
          <div className="flex gap-2 pt-2 border-t border-rm-border">
            <Button
              variant={saved[activeTab] ? 'secondary' : 'primary'}
              onClick={() => save(activeTab)}
              disabled={saving[activeTab]}
            >
              {saving[activeTab] ? <Loader2 size={14} className="animate-spin" /> :
                saved[activeTab] ? <><Check size={14} />Saved</> : 'Save'}
            </Button>
            {deptRow && deptRow.status !== 'COMPLETED' && (
              <Button
                variant="secondary"
                onClick={() => save(activeTab, 'COMPLETED')}
                disabled={saving[activeTab]}
                className="border-rm-teal text-rm-teal hover:bg-rm-tealLt"
              >
                Mark Completed
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
