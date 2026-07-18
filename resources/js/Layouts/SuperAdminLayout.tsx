import FlashMessage from '@/Components/ui/FlashMessage';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import { PageProps } from '@/types';

const nav = [
    { label: 'Dashboard', route: 'superadmin.dashboard' },
    { label: 'Tenants', route: 'superadmin.tenants.index' },
    { label: 'Plans', route: 'superadmin.plans.index' },
];

export default function SuperAdminLayout({ children }: PropsWithChildren) {
    const { auth } = usePage<PageProps>().props;

    return (
        <div className="min-h-screen bg-surface">
            <header className="border-b border-slate-200/80 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-8">
                        <Link href={route('superadmin.dashboard')} className="font-display text-xl font-semibold text-brand-dark">
                            BookMyDoc
                        </Link>
                        <nav className="hidden items-center gap-1 sm:flex">
                            {nav.map((item) => (
                                <Link
                                    key={item.route}
                                    href={route(item.route)}
                                    className="rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-ink"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                        <span className="hidden text-muted sm:inline">
                            {auth.user?.name}
                        </span>
                        <Link
                            href={route('profile.edit')}
                            className="text-brand hover:text-brand-dark"
                        >
                            Profile
                        </Link>
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                <FlashMessage />
                {children}
            </main>
        </div>
    );
}
