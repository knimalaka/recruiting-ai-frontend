import { useState, useRef, useEffect } from 'react';
import { api } from '../api/client';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { JobSelector } from '../components/JobSelector';
import { useJobContext } from '../context/JobContext';
import { FileUp, FileText, Check, AlertCircle, Loader2, Sparkles, X, Trophy, ChevronDown, ChevronUp, Mail, RefreshCw } from 'lucide-react';

const PDFJS  = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let _pdfInit = null;
const loadPdf = () => {
  if (_pdfInit) return _pdfInit;
  _pdfInit = new Promise((res, rej) => {
    if (window.pdfjsLib) { window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER; return res(window.pdfjsLib); }
    const s = document.createElement('script'); s.src = PDFJS;
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER; res(window.pdfjsLib); };
    s.onerror = rej; document.head.appendChild(s);
  });
  return _pdfInit;
};

async function extractText(file) {
  const lib = await loadPdf();
  const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const p = await pdf.getPage(i);
    const c = await p.getTextContent();
    text += c.items.map(x => x.str).join(' ') + '\n';
  }
  return text.trim();
}

function CriteriaBar({ score, name, evidence }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-sm text-rm-text">{name}</span>
        <span className="font-mono text-xs text-rm-muted">{score}/10</span>
      </div>
      <div className="h-1.5 bg-rm-surface2 rounded-full overflow-hidden">
        <div className="h-full bg-rm-teal rounded-full transition-all" style={{ width: `${score * 10}%` }} />
      </div>
      {evidence && <p className="text-xs text-rm-muted italic">{evidence}</p>}
    </div>
  );
}

function CandidateResult({ c, rank }) {
  const [open, setOpen] = useState(rank === 1);
  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-rm-lg bg-rm-purple flex items-center justify-center text-white font-bold text-lg">{rank}</div>
          <div>
            <div className="text-rm-text font-semibold text-lg">{c.fullName}</div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge label={c.verdict} />
              {c.criteriaScores
                ? <span className="text-rm-teal text-xs font-mono flex items-center gap-1"><Check size={10} />Must-haves assessed</span>
                : null
              }
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-4xl font-bold text-rm-text leading-none">{c.overallScore}</div>
            <div className="text-rm-muted font-mono text-[10px] uppercase tracking-widest">/ 100</div>
          </div>
          <button onClick={() => setOpen(o => !o)} className="text-rm-muted hover:text-rm-text transition-colors">
            {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {c.rationale && <p className="text-rm-muted text-sm italic border-l-2 border-rm-purple pl-3">{c.rationale}</p>}

      {open && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-rm-teal mb-2">Strengths</div>
              <ul className="space-y-1.5">
                {(c.strengths || []).map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-rm-text"><Check size={14} className="text-rm-teal flex-shrink-0 mt-0.5" />{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-rm-pink mb-2">Gaps</div>
              <ul className="space-y-1.5">
                {(c.gaps || []).map((g, i) => (
                  <li key={i} className="flex gap-2 text-sm text-rm-text"><AlertCircle size={14} className="text-rm-pink flex-shrink-0 mt-0.5" />{g}</li>
                ))}
              </ul>
            </div>
          </div>
          {c.criteriaScores?.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-rm-muted">Criteria breakdown</div>
              {c.criteriaScores.map((cr, i) => <CriteriaBar key={i} {...cr} />)}
            </div>
          )}
          <div className="bg-rm-surface2 rounded-rm p-4 border border-rm-border">
            <div className="text-xs font-mono uppercase tracking-wider text-rm-purple mb-2">Suggested screening questions</div>
            <ol className="space-y-1.5 list-decimal list-inside text-sm text-rm-text">
              {(c.suggestedQs || []).map((q, i) => <li key={i}>{q}</li>)}
            </ol>
          </div>
        </>
      )}
    </Card>
  );
}

