import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import { PageProps } from '@/types';

export default function MarketplaceLayout({
    children,
    bare = false,
}: PropsWithChildren<{ bare?: boolean }>) {
    const { auth } = usePage<PageProps>().props;

    return (
        <div className="min-h-screen bg-[#f4f7f6] text-ink">
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -left-24 top-0 h-[28rem] w-[28rem] rounded-full bg-brand/10 blur-3xl" />
                <div className="absolute bottom-0 right-0 h-[32rem] w-[32rem] rounded-full bg-teal-200/30 blur-3xl" />
                <div
                    className="absolute inset-0 opacity-[0.035]"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle at 1px 1px, #0f766e 1px, transparent 0)',
                        backgroundSize: '28px 28px',
                    }}
                />
            </div>

            {!bare && (
                <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <Link href={route('home')} className="group">
                            <p className="font-display text-2xl font-bold tracking-tight text-brand-dark transition group-hover:text-brand">
                                BookMyDoc
                            </p>
                            <p className="text-xs text-muted">Find doctors. Book care.</p>
                        </Link>
                        <nav className="flex items-center gap-2 sm:gap-3">
                            <Link href={route('public.search')} className="btn-outline hidden sm:inline-flex">
                                Find doctors
                            </Link>
                            {auth.user ? (
                                <Link href={route('dashboard')} className="btn-brand">
                                    Dashboard
                                </Link>
                            ) : (
                                <Link href={route('login')} className="btn-brand">
                                    Clinic login
                                </Link>
                            )}
                        </nav>
                    </div>
                </header>
            )}

            <main>{children}</main>

            {!bare && (
                <footer className="mt-16 border-t border-slate-200/70 bg-white/60">
                    <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
                        <p>© {new Date().getFullYear()} BookMyDoc</p>
                        <p>City-wide doctor discovery &amp; UPI booking</p>
                    </div>
                </footer>
            )}
        </div>
    );
}
