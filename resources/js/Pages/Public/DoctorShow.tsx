import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Doctor = {
    id: number;
    name: string;
    specialist: string | null;
    consultation_fee: string | number | null;
    bio: string | null;
    tenant?: {
        id: number;
        name: string;
        slug: string;
        city: string | null;
        address?: string | null;
        phone?: string | null;
        email?: string | null;
    } | null;
};

export default function DoctorShow({ doctor }: PageProps<{ doctor: Doctor }>) {
    return (
        <MarketplaceLayout>
            <Head title={doctor.name} />

            <div className="mx-auto max-w-4xl px-6 py-10">
                <Link href={route('public.search')} className="text-sm text-brand-dark hover:underline">
                    ← All doctors
                </Link>

                <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-8">
                    <p className="text-sm font-medium text-brand-dark">{doctor.specialist ?? 'General'}</p>
                    <h1 className="mt-1 font-display text-3xl font-semibold text-ink sm:text-4xl">
                        {doctor.name}
                    </h1>
                    <p className="mt-3 text-muted">
                        {doctor.tenant?.name}
                        {doctor.tenant?.city ? ` · ${doctor.tenant.city}` : ''}
                    </p>
                    {doctor.tenant?.address && (
                        <p className="mt-1 text-sm text-muted">{doctor.tenant.address}</p>
                    )}

                    {doctor.consultation_fee != null && (
                        <p className="mt-6 text-lg font-semibold text-ink">
                            Consultation ₹{Number(doctor.consultation_fee)}
                        </p>
                    )}

                    {doctor.bio && (
                        <div className="mt-6 border-t border-slate-100 pt-6">
                            <h2 className="font-display text-lg font-semibold">About</h2>
                            <p className="mt-2 whitespace-pre-line text-muted">{doctor.bio}</p>
                        </div>
                    )}

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link href={route('public.doctors.book', doctor.id)} className="btn-brand px-6 py-3 text-base">
                            Book appointment
                        </Link>
                        {doctor.tenant?.city && (
                            <Link href={route('public.city', doctor.tenant.city)} className="btn-outline px-6 py-3 text-base">
                                More in {doctor.tenant.city}
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </MarketplaceLayout>
    );
}
