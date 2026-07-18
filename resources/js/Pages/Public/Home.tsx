import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import { PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

type CityRow = { city: string; clinics_count: number };
type DoctorCard = {
    id: number;
    name: string;
    specialist: string | null;
    consultation_fee: string | number | null;
    bio: string | null;
    tenant?: { id: number; name: string; slug: string; city: string | null; address?: string | null };
};

export default function Home({
    cities,
    specialties,
    featuredDoctors,
    filters,
}: PageProps<{
    cities: CityRow[];
    specialties: string[];
    featuredDoctors: DoctorCard[];
    filters: { q: string; specialty: string; city: string };
}>) {
    const [q, setQ] = useState(filters.q ?? '');
    const [city, setCity] = useState(filters.city ?? '');
    const [specialty, setSpecialty] = useState(filters.specialty ?? '');

    const search = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('public.search'), { q, city, specialty }, { preserveState: true });
    };

    return (
        <MarketplaceLayout>
            <Head title="BookMyDoc — Find doctors in your city" />

            <section className="relative overflow-hidden">
                <div className="mx-auto grid min-h-[72vh] max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr]">
                    <div>
                        <p className="font-display text-5xl font-bold tracking-tight text-brand-dark sm:text-6xl lg:text-7xl">
                            BookMyDoc
                        </p>
                        <h1 className="mt-4 max-w-xl font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
                            Find the right doctor in your city — book without an account
                        </h1>
                        <p className="mt-4 max-w-lg text-base text-muted sm:text-lg">
                            Filter by city and specialty, pick a slot, pay via UPI, and get confirmation once the clinic verifies your payment.
                        </p>

                        <form onSubmit={search} className="mt-8 space-y-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm">
                            <div className="grid gap-3 sm:grid-cols-3">
                                <input
                                    className="input-field"
                                    placeholder="Doctor or clinic"
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                />
                                <select className="input-field" value={city} onChange={(e) => setCity(e.target.value)}>
                                    <option value="">All cities</option>
                                    {cities.map((c) => (
                                        <option key={c.city} value={c.city}>
                                            {c.city}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    className="input-field"
                                    value={specialty}
                                    onChange={(e) => setSpecialty(e.target.value)}
                                >
                                    <option value="">All specialties</option>
                                    {specialties.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button type="submit" className="btn-brand w-full sm:w-auto">
                                Search doctors
                            </button>
                        </form>
                    </div>

                    <div className="relative hidden min-h-[22rem] lg:block">
                        <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-teal-700 via-teal-600 to-slate-800" />
                        <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_45%)]" />
                        <div className="absolute inset-x-8 bottom-8 rounded-2xl bg-white/10 p-6 text-white backdrop-blur">
                            <p className="font-display text-xl font-semibold">No login to browse or book</p>
                            <p className="mt-2 text-sm text-teal-50/90">
                                Upload UPI payment proof. Clinic reviews. You get notified when confirmed.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-6 pb-8">
                <h2 className="font-display text-2xl font-semibold text-ink">Browse by city</h2>
                <p className="mt-1 text-sm text-muted">Clinics and doctors listed where they practice.</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {cities.length === 0 && (
                        <p className="text-sm text-muted">No cities listed yet.</p>
                    )}
                    {cities.map((c) => (
                        <Link
                            key={c.city}
                            href={route('public.city', c.city)}
                            className="group rounded-xl border border-slate-200/80 bg-white px-5 py-4 transition hover:border-brand/40 hover:shadow-sm"
                        >
                            <p className="font-display text-lg font-semibold text-ink group-hover:text-brand-dark">
                                {c.city}
                            </p>
                            <p className="mt-1 text-sm text-muted">
                                {c.clinics_count} clinic{c.clinics_count === 1 ? '' : 's'}
                            </p>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-6 py-10">
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <h2 className="font-display text-2xl font-semibold text-ink">Featured doctors</h2>
                        <p className="mt-1 text-sm text-muted">Start with a specialist who fits your need.</p>
                    </div>
                    <Link href={route('public.search')} className="text-sm font-medium text-brand-dark hover:underline">
                        View all
                    </Link>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {featuredDoctors.map((d) => (
                        <Link
                            key={d.id}
                            href={route('public.doctors.show', d.id)}
                            className="rounded-xl border border-slate-200/80 bg-white p-5 transition hover:border-brand/40 hover:shadow-sm"
                        >
                            <p className="font-display text-lg font-semibold text-ink">{d.name}</p>
                            <p className="mt-1 text-sm text-brand-dark">{d.specialist ?? 'General'}</p>
                            <p className="mt-3 text-xs text-muted">
                                {d.tenant?.name}
                                {d.tenant?.city ? ` · ${d.tenant.city}` : ''}
                            </p>
                            {d.consultation_fee != null && (
                                <p className="mt-2 text-sm font-medium text-ink">₹{Number(d.consultation_fee)}</p>
                            )}
                        </Link>
                    ))}
                </div>
            </section>
        </MarketplaceLayout>
    );
}
