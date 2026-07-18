import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Paginator } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';

type PaymentRow = {
    id: number;
    amount: number;
    reference: string | null;
    review_status: string | null;
    paid_at: string | null;
    reviewed_at: string | null;
    proof_url: string | null;
    patient: { name: string; phone: string | null; email: string | null } | null;
    invoice: { invoice_no: string; total: number } | null;
    appointment: {
        id: number;
        date: string | null;
        time: string | null;
        status: string;
        doctor: { id: number; name: string; specialist: string | null } | null;
    } | null;
};

export default function Index({
    payments,
    filters,
}: PageProps<{
    payments: Paginator<PaymentRow>;
    filters: { status: string };
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    const setStatus = (status: string) => {
        router.get(route('tenant.booking-payments.index', slug), { status }, { preserveState: true });
    };

    const approve = (id: number) => {
        if (confirm('Approve this UPI payment and confirm the appointment?')) {
            router.post(route('tenant.booking-payments.approve', [slug, id]));
        }
    };

    const reject = (id: number) => {
        const reason = prompt('Rejection reason (optional)') ?? '';
        router.post(route('tenant.booking-payments.reject', [slug, id]), { reason });
    };

    return (
        <TenantLayout>
            <Head title="Online booking payments" />
            <PageHeader
                title="Online booking payments"
                description="Review UPI payment screenshots from guest bookings, then confirm or reject."
            />

            <div className="mb-4 flex flex-wrap gap-2">
                {['pending', 'approved', 'rejected'].map((status) => (
                    <button
                        key={status}
                        type="button"
                        onClick={() => setStatus(status)}
                        className={`rounded-lg px-3 py-1.5 text-sm capitalize ${
                            filters.status === status
                                ? 'bg-brand text-white'
                                : 'border border-slate-200 bg-white text-slate-600'
                        }`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            <div className="space-y-4">
                {payments.data.map((p) => (
                    <div key={p.id} className="card p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <p className="font-display text-lg font-semibold text-ink">
                                    {p.patient?.name ?? 'Patient'}
                                </p>
                                <p className="mt-1 text-sm text-muted">
                                    {p.patient?.phone}
                                    {p.patient?.email ? ` · ${p.patient.email}` : ''}
                                </p>
                                <p className="mt-2 text-sm text-ink">
                                    {p.appointment?.doctor?.name} · {p.appointment?.date}{' '}
                                    {p.appointment?.time ? `at ${p.appointment.time}` : ''}
                                </p>
                                <p className="mt-1 text-sm text-muted">
                                    ₹{p.amount}
                                    {p.reference ? ` · Ref ${p.reference}` : ''}
                                    {p.invoice ? ` · ${p.invoice.invoice_no}` : ''}
                                </p>
                                <p className="mt-1 text-xs capitalize text-muted">
                                    Review: {p.review_status ?? '—'} · Submitted {p.paid_at}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                {p.proof_url && (
                                    <a
                                        href={p.proof_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn-outline"
                                    >
                                        View proof
                                    </a>
                                )}
                                {p.review_status === 'pending' && (
                                    <>
                                        <button type="button" className="btn-brand" onClick={() => approve(p.id)}>
                                            Approve & confirm
                                        </button>
                                        <button type="button" className="btn-outline text-rose-700" onClick={() => reject(p.id)}>
                                            Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                {payments.data.length === 0 && (
                    <p className="text-sm text-muted">No {filters.status} booking payments.</p>
                )}
            </div>
        </TenantLayout>
    );
}
