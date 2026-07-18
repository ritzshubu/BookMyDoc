import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import StatCard from '@/Components/ui/StatCard';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import { FormEvent, useState } from 'react';

interface PaymentRow {
    id: number;
    amount: number;
    method: string;
    paid_at: string;
    receipt_no?: string;
    patient?: { first_name: string; last_name?: string };
    invoice?: { invoice_no: string };
}

export default function DailyCollection({
    date,
    payments,
    summary,
}: PageProps<{
    date: string;
    payments: PaymentRow[];
    summary: {
        total: number;
        count: number;
        by_method: Record<string, number>;
    };
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const [filterDate, setFilterDate] = useState(date);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('tenant.reports.daily', slug), { date: filterDate });
    };

    return (
        <TenantLayout>
            <Head title="Daily Collection" />
            <PageHeader title="Daily Collection" description="Payment receipts for the selected date." />

            <form onSubmit={submit} className="mb-6 flex items-end gap-2">
                <div>
                    <InputLabel value="Date" />
                    <input type="date" className="input-field mt-1" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
                </div>
                <button type="submit" className="btn-outline">Run Report</button>
            </form>

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <StatCard label="Total Collected" value={`₹${Number(summary.total).toLocaleString()}`} tone="success" />
                <StatCard label="Transactions" value={summary.count} tone="brand" />
                <StatCard
                    label="Top Method"
                    value={
                        Object.entries(summary.by_method ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '-'
                    }
                />
            </div>

            <DataTable
                columns={[
                    { key: 'receipt_no', label: 'Receipt #' },
                    {
                        key: 'patient',
                        label: 'Patient',
                        render: (row) => {
                            const p = row.patient as PaymentRow['patient'];
                            return p ? `${p.first_name} ${p.last_name ?? ''}`.trim() : '-';
                        },
                    },
                    {
                        key: 'invoice',
                        label: 'Invoice',
                        render: (row) => (row.invoice as { invoice_no?: string })?.invoice_no ?? '-',
                    },
                    {
                        key: 'amount',
                        label: 'Amount',
                        render: (row) => `₹${row.amount}`,
                    },
                    { key: 'method', label: 'Method' },
                    { key: 'paid_at', label: 'Paid At' },
                ]}
                data={payments as unknown as Record<string, unknown>[]}
            />
        </TenantLayout>
    );
}
