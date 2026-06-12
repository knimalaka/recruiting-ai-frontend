import { useState, useEffect, useRef } from 'react';
import { api } from '../api/client';
import { X, Send, Loader2, Paperclip, Upload, FileText, Check } from 'lucide-react';

// Generic "edit before send" email modal.
// Props:
//   submissionId  – onboarding submission id
//   templateType  – 'welcome' | 'job-offer' | 'dept-notification'
//   deptLabel     – only for dept-notification template
//   title         – modal heading
//   toLabel       – label for the To field
//   initialTo     – prefill To address (hidden if toFixed text given instead)
//   toFixed       – display-only recipient text (no editable To field)
//   offerNote     – show note that Accept/Decline buttons are appended automatically
//   onSend(payload) – async fn receiving { to, subject, bodyText, attachmentIds }
//   onClose()
export function EmailComposeModal({
  submissionId, templateType, deptLabel,
  title = 'Send Email', toLabel = 'To', initialTo = '', toFixed = null,
  offerNote = false, onSend, onClose,
}) {
  const [to, setTo] = useState(initialTo);
  const [subject, setSubject] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  // Attachments
  const [docs, setDocs] = useState([]);
  const [selected, setSelected] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    const q = deptLabel ? `?deptLabel=${encodeURIComponent(deptLabel)}` : '';
    Promise.all([
      api.get(`/onboarding/${submissionId}/email-template/${templateType}${q}`),
      api.get(`/onboarding/${submissionId}/documents`),
    ])
      .then(([tpl, documents]) => {
        setSubject(tpl.subject);
        setBodyText(tpl.bodyText);
        setDocs(documents);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [submissionId, templateType, deptLabel]);

  const toggleDoc = (id) =>
    setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { setError('Only PDF files can be attached'); return; }
    setUploading(true);
    setError('');
    try {
      const contentBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const doc = await api.post(`/onboarding/${submissionId}/documents`, {
        fileName: file.name, contentBase64,
      });
      setDocs(p => [doc, ...p]);
      setSelected(p => [...p, doc.id]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const send = async () => {
    setSending(true);
    setError('');
    try {
      await onSend({ to, subject, bodyText, attachmentIds: selected });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="bg-white border border-rm-border rounded-rm-lg shadow-rm-lg w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-rm-border bg-rm-surface flex-shrink-0">
          <span className="font-semibold text-rm-text text-sm">{title}</span>
          <button onClick={onClose}><X size={15} className="text-rm-muted hover:text-rm-text" /></button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={20} className="animate-spin text-rm-muted" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {/* To */}
            <div>
              <label className="block text-[10px] font-mono text-rm-muted uppercase tracking-widest mb-1">{toLabel}</label>
              {toFixed ? (
                <div className="text-sm text-rm-text px-3 py-2 bg-rm-surface2 rounded-rm border border-rm-border">{toFixed}</div>
              ) : (
                <input
                  type="email"
                  value={to}
                  onChange={e => setTo(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text"
                />
              )}
            </div>

            {/* Subject */}
            <div>
              <label className="block text-[10px] font-mono text-rm-muted uppercase tracking-widest mb-1">Subject</label>
              <input
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text"
              />
            </div>

            {/* Body */}
            <div>
              <label className="block text-[10px] font-mono text-rm-muted uppercase tracking-widest mb-1">Message</label>
              <textarea
                rows={10}
                value={bodyText}
                onChange={e => setBodyText(e.target.value)}
                className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text font-sans leading-relaxed"
              />
              {offerNote && (
                <p className="text-[11px] text-rm-muted mt-1 flex items-center gap-1">
                  <Check size={11} className="text-rm-teal" />
                  Accept / Decline buttons are added automatically below your message.
                </p>
              )}
            </div>

            {/* Attachments */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-mono text-rm-muted uppercase tracking-widest flex items-center gap-1">
                  <Paperclip size={11} />Attachments {selected.length > 0 && `(${selected.length})`}
                </label>
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-1.5 text-xs font-mono text-rm-purple hover:underline disabled:opacity-50"
                >
                  {uploading ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />}
                  Upload PDF
                </button>
                <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={handleUpload} />
              </div>
              {docs.length === 0 ? (
                <p className="text-xs text-rm-muted">No documents yet — upload a PDF or generate one in the Documents tab.</p>
              ) : (
                <div className="space-y-1 max-h-36 overflow-y-auto">
                  {docs.map(doc => (
                    <label
                      key={doc.id}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-rm border cursor-pointer transition-colors ${
                        selected.includes(doc.id) ? 'border-rm-purple bg-rm-purpleLt' : 'border-rm-border hover:border-rm-purple'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(doc.id)}
                        onChange={() => toggleDoc(doc.id)}
                        className="accent-rm-purple"
                      />
                      <FileText size={13} className="text-rm-muted flex-shrink-0" />
                      <span className="text-xs text-rm-text truncate flex-1">{doc.fileName}</span>
                      <span className="text-[9px] font-mono text-rm-muted uppercase">{doc.docType !== 'OTHER' ? doc.docType.replace('_', ' ') : doc.source}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {error && <p className="text-rm-pink text-xs font-mono">{error}</p>}
          </div>
        )}

        {/* Footer */}
        {!loading && (
          <div className="flex gap-2 justify-end px-5 py-3 border-t border-rm-border bg-rm-surface flex-shrink-0">
            <button onClick={onClose} className="text-xs font-mono text-rm-muted border border-rm-border px-4 py-2 rounded-rm hover:border-rm-text transition-colors">
              Cancel
            </button>
            <button
              disabled={sending || (!toFixed && !to) || !subject}
              onClick={send}
              className="flex items-center gap-2 text-xs font-mono bg-rm-purple text-white px-4 py-2 rounded-rm hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              {sending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
              Send Email
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
