import { Button, Card } from '../atoms';

interface UserCardProps {
  email?: string;
  role?: string;
  onLogout: () => void;
}

export function UserCard({ email, role, onLogout }: UserCardProps) {
  return (
    <Card className="p-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-400/30 to-accent-600/30 grid place-items-center text-accent-200 font-semibold text-sm">
          {email?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm truncate">{email}</div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">{role}</div>
        </div>
      </div>
      <Button variant="ghost" size="sm" fullWidth className="mt-3" onClick={onLogout}>
        Sign out
      </Button>
    </Card>
  );
}