export function Shortlist() {
  const { activeJobId: jobId } = useJobContext();
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [gmailStatus, setGmailStatus] = useState(null);
  const [polling, setPolling] = useState(false);
  const inputRef = useRef();

  useEffect(() => {
    api.get('/gmail/status').then(setGmailStatus).catch(() => {});
  }, []);

  const handleFiles = async (list) => {
    const pdfs = Array.from(list).filter(f => f.name.endsWith('.pdf'));
    if (!pdfs.length) return setError('Please upload PDF files only.');
    setError('');
    const entries = pdfs.map(f => ({ id: crypto.randomUUID(), file: f, name: f.name, status: 'parsing', text: '', error: null }));
    setFiles(p => [...p, ...entries]);
    await Promise.all(entries.map(async e => {
      try {
        const text = await extractText(e.file);
        if (text.length < 30) throw new Error('No readable text — try a text-based PDF');
        setFiles(p => p.map(x => x.id === e.id ? { ...x, text, status: 'ready' } : x));
      } catch (err) {
        setFiles(p => p.map(x => x.id === e.id ? { ...x, status: 'error', error: err.message } : x));
      }
    }));
  };

  const run = async () => {
    if (!jobId) return setError('No active job — go to Post Job first.');
    setBusy(true); setError('');
    try {
      const ready = files.filter(f => f.status === 'ready');
      await Promise.all(ready.map(f =>
        api.post('/candidates', { jobId, fullName: f.name.replace(/\.pdf$/i, ''), cvFileName: f.name, cvText: f.text })
      ));
      const ranked = await api.post('/shortlist', { jobId });
      setResults(ranked);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  const pollGmail = async () => {
    if (!jobId) return setError('No active job — go to Post Job first.');
    setPolling(true);
    try {
      const r = await api.post(`/gmail/poll?jobId=${jobId}`);
      if (r.created > 0) {
        setError('');
        alert(`${r.created} CV email(s) imported. Run shortlist to score them.`);
      } else {
        setError('No new CV emails found in careers@raketman.io.');
      }
    } catch (e) {
      setError(e.message);
    }
    setPolling(false);
  };

  const readyCount = files.filter(f => f.status === 'ready').length;

  return (
    <div className="space-y-8">
      <div>
        <div className="text-rm-teal font-sans text-xs uppercase tracking-widest mb-1">Step 02</div>
        <h1 className="text-4xl font-bold text-rm-text mb-1">Shortlist</h1>
        <p className="text-rm-muted">Upload CVs as PDFs — Claude ranks them against your JD.</p>
      </div>

      <JobSelector />

      {!jobId && <div className="bg-rm-purpleLt border border-rm-purple rounded-rm px-4 py-3 text-rm-purple text-sm">⚠ No active job. Go to Post Job first.</div>}

      {/* Gmail banner */}
      {gmailStatus && (
        <div className="flex items-center justify-between bg-rm-surface border border-rm-border rounded-rm px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <Mail size={16} className={gmailStatus.connected ? 'text-rm-teal' : 'text-rm-muted'} />
            {gmailStatus.connected
              ? <span className="text-rm-text">Gmail connected — polling <code className="text-rm-purple text-xs">{gmailStatus.inbox}</code></span>
              : <span className="text-rm-muted">Gmail not connected</span>
            }
          </div>
          {gmailStatus.connected
            ? <Button variant="secondary" onClick={pollGmail} disabled={polling}>
                <RefreshCw size={14} className={polling ? 'animate-spin' : ''} />
                {polling ? 'Checking...' : 'Check inbox'}
              </Button>
            : <a href="http://localhost:3001/auth/google">
                <Button variant="secondary"><Mail size={14} />Connect Gmail</Button>
              </a>
          }
        </div>
      )}

      {/* Drop zone */}
      <div onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        onDragOver={e => e.preventDefault()} onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-rm-border hover:border-rm-purple rounded-rm-lg p-10 text-center cursor-pointer transition-colors group">
        <FileUp size={32} className="mx-auto mb-3 text-rm-muted group-hover:text-rm-purple transition-colors" />
        <div className="text-rm-text font-medium mb-1">Drop PDFs here</div>
        <div className="text-rm-muted font-mono uppercase tracking-widest text-xs">or click to browse · multiple files</div>
        <input ref={inputRef} type="file" accept=".pdf" multiple onChange={e => handleFiles(e.target.files)} className="hidden" />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map(f => (
            <div key={f.id} className="flex items-center gap-3 bg-white border border-rm-border rounded-rm px-4 py-3">
              <FileText size={16} className="text-rm-muted flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-rm-text text-sm truncate">{f.name}</div>
                {f.status === 'parsing' && <div className="text-rm-purple text-xs font-mono flex items-center gap-1"><Loader2 size={10} className="animate-spin" />Extracting text...</div>}
                {f.status === 'ready'   && <div className="text-rm-teal text-xs font-mono flex items-center gap-1"><Check size={10} />{f.text.length.toLocaleString()} chars extracted</div>}
                {f.status === 'error'   && <div className="text-rm-pink text-xs font-mono">{f.error}</div>}
              </div>
              <button onClick={() => setFiles(p => p.filter(x => x.id !== f.id))} className="text-rm-muted hover:text-rm-pink transition-colors"><X size={14} /></button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-rm-pink text-sm font-mono">{error}</p>}

      {readyCount > 0 && !results && (
        <Button onClick={run} disabled={busy}>
          {busy ? <><Loader2 size={15} className="animate-spin" />Analysing...</> : <><Sparkles size={15} />Run shortlist · {readyCount} CV{readyCount !== 1 ? 's' : ''}</>}
        </Button>
      )}

      {/* Results */}
      {results?.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Trophy size={20} className="text-rm-purple" />
            <h2 className="text-2xl font-bold text-rm-text">Ranked Shortlist</h2>
            <span className="ml-auto text-rm-muted text-sm font-mono">{results.length} candidates</span>
          </div>
          {results.map((c, i) => <CandidateResult key={c.id} c={c} rank={i + 1} />)}
        </div>
      )}
    </div>
  );
}
