export function Card({ children, className = '', accent = null, hover = false, onClick }) {
  const accentMap = {
    teal:   'border-t-[3px] border-t-rm-teal',
    purple: 'border-t-[3px] border-t-rm-purple',
    pink:   'border-t-[3px] border-t-rm-pink',
  };
  return (
    <div
      onClick={onClick}
      className={`
        bg-rm-surface border border-[#d4d4ff] rounded-rm-lg p-6 shadow-rm transition-colors
        ${accent ? accentMap[accent] : ''}
        ${hover ? 'card-hover cursor-pointer' : ''}
        ${onClick ? 'hover:border-rm-purple cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
