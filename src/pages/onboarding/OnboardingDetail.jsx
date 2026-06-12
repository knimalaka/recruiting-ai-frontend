import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { DeptStatusDot } from '../../components/DeptStatusDot';
import { EmailComposeModal } from '../../components/EmailComposeModal';
import { GenerateDocumentModal } from '../../components/GenerateDocumentModal';
import { useUser } from '../../context/UserContext';
import { AlertCircle, Loader2, Check, ChevronLeft, Calendar, Mail, Send, X, FileText, Upload, ExternalLink } from 'lucide-react';

const DEPT_TABS = [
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

const DATA_TABS = [
  { key: 'PERSONAL',      label: 'Personal Data' },
  { key: 'INFO_IT',       label: 'Info IT' },
  { key: 'INFO_MARKETING', label: 'Info Marketing' },
  { key: 'DOCUMENTS',     label: 'Documents' },
];

const INFO_IT_SECTIONS = [
  {
    key: 'personal',
    title: 'Personal Data',
    hasRemarks: true,
    topics: [
      { key: 'name',           label: 'Name',                  autoFill: (s, pd) => pd.name_surname || '' },
      { key: 'start_date',     label: 'Start Date',            autoFill: (s) => s.startDate ? s.startDate.slice(0, 10) : '', type: 'date' },
      { key: 'email',          label: 'Email address',         autoFill: (s) => s.email || '' },
      { key: 'job_title',      label: 'Job Title',             autoFill: (s) => s.designation || '' },
      { key: 'department',     label: 'Department' },
      { key: 'manager',        label: 'Manager' },
      { key: 'office',         label: 'Office' },
      { key: 'internal_phone', label: 'Internal phone number' },
      { key: 'cell_phone',     label: 'Cell phone',            autoFill: (s, pd) => pd.cell_phone || '' },
    ],
  },
  {
    key: 'material',
    title: 'Material',
    hasRemarks: true,
    topics: [
      { key: 'laptop',          label: 'Laptop' },
      { key: 'screen',          label: 'Screen' },
      { key: 'keyboard',        label: 'Keyboard' },
      { key: 'mouse',           label: 'Mouse' },
      { key: 'docking_station', label: 'Docking station' },
      { key: 'headphone',       label: 'Headphone' },
    ],
  },
  {
    key: 'access',
    title: 'Access to',
    hasRemarks: true,
    topics: [
      { key: 'group_moen',  label: 'Group Moen' },
      { key: 'teams',       label: 'Teams',       defaultInfo: 'The Cortesiens\nL&D/Corporate communications' },
      { key: 'home_office', label: 'Home Office', defaultInfo: 'Forticlient\nVPN/citrix' },
      { key: 'access_to',   label: 'Access to',   defaultInfo: 'Fileserver\nBI Tool\nLean\nSAP\nBright\nBpost' },
      { key: 'printer',     label: 'Printer',     defaultInfo: 'location' },
    ],
  },
];

const INFO_MARKETING_SECTIONS = [
  {
    key: 'email_sig',
    title: 'Email Signature',
    hasRemarks: false,
    topics: [
      { key: 'name',            label: 'Name',            autoFill: (s, pd) => pd.name_surname || '' },
      { key: 'job_title',       label: 'Job Title',       autoFill: (s) => s.designation || '' },
      { key: 'email',           label: 'Email address',   autoFill: (s) => s.email || '' },
      { key: 'company_address', label: 'Company Address' },
      { key: 'phone_nr',        label: 'Phone nr',        autoFill: (s, pd) => pd.telephone_number || '' },
      { key: 'mobile_nr',       label: 'Mobile nr',       autoFill: (s, pd) => pd.cell_phone || '' },
    ],
  },
  {
    key: 'other',
    title: 'Other',
    hasRemarks: false,
    topics: [
      { key: 'business_card', label: 'Business Card' },
      { key: 'goody_bag',     label: 'Goody bag' },
    ],
  },
];

function buildInfoDefaults(sections, submission) {
  const pd = submission.personalData ?? {};
  const defaults = {};
  sections.forEach(section => {
    section.topics.forEach(topic => {
      defaults[`${topic.key}_info`] = topic.autoFill ? topic.autoFill(submission, pd) : (topic.defaultInfo ?? '');
      if (section.hasRemarks) defaults[`${topic.key}_remarks`] = '';
      defaults[`${topic.key}_deadline`] = '';
    });
  });
  return defaults;
}

const INPUT_CLS = 'w-full text-xs border border-rm-border rounded-rm px-2 py-1.5 focus:outline-none focus:border-rm-purple text-rm-text bg-white disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-rm-surface';

function InfoForm({ tabKey, sections, localData, setLocalData, disabled }) {
  const val = (key) => localData[tabKey]?.[key] ?? '';
  const upd = (key, v) => setLocalData(p => ({ ...p, [tabKey]: { ...(p[tabKey] ?? {}), [key]: v } }));
  const hasRemarks = sections[0]?.hasRemarks;

  return (
    <div className="space-y-4">
      {sections.map(section => (
        <Card key={section.key} className="space-y-2 p-4">
          <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border mb-2">{section.title}</div>
          {/* Header */}
          <div className={`grid gap-2 text-[9px] font-mono uppercase tracking-widest text-rm-muted ${hasRemarks ? 'grid-cols-[2fr_3fr_2fr_1.5fr]' : 'grid-cols-[2fr_3fr_1.5fr]'}`}>
            <span>Topic</span><span>Info</span>
            {hasRemarks && <span>Remarks</span>}
            <span>Deadline</span>
          </div>
          {section.topics.map(topic => (
            <div key={topic.key} className={`grid gap-2 items-start ${hasRemarks ? 'grid-cols-[2fr_3fr_2fr_1.5fr]' : 'grid-cols-[2fr_3fr_1.5fr]'}`}>
              <span className="text-xs text-rm-text py-1.5">{topic.label}</span>
              {(topic.defaultInfo ?? '').includes('\n') ? (
                <textarea
                  rows={Math.min((topic.defaultInfo ?? '').split('\n').length + 1, 5)}
                  value={val(`${topic.key}_info`)}
                  onChange={e => upd(`${topic.key}_info`, e.target.value)}
                  disabled={disabled}
                  className={`${INPUT_CLS} resize-none`}
                />
              ) : (
                <input
                  type={topic.type === 'date' ? 'date' : 'text'}
                  value={val(`${topic.key}_info`)}
                  onChange={e => upd(`${topic.key}_info`, e.target.value)}
                  disabled={disabled}
                  className={INPUT_CLS}
                />
              )}
              {hasRemarks && (
                <input value={val(`${topic.key}_remarks`)} onChange={e => upd(`${topic.key}_remarks`, e.target.value)} disabled={disabled} className={INPUT_CLS} />
              )}
              <input type="date" value={val(`${topic.key}_deadline`)} onChange={e => upd(`${topic.key}_deadline`, e.target.value)} disabled={disabled} className={INPUT_CLS} />
            </div>
          ))}
        </Card>
      ))}
    </div>
  );
}

const PERSONAL_SECTIONS = [
  {
    title: 'Personal',
    fields: [
      { key: 'name_surname',       label: 'Name & Surname' },
      { key: 'street_number',      label: 'Street & Number' },
      { key: 'postal_number',      label: 'Postal Number & Residence' },
      { key: 'telephone_number',   label: 'Telephone Number' },
      { key: 'private_email',      label: 'Private Email' },
      { key: 'work_email',         label: 'Work Email' },
      { key: 'cell_phone',         label: 'Cell Phone' },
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

// ── Pre-boarding task config (from Employee career path.xlsx → 1.PRE) ──────────
const DEPT_TASKS = {
  HRM: [
    { topic: 'Job description', items: ['Challenge role with the Manager', 'Job description', 'Lay out job description by Marketing', 'Job posting internally'] },
    { topic: 'Way of advertising', items: ['LinkedIn', 'Recruitment agency'] },
    { topic: 'R&S', items: ['Information - agreements and fee', 'Determine process', 'Assessment'] },
    { topic: 'Job offer', items: ['Job offer and approval', 'Mail job offer to the candidate', 'If candidate agrees - approval by mail'] },
    { topic: 'Contract', items: ['Prepare contract for signing'] },
    { topic: 'Signing contract', items: ['Sign contract'] },
    { topic: 'Communication from Management', items: ['Communication from Management'] },
    { topic: 'Meeting room', items: ['Fixing meeting room for onboarding'] },
    { topic: 'Organigram', items: ['Adapt organigram'] },
    { topic: 'Lobbipad', items: ['Lobbipad setup'] },
  ],
  HR_BP: [
    { topic: 'Expert Salary', items: ['Personnel data and dimona'] },
    { topic: 'ESS', items: ['Make up team and counters'] },
    { topic: 'Axa', items: ['Declaration insurance retirement'] },
    { topic: 'DKV', items: ['Declaration hospitalisation', 'Official paperwork'] },
    { topic: 'MC', items: ['Declaration MC card'] },
    { topic: 'Power BI', items: ['Add new employee'] },
    { topic: 'Policy', items: ['Cell Phone', 'Car'] },
    { topic: 'Prepare documents day 1', items: ['Employment regulations', 'Onboarding information', 'Organigram', 'Leave-calendar'] },
  ],
  HR_LD: [
    { topic: 'Training', items: ['HR documents — where to find documents on Teams', 'Training ESS', 'Visit factory', 'Introduction interviews', 'Training traject Year 1 (see POP)'] },
  ],
  HR_FLEET: [
    { topic: 'Car choice', items: ['Pool car to start with', 'Rental car at Top Motors', 'Takeover car of a colleague'] },
    { topic: 'Policy', items: ['Information to employee', 'Sign contract'] },
    { topic: 'Fuel card', items: ['Order card at Caps'] },
    { topic: 'Charge pass', items: ['Make up account on EDI'] },
    { topic: 'Admin', items: ['Fill in all car info — info to Payroll and Finance'] },
  ],
  IT: [
    { topic: 'Collect internal data', items: ['Collect internal data (see template)'] },
    { topic: 'Upload data', items: ['Upload data in 4me'] },
    { topic: 'Hardware', items: ['Make up desk for new employee', 'Laptop', 'Screen', 'Keyboard', 'Mouse', 'Docking station', 'Headphone'] },
    { topic: 'Access', items: ['AD account / email address', 'Teams — The Cortesiens', 'Home office / FortiClient / VPN', 'Fileserver', 'BI Tool', 'Lean', 'SAP', 'Bright', 'Bpost'] },
    { topic: 'Printer', items: ['Printer location shared'] },
  ],
  MARKETING: [
    { topic: 'Email signature', items: ['Collect data (see template)', 'Name', 'Job title', 'Email address', 'Company address', 'Phone nr', 'Mobile nr'] },
    { topic: 'Business card', items: ['Business card (if necessary)'] },
    { topic: 'Goody bag', items: ['Goody bag prepared'] },
  ],
  PURCHASING: [
    { topic: 'Cell phone subscription', items: ['Transfer number', 'Parking app'] },
    { topic: 'Cell phone', items: ['Purchase chosen cell phone', 'Inform HR — personal contribution'] },
  ],
  OWN_DEPT: [
    { topic: 'Desk', items: ['Clean desk area', 'Put paper and markers', 'Welcome sign'] },
  ],
  FINANCE: [
    { topic: 'VISA', items: ['Get information of employee', 'ID and domiciliation document'] },
    { topic: 'Isabel', items: ['Grant access'] },
  ],
  SALES: [
    { topic: 'Garage box', items: ['Determine location', 'Contract', 'Assurance'] },
    { topic: 'BI Tool', items: ['Determine initials with Finance', 'Prepare new routes'] },
  ],
};

// Generate a stable key from a task label
const taskKey = label => label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

// Build default data object (all tasks unchecked) for a dept
function defaultDeptData(dept) {
  const groups = DEPT_TASKS[dept] ?? [];
  const data = {};
  groups.forEach(({ items }) => items.forEach(item => { data[taskKey(item)] = false; }));
  return data;
}

function DatePickerPopup({ value, onConfirm, onClose }) {
  const ref = useRef(null);
  const [date, setDate] = useState(value || new Date().toISOString().slice(0, 10));

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
      <div ref={ref} className="bg-white border border-rm-border rounded-rm shadow-lg p-4 space-y-3 min-w-[220px]">
        <div className="flex items-center gap-2 text-rm-text font-semibold text-sm">
          <Calendar size={14} className="text-rm-purple" />
          Completed date
        </div>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text"
          autoFocus
        />
        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="text-xs font-mono text-rm-muted hover:text-rm-text border border-rm-border px-3 py-1.5 rounded-rm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(date)}
            disabled={!date}
            className="text-xs font-mono bg-rm-teal text-rm-black px-3 py-1.5 rounded-rm hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

function TaskChecklist({ dept, data = {}, onChange, disabled }) {
  const groups = DEPT_TASKS[dept] ?? [];
  if (!groups.length) return <p className="text-rm-muted text-sm">No pre-boarding tasks defined for this department.</p>;

  const [picker, setPicker] = useState(null); // { key, existingDate } | null

  const dateKey = key => `${key}__date`;

  const handleCheckClick = (key, checked) => {
    if (disabled) return;
    if (checked) {
      // Uncheck: clear task + date immediately, no popup
      onChange({ ...data, [key]: false, [dateKey(key)]: undefined });
    } else {
      // Check: open date picker
      setPicker({ key, existingDate: data[dateKey(key)] || '' });
    }
  };

  const handleDateConfirm = (date) => {
    const { key } = picker;
    onChange({ ...data, [key]: true, [dateKey(key)]: date });
    setPicker(null);
  };

  const handleDateEdit = (key) => {
    if (disabled) return;
    setPicker({ key, existingDate: data[dateKey(key)] || '' });
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };

  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const done  = groups.reduce((n, g) => n + g.items.filter(i => !!data[taskKey(i)]).length, 0);

  return (
    <>
      {picker && (
        <DatePickerPopup
          value={picker.existingDate}
          onConfirm={handleDateConfirm}
          onClose={() => setPicker(null)}
        />
      )}

      <div className="space-y-5">
        {/* Progress bar */}
        <div>
          <div className="flex justify-between text-xs font-mono text-rm-muted mb-1">
            <span>Progress</span>
            <span>{done}/{total} tasks</span>
          </div>
          <div className="h-1.5 bg-rm-border rounded-full overflow-hidden">
            <div
              className="h-full bg-rm-teal rounded-full transition-all"
              style={{ width: total ? `${(done / total) * 100}%` : '0%' }}
            />
          </div>
        </div>

        {/* Task groups */}
        {groups.map(({ topic, items }) => (
          <div key={topic}>
            <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted mb-2 pb-1 border-b border-rm-border">{topic}</div>
            <div className="space-y-1.5">
              {items.map(item => {
                const key = taskKey(item);
                const checked = !!data[key];
                const completedDate = data[dateKey(key)];
                return (
                  <div
                    key={key}
                    className={`flex items-center gap-3 px-3 py-2 rounded-rm transition-colors ${
                      disabled ? 'opacity-60' :
                      checked ? 'bg-rm-tealLt' : 'hover:bg-rm-surface2'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleCheckClick(key, checked)}
                      className={`w-4 h-4 rounded flex-shrink-0 border-2 flex items-center justify-center transition-colors ${
                        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                      } ${checked ? 'bg-rm-teal border-rm-teal' : 'border-rm-borderMd bg-white'}`}
                    >
                      {checked && <Check size={10} className="text-rm-black" strokeWidth={3} />}
                    </button>
                    <span className={`text-sm flex-1 ${checked ? 'line-through text-rm-muted' : 'text-rm-text'}`}>
                      {item}
                    </span>
                    {checked && completedDate && (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => handleDateEdit(key)}
                        className={`text-xs font-mono text-rm-muted shrink-0 ${disabled ? 'cursor-not-allowed' : 'hover:underline cursor-pointer'}`}
                        title="Click to change date"
                      >
                        ({formatDate(completedDate)})
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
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

  // HRM extras state
  const [emailSending, setEmailSending] = useState(''); // '' | 'welcome' | 'job-offer' | contactId
  const [emailStatus, setEmailStatus] = useState({}); // key -> 'sent'|'error'
  const [deptContacts, setDeptContacts] = useState([]);
  const [welcomeEmailTo, setWelcomeEmailTo] = useState('');
  const [jobOfferEmail, setJobOfferEmail] = useState('');
  const [selectedDepts, setSelectedDepts] = useState([]);

  // Email compose + documents state
  const [composeModal, setComposeModal] = useState(null); // null | 'welcome' | 'job-offer' | 'dept-batch'
  const [generateDoc, setGenerateDoc] = useState(null);   // null | 'JOB_OFFER' | 'CONTRACT'
  const [documents, setDocuments] = useState([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const docFileRef = useRef(null);

  const refreshDocuments = () =>
    api.get(`/onboarding/${id}/documents`).then(setDocuments).catch(() => {});

  useEffect(() => { refreshDocuments(); }, [id]);

  useEffect(() => {
    api.get(`/onboarding/${id}`).then(s => {
      setSubmission(s);
      const init = {};
      s.formData.forEach(f => {
        const defaults = defaultDeptData(f.department);
        init[f.department] = { ...defaults, ...(f.data ?? {}) };
      });
      const pd = s.personalData ?? {};
      init['PERSONAL'] = { ...pd, work_email: s.email || pd.work_email || '' };

      // Auto-fill Info IT — use saved data if exists, otherwise seed from personal data.
      // The work email is always synced from the submission.
      const itDefaults = buildInfoDefaults(INFO_IT_SECTIONS, s);
      init['INFO_IT'] = { ...itDefaults, ...(s.infoIT ?? {}), email_info: s.email || s.infoIT?.email_info || '' };

      const mktgDefaults = buildInfoDefaults(INFO_MARKETING_SECTIONS, s);
      init['INFO_MARKETING'] = { ...mktgDefaults, ...(s.infoMarketing ?? {}), email_info: s.email || s.infoMarketing?.email_info || '' };

      setLocalData(init);
      setWelcomeEmailTo(s.email ?? '');
      // Pre-select departments that are "needed" (not NOT_NEEDED); HRM is the
      // sender so it is never notified
      const neededDepts = s.formData
        .filter(f => f.status !== 'NOT_NEEDED' && f.department !== 'HRM')
        .map(f => f.department);
      setSelectedDepts(neededDepts);
    }).catch(e => setError(e.message));
  }, [id]);

  useEffect(() => {
    api.get('/dept-contacts').then(setDeptContacts).catch(() => {});
  }, []);

  const refreshSubmission = async () => {
    const s = await api.get(`/onboarding/${id}`);
    setSubmission(s);
  };

  // Send the (edited) dept notification to every selected contact, then mark
  // unselected depts as NOT_NEEDED. Called by the compose modal's onSend.
  const sendDeptNotifications = async ({ subject, bodyText, attachmentIds }) => {
    const contacts = deptContacts.filter(c => selectedDepts.includes(c.department));
    for (const c of contacts) {
      const deptLabel = DEPT_TABS.find(d => d.key === c.department)?.label ?? c.department;
      setEmailSending(c.id);
      try {
        await api.post(`/onboarding/${id}/send-dept-notification`, {
          contactId: c.id, deptLabel, subject, bodyText, attachmentIds,
        });
        setEmailStatus(p => ({ ...p, [c.id]: 'sent' }));
      } finally {
        setEmailSending('');
      }
    }
    const deptKeysWithContacts = [...new Set(deptContacts.map(c => c.department))];
    const toMarkNotNeeded = deptKeysWithContacts.filter(
      dk => !selectedDepts.includes(dk) && getDeptRow(dk)?.status !== 'NOT_NEEDED'
    );
    for (const dk of toMarkNotNeeded) {
      await save(dk, 'NOT_NEEDED');
    }
  };

  const hrmCompleted = submission?.formData?.find(f => f.department === 'HRM')?.status === 'COMPLETED';

  const getDeptRow = (deptKey) => submission?.formData?.find(f => f.department === deptKey);

  const itNotNeeded  = getDeptRow('IT')?.status === 'NOT_NEEDED';
  const mktgNotNeeded = getDeptRow('MARKETING')?.status === 'NOT_NEEDED';

  const isTabEnabled = (tabKey) => {
    if (tabKey === 'PERSONAL' || tabKey === 'HRM' || tabKey === 'DOCUMENTS') return true;
    if (tabKey === 'INFO_IT') return !itNotNeeded;
    if (tabKey === 'INFO_MARKETING') return !mktgNotNeeded;
    return hrmCompleted;
  };

  const uploadDocument = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { setError('Only PDF files are supported'); return; }
    setUploadingDoc(true);
    setError('');
    try {
      const contentBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      await api.post(`/onboarding/${id}/documents`, { fileName: file.name, contentBase64 });
      await refreshDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingDoc(false);
      if (docFileRef.current) docFileRef.current.value = '';
    }
  };

  const save = async (deptKey, newStatus, dataOverride) => {
    setSaving(p => ({ ...p, [deptKey]: true }));
    setError('');
    try {
      if (deptKey === 'PERSONAL') {
        await api.patch(`/onboarding/${id}/personal`, { personalData: localData['PERSONAL'] });
      } else if (deptKey === 'INFO_IT') {
        await api.patch(`/onboarding/${id}/info-it`, { infoIT: dataOverride ?? localData['INFO_IT'] });
      } else if (deptKey === 'INFO_MARKETING') {
        await api.patch(`/onboarding/${id}/info-marketing`, { infoMarketing: dataOverride ?? localData['INFO_MARKETING'] });
      } else {
        await api.patch(`/onboarding/${id}/dept/${deptKey}`, {
          data: dataOverride ?? localData[deptKey],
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

  const isDataTab = DATA_TABS.some(t => t.key === activeTab);
  const activeDept = DEPT_TABS.find(d => d.key === activeTab);
  const deptRow = !isDataTab ? getDeptRow(activeTab) : null;
  const tabDisabled = !isTabEnabled(activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button onClick={() => navigate('/onboarding/dashboard')} className="flex items-center gap-1 text-rm-muted text-xs font-mono hover:text-rm-purple mb-3">
          <ChevronLeft size={12} />Back to list
        </button>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-rm-purple font-sans text-xs uppercase tracking-widest mb-1">Onboarding</div>
            <h1 className="text-3xl font-bold text-rm-text">
              {submission.fullName || <span className="italic text-rm-muted font-normal">No name yet</span>}
            </h1>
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

      {/* Two-row tab bar */}
      <div className="space-y-1">
        {/* Row 1: Departments */}
        <div className="flex flex-wrap gap-1 border-b border-rm-border pb-3">
          <span className="text-[9px] font-mono uppercase tracking-widest text-rm-muted self-center pr-1">Departments</span>
          {DEPT_TABS.map(({ key, label }) => {
            const row = getDeptRow(key);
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
        {/* Row 2: Data forms */}
        <div className="flex flex-wrap gap-1 pt-2">
          <span className="text-[9px] font-mono uppercase tracking-widest text-rm-muted self-center pr-1">Data Forms</span>
          {DATA_TABS.map(({ key, label }) => {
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
                {label}
                {key === 'INFO_IT' && itNotNeeded && <span className="text-[9px] opacity-60 ml-1">disabled</span>}
                {key === 'INFO_MARKETING' && mktgNotNeeded && <span className="text-[9px] opacity-60 ml-1">disabled</span>}
              </button>
            );
          })}
        </div>
      </div>

      {!hrmCompleted && !isDataTab && activeTab !== 'HRM' && (
        <div className="bg-rm-purpleLt border border-rm-purple rounded-rm px-4 py-3 text-rm-purple text-sm">
          ⏳ Waiting for HRM to complete their section before other departments can proceed.
        </div>
      )}

      {/* Tab content */}
      {activeTab === 'PERSONAL' ? (
        <div className="space-y-4">
          {PERSONAL_SECTIONS.map(({ title, fields }) => (
            <Card key={title} className="space-y-3">
              <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">{title}</div>
              <div className={`grid gap-3 ${fields.length > 1 ? 'grid-cols-2' : ''}`}>
                {fields.map(({ key, label, multiline }) => (
                  multiline ? (
                    <div key={key} className="col-span-2">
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
            </Card>
          ))}
          {error && <p className="text-rm-pink text-xs font-mono flex items-center gap-1"><AlertCircle size={11} />{error}</p>}
          {!tabDisabled && (
            <div className="flex gap-2 pb-2">
              <Button variant={saved[activeTab] ? 'secondary' : 'primary'} onClick={() => save(activeTab)} disabled={saving[activeTab]}>
                {saving[activeTab] ? <Loader2 size={14} className="animate-spin" /> : saved[activeTab] ? <><Check size={14} />Saved</> : 'Save'}
              </Button>
            </div>
          )}
        </div>
      ) : activeTab === 'DOCUMENTS' ? (
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted">
                Documents ({documents.length})
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setGenerateDoc('JOB_OFFER')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-rm text-xs font-mono border border-rm-purple text-rm-purple hover:bg-rm-purpleLt transition-colors"
                >
                  <FileText size={12} />Generate Job Offer
                </button>
                <button
                  onClick={() => setGenerateDoc('CONTRACT')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-rm text-xs font-mono border border-rm-purple text-rm-purple hover:bg-rm-purpleLt transition-colors"
                >
                  <FileText size={12} />Generate Contract
                </button>
                <button
                  onClick={() => docFileRef.current?.click()}
                  disabled={uploadingDoc}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-rm text-xs font-mono border border-rm-teal text-rm-tealDk hover:bg-rm-tealLt transition-colors disabled:opacity-50"
                >
                  {uploadingDoc ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                  Upload PDF
                </button>
                <input ref={docFileRef} type="file" accept="application/pdf" className="hidden" onChange={uploadDocument} />
              </div>
            </div>

            {documents.length === 0 ? (
              <p className="text-rm-muted text-sm">
                No documents yet. Upload a PDF from your computer or generate a Job Offer / Contract — files are stored in the SharePoint onboarding library.
              </p>
            ) : (
              <div className="space-y-1.5">
                {documents.map(doc => (
                  <div key={doc.id} className="flex items-center gap-3 px-3 py-2.5 rounded-rm border border-rm-border hover:border-rm-purple transition-colors">
                    <FileText size={15} className="text-rm-purple flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-rm-text truncate">{doc.fileName}</div>
                      <div className="text-[10px] font-mono text-rm-muted">
                        {doc.docType !== 'OTHER' && <span className="uppercase">{doc.docType.replace('_', ' ')} · </span>}
                        {doc.source === 'GENERATED' ? 'Generated' : 'Uploaded'} · {new Date(doc.createdAt).toLocaleDateString()} · {doc.createdBy}
                        {doc.sizeBytes ? ` · ${Math.round(doc.sizeBytes / 1024)} KB` : ''}
                      </div>
                    </div>
                    {doc.webUrl && (
                      <a
                        href={doc.webUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-xs font-mono text-rm-purple hover:underline flex-shrink-0"
                      >
                        <ExternalLink size={11} />Open
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
            {error && <p className="text-rm-pink text-xs font-mono flex items-center gap-1"><AlertCircle size={11} />{error}</p>}
          </Card>
        </div>
      ) : activeTab === 'INFO_IT' || activeTab === 'INFO_MARKETING' ? (
        <div className="space-y-4">
          {tabDisabled && (
            <div className="bg-rm-surface border border-rm-border rounded-rm px-4 py-3 text-rm-muted text-sm">
              This form is disabled because the {activeTab === 'INFO_IT' ? 'IT' : 'Marketing'} department is marked as Not Needed.
            </div>
          )}
          <InfoForm
            tabKey={activeTab}
            sections={activeTab === 'INFO_IT' ? INFO_IT_SECTIONS : INFO_MARKETING_SECTIONS}
            localData={localData}
            setLocalData={setLocalData}
            disabled={tabDisabled}
          />
          {error && <p className="text-rm-pink text-xs font-mono flex items-center gap-1"><AlertCircle size={11} />{error}</p>}
          {!tabDisabled && (
            <div className="flex gap-2 pb-2">
              <Button variant={saved[activeTab] ? 'secondary' : 'primary'} onClick={() => save(activeTab)} disabled={saving[activeTab]}>
                {saving[activeTab] ? <Loader2 size={14} className="animate-spin" /> : saved[activeTab] ? <><Check size={14} />Saved</> : 'Save'}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* HRM: Welcome + Job Offer email actions */}
          {activeTab === 'HRM' && (
            <Card className="space-y-3">
              <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">Emails</div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => { setJobOfferEmail(localData['PERSONAL']?.private_email || ''); setComposeModal('job-offer'); }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-rm text-xs font-mono border transition-colors ${
                    submission.offerStatus
                      ? 'border-[#3E7C4F] text-[#3E7C4F] bg-[#3E7C4F]/10 hover:bg-[#3E7C4F]/20'
                      : 'border-rm-purple text-rm-purple hover:bg-rm-purpleLt'
                  }`}
                >
                  <Send size={12} />Job Offer Email
                  {submission.offerStatus && <Check size={12} strokeWidth={3} />}
                </button>
                <button
                  onClick={() => { setJobOfferEmail(localData['PERSONAL']?.private_email || ''); setComposeModal('contract'); }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-rm text-xs font-mono border transition-colors ${
                    submission.contractEmailSentAt
                      ? 'border-[#3E7C4F] text-[#3E7C4F] bg-[#3E7C4F]/10 hover:bg-[#3E7C4F]/20'
                      : 'border-rm-purple text-rm-purple hover:bg-rm-purpleLt'
                  }`}
                >
                  <FileText size={12} />Contract Email
                  {submission.contractEmailSentAt && <Check size={12} strokeWidth={3} />}
                </button>
                <button
                  onClick={() => setComposeModal('welcome')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-rm text-xs font-mono border transition-colors ${
                    submission.welcomeEmailSentAt
                      ? 'border-[#3E7C4F] text-[#3E7C4F] bg-[#3E7C4F]/10 hover:bg-[#3E7C4F]/20'
                      : 'border-rm-purple text-rm-purple hover:bg-rm-purpleLt'
                  }`}
                >
                  <Mail size={12} />Welcome Email
                  {submission.welcomeEmailSentAt && <Check size={12} strokeWidth={3} />}
                </button>
                {submission.offerStatus && (
                  <span className={`text-[10px] font-mono px-2 py-1 rounded border ml-auto ${
                    submission.offerStatus === 'ACCEPTED' ? 'border-[#3E7C4F] text-[#3E7C4F] bg-[#3E7C4F]/10' :
                    submission.offerStatus === 'REJECTED' ? 'border-rm-pink text-rm-pink bg-rm-pinkLt' :
                    'border-amber-400 text-amber-600 bg-amber-50'
                  }`}>
                    Offer {submission.offerStatus.toLowerCase()}
                    {submission.offerRespondedAt && ` · ${new Date(submission.offerRespondedAt).toLocaleDateString()}`}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-rm-muted">Both emails open in an editor first — adjust the text and attach PDFs before sending.</p>
            </Card>
          )}

          {/* Main dept card */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-rm-text">{activeDept?.label}</span>
                {deptRow && <DeptStatusDot status={deptRow.status} size="md" />}
              </div>
              {deptRow && activeTab !== 'HRM' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => save(activeTab, deptRow.status === 'NOT_NEEDED' ? 'NOT_STARTED' : 'NOT_NEEDED')}
                    className="text-xs font-mono text-rm-muted hover:text-rm-text border border-rm-border px-2 py-1 rounded-rm hover:border-rm-text transition-colors"
                  >
                    {deptRow.status === 'NOT_NEEDED' ? 'Mark needed' : 'Not needed'}
                  </button>
                </div>
              )}
            </div>

            <TaskChecklist
              dept={activeTab}
              data={localData[activeTab] ?? defaultDeptData(activeTab)}
              onChange={v => {
                setLocalData(p => ({ ...p, [activeTab]: v }));
                // Intercept job offer checkbox in HRM
                if (activeTab === 'HRM') {
                  const jobOfferKey = 'mail_job_offer_to_the_candidate';
                  const wasUnchecked = !localData[activeTab]?.[jobOfferKey];
                  if (wasUnchecked && v[jobOfferKey]) {
                    setJobOfferEmail(localData['PERSONAL']?.private_email || '');
                    setComposeModal('job-offer');
                  }
                }
                const boolEntries = Object.entries(v).filter(([k]) => !k.endsWith('__date'));
                const hasChecked = boolEntries.some(([, val]) => val === true);
                const allUnchecked = boolEntries.every(([, val]) => val !== true);
                if (deptRow?.status === 'NOT_STARTED' && hasChecked) save(activeTab, 'IN_PROGRESS', v);
                if (['IN_PROGRESS', 'COMPLETED'].includes(deptRow?.status) && allUnchecked) save(activeTab, 'NOT_STARTED', v);
              }}
              disabled={tabDisabled || deptRow?.status === 'NOT_NEEDED'}
            />

            {error && <p className="text-rm-pink text-xs font-mono flex items-center gap-1"><AlertCircle size={11} />{error}</p>}

            {!tabDisabled && deptRow?.status !== 'NOT_NEEDED' && (
              <div className="flex gap-2 pt-2 border-t border-rm-border">
                <Button variant={saved[activeTab] ? 'secondary' : 'primary'} onClick={() => save(activeTab)} disabled={saving[activeTab]}>
                  {saving[activeTab] ? <Loader2 size={14} className="animate-spin" /> : saved[activeTab] ? <><Check size={14} />Saved</> : 'Save'}
                </Button>
                {deptRow && deptRow.status !== 'COMPLETED' && (
                  <Button variant="secondary" onClick={() => save(activeTab, 'COMPLETED')} disabled={saving[activeTab]} className="border-rm-teal text-rm-teal hover:bg-rm-tealLt">
                    Mark Completed
                  </Button>
                )}
              </div>
            )}
          </Card>

          {/* HRM: Dept Notifications section */}
          {activeTab === 'HRM' && (
            <Card className="space-y-4">
              <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border">Department Notifications</div>
              <p className="text-xs text-rm-muted">Select the departments to notify about this new hire. A notification email will be sent to the responsible person(s) for each selected department.</p>

              <div className="grid grid-cols-2 gap-2">
                {DEPT_TABS.filter(d => d.key !== 'HRM').map(dept => {
                  const contacts = deptContacts.filter(c => c.department === dept.key);
                  const isSelected = selectedDepts.includes(dept.key);
                  const hasContacts = contacts.length > 0;
                  const isNotNeeded = getDeptRow(dept.key)?.status === 'NOT_NEEDED';
                  const isDisabled = !hasContacts || isNotNeeded;
                  const allSent = contacts.length > 0 && contacts.every(c => emailStatus[c.id] === 'sent');
                  return (
                    <label
                      key={dept.key}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-rm border transition-colors ${
                        isDisabled ? 'opacity-40 cursor-not-allowed border-rm-border bg-rm-surface' :
                        allSent ? 'border-rm-teal bg-rm-tealLt cursor-pointer' :
                        isSelected ? 'border-rm-purple bg-rm-purpleLt cursor-pointer' :
                        'border-rm-border hover:border-rm-purple cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={isDisabled}
                        checked={isSelected && !isNotNeeded}
                        onChange={e => setSelectedDepts(p => e.target.checked ? [...p, dept.key] : p.filter(d => d !== dept.key))}
                        className="accent-rm-purple"
                      />
                      <span className="text-sm text-rm-text flex-1">{dept.label}</span>
                      {allSent && <Check size={12} className="text-rm-teal shrink-0" />}
                      {isNotNeeded && <span className="text-[10px] font-mono text-rm-muted">not needed</span>}
                      {!isNotNeeded && !hasContacts && <span className="text-[10px] font-mono text-rm-muted">no contact</span>}
                      {!isNotNeeded && hasContacts && !allSent && <span className="text-[10px] font-mono text-rm-muted">{contacts.length} contact{contacts.length > 1 ? 's' : ''}</span>}
                    </label>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 pt-1 border-t border-rm-border">
                <button
                  onClick={() => setSelectedDepts(DEPT_TABS.filter(d => d.key !== 'HRM' && deptContacts.some(c => c.department === d.key) && getDeptRow(d.key)?.status !== 'NOT_NEEDED').map(d => d.key))}
                  className="text-xs font-mono text-rm-muted hover:text-rm-purple transition-colors"
                >
                  Select all
                </button>
                <button onClick={() => setSelectedDepts([])} className="text-xs font-mono text-rm-muted hover:text-rm-purple transition-colors">
                  Clear
                </button>
                <button
                  disabled={selectedDepts.length === 0 || !!emailSending}
                  onClick={() => setComposeModal('dept-batch')}
                  className="ml-auto flex items-center gap-2 px-4 py-1.5 rounded-rm text-xs font-mono border border-rm-purple text-rm-purple hover:bg-rm-purpleLt disabled:opacity-40 transition-colors"
                >
                  {emailSending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
                  Edit & send to {selectedDepts.length} department{selectedDepts.length !== 1 ? 's' : ''}
                </button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ── Email compose modals ── */}
      {composeModal === 'welcome' && (
        <EmailComposeModal
          submissionId={id}
          templateType="welcome"
          title="Welcome Email"
          toLabel="To (work email)"
          initialTo={welcomeEmailTo}
          onSend={async ({ to, subject, bodyText, attachmentIds }) => {
            await api.post(`/onboarding/${id}/send-welcome`, { toEmail: to, subject, bodyText, attachmentIds });
            setWelcomeEmailTo(to);
            await refreshSubmission();
          }}
          onClose={() => setComposeModal(null)}
        />
      )}

      {composeModal === 'job-offer' && (
        <EmailComposeModal
          submissionId={id}
          templateType="job-offer"
          title="Job Offer Email"
          toLabel="To (private email)"
          initialTo={jobOfferEmail}
          offerNote
          onSend={async ({ to, subject, bodyText, attachmentIds }) => {
            await api.post(`/onboarding/${id}/send-job-offer`, { privateEmail: to, subject, bodyText, attachmentIds });
            await refreshSubmission();
          }}
          onClose={() => setComposeModal(null)}
        />
      )}

      {composeModal === 'contract' && (
        <EmailComposeModal
          submissionId={id}
          templateType="contract"
          title="Contract Signing Email"
          toLabel="To (private email)"
          initialTo={jobOfferEmail}
          onSend={async ({ to, subject, bodyText, attachmentIds }) => {
            await api.post(`/onboarding/${id}/send-contract`, { privateEmail: to, subject, bodyText, attachmentIds });
            await refreshSubmission();
          }}
          onClose={() => setComposeModal(null)}
        />
      )}

      {composeModal === 'dept-batch' && (
        <EmailComposeModal
          submissionId={id}
          templateType="dept-notification"
          deptLabel="{department}"
          title="Department Notification"
          toFixed={`${selectedDepts.length} department${selectedDepts.length !== 1 ? 's' : ''} — ${selectedDepts.map(dk => DEPT_TABS.find(d => d.key === dk)?.label ?? dk).join(', ')}`}
          offerNote={false}
          onSend={sendDeptNotifications}
          onClose={() => setComposeModal(null)}
        />
      )}

      {/* ── Generate document modal ── */}
      {generateDoc && (
        <GenerateDocumentModal
          submissionId={id}
          docType={generateDoc}
          submission={submission}
          onGenerated={() => refreshDocuments()}
          onClose={() => setGenerateDoc(null)}
        />
      )}
    </div>
  );
}
