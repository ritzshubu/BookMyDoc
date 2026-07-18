import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

export default function Welcome({
    auth,
    canLogin,
}: PageProps<{ canLogin?: boolean }>) {
    return (
        <>
            <Head title="BookMyDoc — Modern Hospital Management" />
            <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-teal-50 via-white to-slate-100">
                <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand/10 blur-3xl" />
                <div className="pointer-events-none absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-accent/10 blur-3xl" />

                <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8">
                    <header className="flex items-center justify-between">
                        <div>
                            <p className="font-display text-2xl font-bold tracking-tight text-brand-dark">
                                BookMyDoc
                            </p>
                            <p className="text-sm text-muted">
                                Modern hospital management platform
                            </p>
                        </div>
                        <nav className="flex items-center gap-3">
                            {auth.user ? (
                                <Link href={route('dashboard')} className="btn-brand">
                                    Dashboard
                                </Link>
                            ) : canLogin ? (
                                <Link href={route('login')} className="btn-brand">
                                    Login
                                </Link>
                            ) : null}
                        </nav>
                    </header>

                    <main className="flex flex-1 flex-col items-center justify-center py-16 text-center">
                        <span className="mb-4 inline-flex rounded-full bg-brand/10 px-4 py-1.5 text-sm font-medium text-brand-dark">
                            Built for clinics & hospitals
                        </span>
                        <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
                            Run your clinic with clarity, care, and control
                        </h1>
                        <p className="mt-6 max-w-2xl text-lg text-muted">
                            OPD, IPD, pharmacy, lab, billing, HR, and patient portal —
                            unified in one calm, clinical workspace for your entire team.
                        </p>
                        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                            {canLogin && !auth.user && (
                                <Link href={route('login')} className="btn-brand px-8 py-3 text-base">
                                    Login to your clinic
                                </Link>
                            )}
                            {auth.user && (
                                <Link href={route('dashboard')} className="btn-brand px-8 py-3 text-base">
                                    Go to Dashboard
                                </Link>
                            )}
                        </div>

                        <div className="mt-20 grid w-full max-w-4xl gap-4 sm:grid-cols-3">
                            {[
                                { title: 'Clinical ops', desc: 'OPD, IPD, vitals, prescriptions & lab workflows' },
                                { title: 'Revenue cycle', desc: 'Charges, invoices, payments & daily collection' },
                                { title: 'Team & growth', desc: 'Staff, HR modules, TPA, referrals & branches' },
                            ].map((item) => (
                                <div key={item.title} className="card p-5 text-left">
                                    <h3 className="font-display font-semibold text-ink">{item.title}</h3>
                                    <p className="mt-2 text-sm text-muted">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </main>

                    <footer className="py-6 text-center text-sm text-muted">
                        © {new Date().getFullYear()} BookMyDoc. Healthcare software, thoughtfully designed.
                    </footer>
                </div>
            </div>
        </>
    );
}
