import { ReactNode } from 'react';

interface StatCardProps {
    label: string;
    value: string | number;
    hint?: string;
    icon?: ReactNode;
    tone?: 'default' | 'brand' | 'warning' | 'success';
}

const toneStyles = {
    default: 'border-slate-200/80 bg-white',
    brand: 'border-brand/20 bg-brand/5',
    warning: 'border-amber-200 bg-amber-50',
    success: 'border-emerald-200 bg-emerald-50',
};

export default function StatCard({
    label,
    value,
    hint,
    icon,
    tone = 'default',
}: StatCardProps) {
    return (
        <div className={`card p-5 ${toneStyles[tone]}`}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-muted">{label}</p>
                    <p className="mt-2 font-display text-3xl font-semibold text-ink">
                        {value}
                    </p>
                    {hint && (
                        <p className="mt-1 text-xs text-muted">{hint}</p>
                    )}
                </div>
                {icon && (
                    <div className="rounded-lg bg-brand/10 p-2 text-brand">
                        {icon}
                    </div>
                )}
            </div>
        </div>
    );
}
