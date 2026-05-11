export function Button({ children, variant = 'primary', disabled, onClick, className = '' }) {
  const base = 'inline-flex items-center gap-2 px-5 py-2.5 rounded-rm text-sm font-medium font-sans transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed';
  const variants = {
    primary:   'bg-rm-purple text-black hover:opacity-90 shadow-purple',
    secondary: 'bg-white text-rm-text border border-rm-border hover:border-rm-borderMd hover:bg-rm-surface',
    teal:      'bg-rm-teal text-black hover:opacity-90 shadow-teal',
    danger:    'bg-rm-pinkLt text-black border border-rm-pink hover:bg-rm-pink',
  };
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${variants[variant] ?? variants.primary} ${className}`}>
      {children}
    </button>
  );
}
