import { useUser } from '../context/UserContext';

function initials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0][0].toUpperCase();
}

export function UserAvatar() {
  const { user } = useUser();
  if (!user) return null;

  const firstName = user.name?.split(' ')[0] ?? user.email.split('@')[0];

  return (
    <div className="flex items-center gap-2">
      <span className="text-rm-muted text-xs font-mono hidden sm:block">Hi {firstName}</span>
      {user.photoUrl ? (
        <img
          src={user.photoUrl}
          alt={user.name}
          className="w-8 h-8 rounded-full object-cover border-2 border-rm-teal flex-shrink-0"
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-rm-purpleLt border-2 border-rm-purple flex items-center justify-center flex-shrink-0">
          <span className="text-rm-purple font-bold text-xs select-none">{initials(user.name)}</span>
        </div>
      )}
    </div>
  );
}
