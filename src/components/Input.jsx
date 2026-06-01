export function Input({ label, type = 'text', value, onChange, placeholder, rows, required, disabled }) {
  const base = `w-full bg-white border border-rm-border rounded-rm px-4 py-2.5 text-rm-text placeholder-rm-hint text-sm font-sans focus:outline-none focus:border-rm-black transition-colors ${disabled ? 'opacity-50 cursor-not-allowed bg-rm-surface' : ''}`;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-sans font-medium uppercase tracking-wider text-rm-muted">
          {label}{required && <span className="text-rm-purple ml-1">*</span>}
        </label>
      )}
      {rows
        ? <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows} disabled={disabled} className={`${base} resize-y`} />
        : <input type={type} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled} className={base} />
      }
    </div>
  );
}
