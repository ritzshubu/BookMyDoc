import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';

interface InvoiceItem {
    id: number;
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
}

interface Payment {
    id: number;
    receipt_no: string;
    amount: number;
    method: string;
    paid_at: string;
    reference?: string;
}

interface Invoice {
    id: number;
    invoice_no: string;
    invoice_date: string;
    module: string;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    paid: number;
    balance: number;
    status: string;
    notes?: string;
    patient?: { first_name: string; last_name?: string; mrn: string };
    items?: InvoiceItem[];
    payments?: Payment[];
}

export default function Show({ invoice }: PageProps<{ invoice: Invoice }>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    const paymentForm = useForm({
        amount: invoice.balance > 0 ? invoice.balance.toString() : '',
        method: 'cash',
        reference: '',
        paid_at: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const submitPayment = (e: FormEvent) => {
        e.preventDefault();
        paymentForm.post(route('tenant.billing.payments.store', [slug, invoice.id]));
    };

    return (
        <TenantLayout>
            <Head title={`Invoice ${invoice.invoice_no}`} />
            <PageHeader
                title={`Invoice ${invoice.invoice_no}`}
                description={`${invoice.patient?.first_name ?? ''} ${invoice.patient?.last_name ?? ''} — ${invoice.patient?.mrn ?? ''}`}
                actions={<Badge variant={statusVariant(invoice.status)}>{invoice.status}</Badge>}
            />

            <div className="mb-6 grid gap-4 sm:grid-cols-4">
                {[
                    { label: 'Subtotal', value: invoice.subtotal },
                    { label: 'Discount', value: invoice.discount },
                    { label: 'Tax', value: invoice.tax },
                    { label: 'Total', value: invoice.total },
                ].map((item) => (
                    <div key={item.label} className="card p-4">
                        <p className="text-xs uppercase text-muted">{item.label}</p>
                        <p className="mt-1 font-semibold text-ink">₹{item.value}</p>
                    </div>
                ))}
            </div>

            <section className="mb-6">
                <h3 className="mb-3 font-display font-semibold text-ink">Line Items</h3>
                <DataTable
                    columns={[
                        { key: 'description', label: 'Description' },
                        { key: 'quantity', label: 'Qty' },
                        {
                            key: 'unit_price',
                            label: 'Unit Price',
                            render: (row) => `₹${row.unit_price}`,
                        },
                        {
                            key: 'total',
                            label: 'Total',
                            render: (row) => `₹${row.total}`,
                        },
                    ]}
                    data={invoice.items ?? []}
                />
            </section>

            <section className="mb-6">
                <h3 className="mb-3 font-display font-semibold text-ink">Payments</h3>
                <DataTable
                    columns={[
                        { key: 'receipt_no', label: 'Receipt #' },
                        {
                            key: 'amount',
                            label: 'Amount',
                            render: (row) => `₹${row.amount}`,
                        },
                        { key: 'method', label: 'Method' },
                        { key: 'paid_at', label: 'Paid At' },
                    ]}
                    data={invoice.payments ?? []}
                    emptyMessage="No payments recorded."
                />
            </section>

            {invoice.balance > 0 && (
                <form onSubmit={submitPayment} className="card max-w-xl space-y-4 p-6">
                    <h3 className="font-display font-semibold text-ink">
                        Record Payment — Balance ₹{invoice.balance}
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="Amount *" />
                            <input type="number" min="0.01" step="0.01" className="input-field mt-1" value={paymentForm.data.amount} onChange={(e) => paymentForm.setData('amount', e.target.value)} required />
                            <InputError message={paymentForm.errors.amount} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="Method *" />
                            <select className="input-field mt-1" value={paymentForm.data.method} onChange={(e) => paymentForm.setData('method', e.target.value)}>
                                {['cash', 'card', 'upi', 'bank', 'cheque', 'other'].map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <InputLabel value="Reference" />
                            <input className="input-field mt-1" value={paymentForm.data.reference} onChange={(e) => paymentForm.setData('reference', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Paid At" />
                            <input type="date" className="input-field mt-1" value={paymentForm.data.paid_at} onChange={(e) => paymentForm.setData('paid_at', e.target.value)} />
                        </div>
                    </div>
                    <button type="submit" disabled={paymentForm.processing} className="btn-brand">
                        Record Payment
                    </button>
                </form>
            )}
        </TenantLayout>
    );
}
