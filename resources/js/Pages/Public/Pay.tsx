import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import { PageProps } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

type Booking = {
    token: string;
    date: string | null;
    time: string | null;
    amount: number;
    doctor: { name?: string | null; specialist?: string | null };
    clinic: { name?: string | null; city?: string | null };
    patient: { name?: string | null; phone?: string | null; email?: string | null };
};

export default function Pay({
    booking,
    upi,
}: PageProps<{
    booking: Booking;
    upi: { vpa: string; name: string };
}>) {
    const { data, setData, post, processing, errors } = useForm<{
        upi_reference: string;
        proof: File | null;
    }>({
        upi_reference: '',
        proof: null,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('public.bookings.pay.store', booking.token), {
            forceFormData: true,
        });
    };

    return (
        <MarketplaceLayout>
            <Head title="Pay via UPI" />

            <div className="mx-auto max-w-3xl px-6 py-10">
                <h1 className="font-display text-3xl font-semibold text-ink">Pay via UPI</h1>
                <p className="mt-2 text-muted">
                    Send ₹{booking.amount} to the clinic UPI ID, then upload your payment screenshot for review.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
                        <p className="text-xs uppercase tracking-wide text-muted">Pay to</p>
                        <p className="mt-2 font-display text-xl font-semibold text-ink">{upi.name}</p>
                        <p className="mt-1 break-all font-mono text-lg text-brand-dark">{upi.vpa}</p>
                        <p className="mt-4 text-2xl font-semibold">₹{booking.amount}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-muted">
                        <p className="font-medium text-ink">Booking summary</p>
                        <p className="mt-3">{booking.doctor.name}</p>
                        <p>{booking.doctor.specialist}</p>
                        <p className="mt-2">
                            {booking.clinic.name}
                            {booking.clinic.city ? ` · ${booking.clinic.city}` : ''}
                        </p>
                        <p className="mt-2">
                            {booking.date} {booking.time ? `at ${booking.time}` : ''}
                        </p>
                        <p className="mt-2">{booking.patient.name} · {booking.patient.phone}</p>
                    </div>
                </div>

                <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6">
                    <div>
                        <InputLabel value="UPI transaction / reference ID (optional)" />
                        <input
                            className="input-field mt-1"
                            value={data.upi_reference}
                            onChange={(e) => setData('upi_reference', e.target.value)}
                            placeholder="e.g. 123456789012"
                        />
                        <InputError message={errors.upi_reference} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel value="Upload UPI payment screenshot *" />
                        <input
                            type="file"
                            accept="image/*,.pdf"
                            className="mt-2 block w-full text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-brand/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-dark"
                            onChange={(e) => setData('proof', e.target.files?.[0] ?? null)}
                        />
                        <InputError message={errors.proof} className="mt-1" />
                        <p className="mt-2 text-xs text-muted">JPG, PNG, WebP or PDF up to 5 MB.</p>
                    </div>

                    <button type="submit" disabled={processing || !data.proof} className="btn-brand w-full py-3 sm:w-auto">
                        Submit for clinic review
                    </button>
                </form>
            </div>
        </MarketplaceLayout>
    );
}
