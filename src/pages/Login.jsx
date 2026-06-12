const API = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export function Login() {
  const params = new URLSearchParams(window.location.search);
  const unauthorized = params.get('error') === 'unauthorized';

  return (
    <div className="min-h-screen rm-icon-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img src="/vcf_logo.svg" alt="VCF — Vandermarliere Cigar Family" className="h-24 w-auto mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-rm-text font-heading tracking-tight mb-1">HR with Annemone</h1>
          <p className="text-rm-muted text-xs font-condensed uppercase tracking-[0.25em]">Vandermarliere Cigar Family</p>
        </div>

        {unauthorized && (
          <div className="mb-6 px-4 py-3 rounded-rm border border-rm-pink bg-rm-pinkLt text-rm-pink text-sm flex items-center gap-2">
            <span className="text-base">⛔</span>
            <span>Your email is not authorised. Contact your IT administrator.</span>
          </div>
        )}

        <div className="bg-white rounded-rm-lg border border-rm-border shadow-rm p-8 flex flex-col items-center gap-6">
          <div className="w-14 h-14 rounded-full bg-rm-purpleLt border-2 border-rm-purple flex items-center justify-center select-none overflow-hidden">
            <img src="/vcf_logo.svg" alt="" className="w-9 h-9 object-contain" />
          </div>
          <div className="text-center">
            <p className="text-rm-text font-semibold mb-1">Sign in to continue</p>
            <p className="text-rm-muted text-xs">Use your company Microsoft account</p>
          </div>
          <a
            href={`${API}/auth/microsoft`}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-rm border border-rm-border bg-rm-surface hover:bg-rm-surface2 transition-colors text-rm-text text-sm font-semibold"
          >
            <svg width="18" height="18" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="1" width="9" height="9" fill="#F25022"/>
              <rect x="11" y="1" width="9" height="9" fill="#7FBA00"/>
              <rect x="1" y="11" width="9" height="9" fill="#00A4EF"/>
              <rect x="11" y="11" width="9" height="9" fill="#FFB900"/>
            </svg>
            Sign in with Microsoft
          </a>
        </div>
      </div>
    </div>
  );
}
