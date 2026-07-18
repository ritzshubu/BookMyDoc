import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Paginator } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';

interface InvoiceRow {
    id: number;
    invoice_no: string;
    invoice_date: string;
    total: number;
    paid: number;
    balance: number;
    status: string;
    patient?: { first_name: string; last_name?: string; mrn: string };
}

export default function Index({
    invoices,
    filters,
}: PageProps<{
    invoices: Paginator<InvoiceRow>;
    filters: { status?: string };
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    return (
        <TenantLayout>
            <Head title="Invoices" />
            <PageHeader
                title="Invoices"
                description="Track billing and payment status."
                actions={
                    <Link href={route('tenant.billing.invoices.create', slug)} className="btn-brand">
                        Create Invoice
                    </Link>
                }
            />

            <div className="mb-4 flex flex-wrap gap-2">
                {['', 'unpaid', 'partial', 'paid'].map((status) => (
                    <button
                        key={status || 'all'}
                        type="button"
                        onClick={() =>
                            router.get(route('tenant.billing.invoices', slug), status ? { status } : {}, { preserveState: true })
                        }
                        className={`rounded-lg px-3 py-1.5 text-sm capitalize ${
                            (filters.status ?? '') === status
                                ? 'bg-brand/10 font-medium text-brand-dark'
                                : 'bg-white text-muted ring-1 ring-slate-200'
                        }`}
                    >
                        {status || 'All'}
                    </button>
                ))}
            </div>

            <DataTable
                columns={[
                    { key: 'invoice_no', label: 'Invoice #' },
                    { key: 'invoice_date', label: 'Date' },
                    {
                        key: 'patient',
                        label: 'Patient',
                        render: (row) => {
                            const p = row.patient as InvoiceRow['patient'];
                            return p ? `${p.first_name} ${p.last_name ?? ''}`.trim() : '-';
                        },
                    },
                    {
                        key: 'total',
                        label: 'Total',
                        render: (row) => `₹${row.total}`,
                    },
                    {
                        key: 'balance',
                        label: 'Balance',
                        render: (row) => `₹${row.balance}`,
                    },
                    {
                        key: 'status',
                        label: 'Status',
                        render: (row) => (
                            <Badge variant={statusVariant(row.status as string)}>
                                {String(row.status)}
                            </Badge>
                        ),
                    },
                    {
                        key: 'actions',
                        label: '',
                        render: (row) => (
                            <Link href={route('tenant.billing.invoices.show', [slug, row.id])} className="text-sm text-brand">
                                View
                            </Link>
                        ),
                    },
                ]}
                data={invoices.data as unknown as Record<string, unknown>[]}
            />
        </TenantLayout>
    );
}
