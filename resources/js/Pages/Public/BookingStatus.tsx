import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Booking = {
    token: string;
    status: string;
    payment_status: string | null;
    date: string | null;
    time: string | null;
    amount: number;
    reason: string | null;
    doctor: { name?: string | null; specialist?: string | null };
    clinic: { name?: string | null; city?: string | null; phone?: string | null };
    patient: { name?: string | null; phone?: string | null; email?: string | null };
    review_status: string | null;
};

function statusCopy(booking: Booking): { title: string; body: string; tone: string } {
    if (booking.status === 'confirmed' || booking.payment_status === 'paid') {
        return {
            title: 'Appointment confirmed',
            body: 'The clinic verified your UPI payment. Please arrive on time. A confirmation email was sent if you provided an email.',
            tone: 'border-teal-200 bg-teal-50 text-brand-dark',
        };
    }
    if (booking.payment_status === 'pending_review' || booking.review_status === 'pending') {
        return {
            title: 'Awaiting clinic review',
            body: 'Your payment proof was uploaded. The clinic will confirm the appointment after verifying the UPI transfer.',
            tone: 'border-amber-200 bg-amber-50 text-amber-900',
        };
    }
    if (booking.payment_status === 'rejected' || booking.status === 'cancelled') {
        return {
            title: 'Payment not accepted',
            body: 'The clinic could not verify this payment. You can book again or contact the clinic.',
            tone: 'border-rose-200 bg-rose-50 text-rose-900',
        };
    }
    if (booking.payment_status === 'awaiting_payment') {
        return {
            title: 'Payment pending',
            body: 'Complete UPI payment and upload your screenshot to continue.',
            tone: 'border-slate-200 bg-slate-50 text-ink',
        };
    }
    return {
        title: 'Booking received',
        body: 'Your booking details are below.',
        tone: 'border-slate-200 bg-white text-ink',
    };
}

export default function BookingStatus({ booking }: PageProps<{ booking: Booking }>) {
    const copy = statusCopy(booking);

    return (
        <MarketplaceLayout>
            <Head title="Booking status" />

            <div className="mx-auto max-w-3xl px-6 py-10">
                <div className={`rounded-2xl border px-5 py-4 ${copy.tone}`}>
                    <h1 className="font-display text-2xl font-semibold">{copy.title}</h1>
                    <p className="mt-2 text-sm opacity-90">{copy.body}</p>
                </div>

                <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6">
                    <h2 className="font-display text-lg font-semibold">Details</h2>
                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="text-muted">Doctor</dt>
                            <dd className="font-medium text-ink">{booking.doctor.name}</dd>
                            <dd className="text-muted">{booking.doctor.specialist}</dd>
                        </div>
                        <div>
                            <dt className="text-muted">Clinic</dt>
                            <dd className="font-medium text-ink">{booking.clinic.name}</dd>
                            <dd className="text-muted">
                                {booking.clinic.city}
                                {booking.clinic.phone ? ` · ${booking.clinic.phone}` : ''}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted">When</dt>
                            <dd className="font-medium text-ink">
                                {booking.date} {booking.time ? `at ${booking.time}` : ''}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted">Amount</dt>
                            <dd className="font-medium text-ink">₹{booking.amount}</dd>
                        </div>
                        <div>
                            <dt className="text-muted">Patient</dt>
                            <dd className="font-medium text-ink">{booking.patient.name}</dd>
                            <dd className="text-muted">{booking.patient.phone}</dd>
                        </div>
                        <div>
                            <dt className="text-muted">Status</dt>
                            <dd className="font-medium capitalize text-ink">
                                {booking.status.replace('_', ' ')}
                                {booking.payment_status ? ` · ${booking.payment_status.replace('_', ' ')}` : ''}
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-6 flex flex-wrap gap-3">
                        {booking.payment_status === 'awaiting_payment' && (
                            <Link href={route('public.bookings.pay', booking.token)} className="btn-brand">
                                Go to payment
                            </Link>
                        )}
                        <Link href={route('home')} className="btn-outline">
                            Back to home
                        </Link>
                    </div>
                </div>
            </div>
        </MarketplaceLayout>
    );
}
