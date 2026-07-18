import FlashMessage from '@/Components/ui/FlashMessage';
import { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function PatientLayout({ children }: PropsWithChildren) {
    const { auth, tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    return (
        <div className="min-h-screen bg-gradient-to-b from-teal-50/80 to-surface">
            <header className="border-b border-slate-200/60 bg-white/80 backdrop-blur">
                <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
                    <div>
                        <Link
                            href={route('tenant.patient.dashboard', slug)}
                            className="font-display text-lg font-semibold text-brand-dark"
                        >
                            {tenant?.name ?? 'Patient Portal'}
                        </Link>
                        <p className="text-xs text-muted">Welcome, {auth.user?.name}</p>
                    </div>
                    <Link
                        href={route('profile.edit')}
                        className="text-sm text-brand hover:text-brand-dark"
                    >
                        Account
                    </Link>
                </div>
            </header>
            <main className="mx-auto max-w-4xl px-4 py-8">
                <FlashMessage />
                {children}
            </main>
        </div>
    );
}
