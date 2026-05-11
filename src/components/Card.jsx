export function Card({ children, className = '', accent = null }) {
  const accentMap = {
    teal:   'border-t-2 border-t-rm-teal',
    purple: 'border-t-2 border-t-rm-purple',
  };
  return (
    <div className={`bg-rm-surface border border-rm-border rounded-rm-lg p-6 shadow-rm ${accent ? accentMap[accent] : ''} ${className}`}>
      {children}
    </div>
  );
}
