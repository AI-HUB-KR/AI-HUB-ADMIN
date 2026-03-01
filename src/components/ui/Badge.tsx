interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

const variantClasses = {
  default: 'bg-gray-100 text-gray-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-700',
};

export default function Badge({ label, variant = 'default' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]}`}>
      {label}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  return (
    <Badge
      label={role === 'ROLE_ADMIN' ? '관리자' : '일반 사용자'}
      variant={role === 'ROLE_ADMIN' ? 'info' : 'default'}
    />
  );
}

export function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      label={isActive ? '활성' : '비활성'}
      variant={isActive ? 'success' : 'danger'}
    />
  );
}
