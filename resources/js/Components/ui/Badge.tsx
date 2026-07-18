import { ReactNode } from 'react';

interface BadgeProps {
    children: ReactNode;
    variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

const variants = {
    default: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-100 text-emerald-800',
    warning: 'bg-amber-100 text-amber-800',
    danger: 'bg-rose-100 text-rose-800',
    info: 'bg-teal-100 text-teal-800',
};

export default function Badge({
    children,
    variant = 'default',
}: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${variants[variant]}`}
        >
            {children}
        </span>
    );
}

export function statusVariant(
    status?: string,
): 'default' | 'success' | 'warning' | 'danger' | 'info' {
    if (!status) return 'default';
    const s = status.toLowerCase();
    if (['active', 'paid', 'completed', 'confirmed', 'discharged', 'available'].includes(s)) {
        return 'success';
    }
    if (['partial', 'trial', 'scheduled', 'open', 'admitted', 'occupied'].includes(s)) {
        return 'warning';
    }
    if (['cancelled', 'suspended', 'no_show', 'unpaid'].includes(s)) {
        return 'danger';
    }
    return 'info';
}
