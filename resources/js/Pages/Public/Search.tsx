import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import { PageProps, Paginator } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

type DoctorCard = {
    id: number;
    name: string;
    specialist: string | null;
    consultation_fee: string | number | null;
    bio: string | null;
    tenant?: { id: number; name: string; slug: string; city: string | null; address?: string | null };
};

export default function Search({
    doctors,
    filters,
    cities,
    specialties,
}: PageProps<{
    doctors: Paginator<DoctorCard>;
    filters: { q?: string; city?: string; specialty?: string };
    cities: string[];
    specialties: string[];
}>) {
    const [q, setQ] = useState(filters.q ?? '');
    const [city, setCity] = useState(filters.city ?? '');
    const [specialty, setSpecialty] = useState(filters.specialty ?? '');

    const apply = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('public.search'), { q, city, specialty }, { preserveState: true });
    };

    return (
        <MarketplaceLayout>
            <Head title="Search doctors" />

            <div className="mx-auto max-w-6xl px-6 py-10">
                <h1 className="font-display text-3xl font-semibold text-ink">Find a doctor</h1>
                <p className="mt-2 text-muted">Search across cities, specialties, and clinics.</p>

                <form onSubmit={apply} className="mt-8 grid gap-3 rounded-xl border border-slate-200/80 bg-white p-4 sm:grid-cols-4">
                    <input
                        className="input-field sm:col-span-2"
                        placeholder="Name, specialty, or clinic"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                    <select className="input-field" value={city} onChange={(e) => setCity(e.target.value)}>
                        <option value="">All cities</option>
                        {cities.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                    <select className="input-field" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                        <option value="">All specialties</option>
                        {specialties.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <button type="submit" className="btn-brand sm:col-span-4 sm:w-fit">
                        Search
                    </button>
                </form>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {doctors.data.map((d) => (
                        <Link
                            key={d.id}
                            href={route('public.doctors.show', d.id)}
                            className="rounded-xl border border-slate-200/80 bg-white p-5 transition hover:border-brand/40 hover:shadow-sm"
                        >
                            <p className="font-display text-lg font-semibold">{d.name}</p>
                            <p className="mt-1 text-sm text-brand-dark">{d.specialist ?? 'General'}</p>
                            <p className="mt-3 text-xs text-muted">
                                {d.tenant?.name}
                                {d.tenant?.city ? ` · ${d.tenant.city}` : ''}
                            </p>
                            {d.consultation_fee != null && (
                                <p className="mt-2 text-sm font-medium">₹{Number(d.consultation_fee)}</p>
                            )}
                        </Link>
                    ))}
                </div>
                {doctors.data.length === 0 && (
                    <p className="mt-6 text-sm text-muted">No doctors found. Try another city or specialty.</p>
                )}
            </div>
        </MarketplaceLayout>
    );
}
