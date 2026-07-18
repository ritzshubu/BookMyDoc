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

type Clinic = {
    id: number;
    name: string;
    slug: string;
    city: string | null;
    address: string | null;
    phone: string | null;
};

export default function City({
    city,
    clinics,
    doctors,
    specialties,
    filters,
}: PageProps<{
    city: string;
    clinics: Clinic[];
    doctors: Paginator<DoctorCard>;
    specialties: string[];
    filters: { q: string; specialty: string };
}>) {
    const [q, setQ] = useState(filters.q ?? '');
    const [specialty, setSpecialty] = useState(filters.specialty ?? '');

    const apply = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('public.city', city), { q, specialty }, { preserveState: true });
    };

    return (
        <MarketplaceLayout>
            <Head title={`Doctors in ${city}`} />

            <div className="mx-auto max-w-6xl px-6 py-10">
                <p className="text-sm font-medium text-brand-dark">{city}</p>
                <h1 className="mt-1 font-display text-3xl font-semibold text-ink sm:text-4xl">
                    Doctors & clinics
                </h1>
                <p className="mt-2 max-w-2xl text-muted">
                    Filter by specialty, review profiles, and book a slot — no login required until payment proof.
                </p>

                <form onSubmit={apply} className="mt-8 flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-4 sm:flex-row">
                    <input
                        className="input-field flex-1"
                        placeholder="Search doctor name"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                    <select className="input-field sm:w-56" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                        <option value="">All specialties</option>
                        {specialties.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <button type="submit" className="btn-brand">
                        Filter
                    </button>
                </form>

                {clinics.length > 0 && (
                    <div className="mt-10">
                        <h2 className="font-display text-xl font-semibold">Clinics in {city}</h2>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {clinics.map((c) => (
                                <div key={c.id} className="rounded-xl border border-slate-200/80 bg-white px-5 py-4">
                                    <p className="font-display font-semibold text-ink">{c.name}</p>
                                    <p className="mt-1 text-sm text-muted">{c.address || c.city}</p>
                                    {c.phone && <p className="mt-1 text-sm text-muted">{c.phone}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-10">
                    <h2 className="font-display text-xl font-semibold">Doctors</h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {doctors.data.map((d) => (
                            <Link
                                key={d.id}
                                href={route('public.doctors.show', d.id)}
                                className="rounded-xl border border-slate-200/80 bg-white p-5 transition hover:border-brand/40 hover:shadow-sm"
                            >
                                <p className="font-display text-lg font-semibold">{d.name}</p>
                                <p className="mt-1 text-sm text-brand-dark">{d.specialist ?? 'General'}</p>
                                <p className="mt-3 text-xs text-muted">{d.tenant?.name}</p>
                                {d.consultation_fee != null && (
                                    <p className="mt-2 text-sm font-medium">₹{Number(d.consultation_fee)}</p>
                                )}
                            </Link>
                        ))}
                    </div>
                    {doctors.data.length === 0 && (
                        <p className="mt-4 text-sm text-muted">No doctors match these filters.</p>
                    )}
                </div>
            </div>
        </MarketplaceLayout>
    );
}
