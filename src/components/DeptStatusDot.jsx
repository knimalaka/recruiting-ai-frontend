const CONFIG = {
  COMPLETED:   { bg: 'bg-[#3E7C4F]', title: 'Completed' },
  IN_PROGRESS: { bg: 'bg-amber-400', title: 'In progress' },
  NOT_STARTED: { bg: 'bg-rm-pink',   title: 'Not started' },
  NOT_NEEDED:  { bg: 'bg-[#453629]', title: 'Not needed' },
};

export function DeptStatusDot({ status, size = 'md', onClick }) {
  const { bg, title } = CONFIG[status] ?? CONFIG.NOT_STARTED;
  const sz = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';
  return (
    <span
      title={title}
      onClick={onClick}
      className={`${sz} ${bg} rounded-full inline-block flex-shrink-0 ${onClick ? 'cursor-pointer hover:ring-2 hover:ring-offset-1 hover:ring-rm-purple' : ''}`}
    />
  );
}
