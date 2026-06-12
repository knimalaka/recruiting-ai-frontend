import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { X, FileText, Loader2 } from 'lucide-react';

const DEFAULT_BODY = {
  JOB_OFFER: `Dear {name},

We are pleased to offer you the position of {designation} at VCF (Vandermarliere Cigar Family). This letter confirms the terms and conditions discussed during your interviews.

Please review the terms below. We kindly ask you to confirm your acceptance, after which we will prepare your employment contract.`,
  CONTRACT: `This employment agreement is entered into between Vandermarliere Cigar Family (the "Employer") and {name} (the "Employee") for the position of {designation}.

The parties agree to the terms and conditions set out below. This contract is governed by the stated jurisdiction, and both parties confirm their understanding and acceptance by signing.`,
};

// Modal to generate a Job Offer or Contract PDF and store it in SharePoint.
// Props: submissionId, docType ('JOB_OFFER'|'CONTRACT'), submission, onGenerated(doc), onClose
export function GenerateDocumentModal({ submissionId, docType, submission, onGenerated, onClose }) {
  const [termFields, setTermFields] = useState([]);
  const [recipient, setRecipient] = useState({ name: '', street: '', postal: '' });
  const [terms, setTerms] = useState({});
  const [bodyText, setBodyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/onboarding/${submissionId}/document-fields`)
      .then(({ termFields, defaults }) => {
        setTermFields(termFields);
        setRecipient(defaults.recipient);
        setTerms(defaults.terms);
        setBodyText(
          DEFAULT_BODY[docType]
            .replace('{name}', defaults.recipient.name || '________')
            .replace('{designation}', submission?.designation || '________')
        );
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [submissionId, docType]);

  const generate = async () => {
    setGenerating(true);
    setError('');
    try {
      const doc = await api.post(`/onboarding/${submissionId}/generate-document`, {
        docType, bodyText, terms, recipient,
      });
      onGenerated?.(doc);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const label = docType === 'JOB_OFFER' ? 'Job Offer' : 'Contract';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="bg-white border border-rm-border rounded-rm-lg shadow-rm-lg w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-rm-border bg-rm-surface flex-shrink-0">
          <span className="font-semibold text-rm-text text-sm flex items-center gap-2">
            <FileText size={14} className="text-rm-purple" />Generate {label} PDF
          </span>
          <button onClick={onClose}><X size={15} className="text-rm-muted hover:text-rm-text" /></button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={20} className="animate-spin text-rm-muted" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {/* Recipient */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border mb-3">Recipient</div>
              <div className="grid grid-cols-3 gap-3">
                {[['name', 'Full Name'], ['street', 'Street & Number'], ['postal', 'Postal & City']].map(([key, lbl]) => (
                  <div key={key}>
                    <label className="block text-[10px] font-mono text-rm-muted uppercase tracking-widest mb-1">{lbl}</label>
                    <input
                      value={recipient[key] ?? ''}
                      onChange={e => setRecipient(p => ({ ...p, [key]: e.target.value }))}
                      className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Letter body */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border mb-3">Letter Body</div>
              <textarea
                rows={6}
                value={bodyText}
                onChange={e => setBodyText(e.target.value)}
                className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text leading-relaxed"
              />
            </div>

            {/* Terms */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-rm-muted pb-1 border-b border-rm-border mb-3">
                Terms & Conditions <span className="normal-case tracking-normal">(empty fields are left off the PDF)</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {termFields.map(({ key, label: lbl }) => (
                  <div key={key}>
                    <label className="block text-[10px] font-mono text-rm-muted uppercase tracking-widest mb-1">{lbl}</label>
                    <input
                      value={terms[key] ?? ''}
                      onChange={e => setTerms(p => ({ ...p, [key]: e.target.value }))}
                      placeholder={key === 'contract_type' ? 'Permanent / Temporary' : ''}
                      className="w-full text-sm border border-rm-border rounded-rm px-3 py-2 focus:outline-none focus:border-rm-purple text-rm-text placeholder:text-rm-hint"
                    />
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="text-rm-pink text-xs font-mono">{error}</p>}
          </div>
        )}

        {!loading && (
          <div className="flex gap-2 justify-end px-5 py-3 border-t border-rm-border bg-rm-surface flex-shrink-0">
            <button onClick={onClose} className="text-xs font-mono text-rm-muted border border-rm-border px-4 py-2 rounded-rm hover:border-rm-text transition-colors">
              Cancel
            </button>
            <button
              disabled={generating || !recipient.name}
              onClick={generate}
              className="flex items-center gap-2 text-xs font-mono bg-rm-purple text-white px-4 py-2 rounded-rm hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              {generating ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} />}
              Generate & Save to SharePoint
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
