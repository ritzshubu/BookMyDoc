import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

type Doctor = {
    id: number;
    name: string;
    specialist: string | null;
    tenant?: { name: string; city: string | null } | null;
};

export default function Book({
    doctor,
    fee,
}: PageProps<{
    doctor: Doctor;
    fee: number;
    upi: { vpa: string; name: string };
}>) {
    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        phone: '',
        email: '',
        gender: '',
        appointment_date: '',
        appointment_time: '10:00',
        reason: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('public.doctors.book.store', doctor.id));
    };

    return (
        <MarketplaceLayout>
            <Head title={`Book — ${doctor.name}`} />

            <div className="mx-auto max-w-3xl px-6 py-10">
                <Link href={route('public.doctors.show', doctor.id)} className="text-sm text-brand-dark hover:underline">
                    ← {doctor.name}
                </Link>

                <h1 className="mt-4 font-display text-3xl font-semibold text-ink">Book appointment</h1>
                <p className="mt-2 text-muted">
                    No account needed. After you submit, you&apos;ll pay via UPI and upload the payment screenshot.
                </p>

                <div className="mt-4 rounded-xl border border-teal-100 bg-teal-50/80 px-4 py-3 text-sm text-brand-dark">
                    {doctor.name} · {doctor.specialist ?? 'General'}
                    {doctor.tenant?.city ? ` · ${doctor.tenant.city}` : ''} · Fee ₹{fee}
                </div>

                <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="First name" />
                            <input className="input-field mt-1" value={data.first_name} onChange={(e) => setData('first_name', e.target.value)} />
                            <InputError message={errors.first_name} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="Last name" />
                            <input className="input-field mt-1" value={data.last_name} onChange={(e) => setData('last_name', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Phone" />
                            <input className="input-field mt-1" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                            <InputError message={errors.phone} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="Email (for confirmation)" />
                            <input type="email" className="input-field mt-1" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                            <InputError message={errors.email} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="Gender" />
                            <select className="input-field mt-1" value={data.gender} onChange={(e) => setData('gender', e.target.value)}>
                                <option value="">Optional</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div>
                            <InputLabel value="Preferred date" />
                            <input type="date" className="input-field mt-1" value={data.appointment_date} onChange={(e) => setData('appointment_date', e.target.value)} />
                            <InputError message={errors.appointment_date} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="Preferred time" />
                            <input type="time" className="input-field mt-1" value={data.appointment_time} onChange={(e) => setData('appointment_time', e.target.value)} />
                            <InputError message={errors.appointment_time} className="mt-1" />
                        </div>
                        <div className="sm:col-span-2">
                            <InputLabel value="Reason for visit" />
                            <textarea rows={3} className="input-field mt-1" value={data.reason} onChange={(e) => setData('reason', e.target.value)} />
                        </div>
                    </div>

                    <button type="submit" disabled={processing} className="btn-brand w-full py-3 sm:w-auto">
                        Continue to UPI payment
                    </button>
                </form>
            </div>
        </MarketplaceLayout>
    );
}
