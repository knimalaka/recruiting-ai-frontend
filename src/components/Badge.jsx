const MAP = {
  'Strong fit':   'bg-rm-tealLt   text-black border-rm-teal',
  'Possible fit': 'bg-rm-purpleLt text-black border-rm-purple',
  'Weak fit':     'bg-rm-pinkLt   text-black border-rm-pink',
  'Reject':       'bg-rm-pink     text-black border-rm-pink',
  'SCHEDULED':    'bg-rm-purpleLt text-black border-rm-purple',
  'COMPLETED':    'bg-rm-tealLt   text-black border-rm-teal',
  'CANCELLED':    'bg-rm-pinkLt   text-black border-rm-pink',
  'POSTED':       'bg-rm-tealLt   text-black border-rm-teal',
  'DRAFT':        'bg-rm-surface2 text-rm-muted border-rm-border',
};

export function Badge({ label }) {
  const cls = MAP[label] ?? 'bg-rm-surface2 text-rm-muted border-rm-border';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-sans font-medium uppercase tracking-wider border ${cls}`}>
      {label}
    </span>
  );
}
