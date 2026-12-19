import { Shield } from 'lucide-react';

export default function AdminBadge({ role }) {
  if (String(role || '').toUpperCase() !== 'ADMIN') return null;

  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#B8DCCB]/75 text-[#24664E] text-[10px] font-bold px-2 py-0.5 shrink-0">
      <Shield className="w-2.5 h-2.5" />
      <span>Admin</span>
    </span>
  );
}
