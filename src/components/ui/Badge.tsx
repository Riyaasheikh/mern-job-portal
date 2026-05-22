interface BadgeProps {
  label: string;
  variant?: 'emerald' | 'blue' | 'amber' | 'red' | 'slate' | 'teal' | 'rose';
  size?: 'sm' | 'md';
}

const variantClasses = {
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border border-blue-200',
  amber: 'bg-amber-50 text-amber-700 border border-amber-200',
  red: 'bg-red-50 text-red-700 border border-red-200',
  slate: 'bg-slate-100 text-slate-600 border border-slate-200',
  teal: 'bg-teal-50 text-teal-700 border border-teal-200',
  rose: 'bg-rose-50 text-rose-700 border border-rose-200',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

export function Badge({ label, variant = 'slate', size = 'md' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center font-medium rounded-full ${variantClasses[variant]} ${sizeClasses[size]}`}>
      {label}
    </span>
  );
}

export function statusBadge(status: string): JSX.Element {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    applied: { label: 'Applied', variant: 'blue' },
    viewed: { label: 'Viewed', variant: 'teal' },
    interviewing: { label: 'Interviewing', variant: 'amber' },
    offered: { label: 'Offered', variant: 'emerald' },
    rejected: { label: 'Rejected', variant: 'red' },
  };
  const cfg = map[status] || { label: status, variant: 'slate' };
  return <Badge label={cfg.label} variant={cfg.variant} />;
}

export function jobTypeBadge(type: string): JSX.Element {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    'full-time': { label: 'Full-time', variant: 'emerald' },
    'part-time': { label: 'Part-time', variant: 'teal' },
    'contract': { label: 'Contract', variant: 'amber' },
    'remote': { label: 'Remote', variant: 'blue' },
    'internship': { label: 'Internship', variant: 'slate' },
  };
  const cfg = map[type] || { label: type, variant: 'slate' };
  return <Badge label={cfg.label} variant={cfg.variant} />;
}
