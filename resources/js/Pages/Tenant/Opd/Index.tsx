import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Paginator } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';

interface VisitRow {
    id: number;
    case_id: string;
    visited_at: string;
    status: string;
    patient?: { first_name: string; last_name?: string; mrn: string };
    doctor?: { name: string };
}

export default function Index({
    visits,
    filters,
}: PageProps<{
    visits: Paginator<VisitRow>;
    filters: { status?: string };
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    return (
        <TenantLayout>
            <Head title="OPD" />
            <PageHeader
                title="OPD Visits"
                description="Outpatient department case management."
                actions={
                    <Link href={route('tenant.opd.create', slug)} className="btn-brand">
                        Open OPD Visit
                    </Link>
                }
            />

            <div className="mb-4 flex gap-2">
                {['', 'open', 'discharged'].map((status) => (
                    <button
                        key={status || 'all'}
                        type="button"
                        onClick={() =>
                            router.get(route('tenant.opd.index', slug), status ? { status } : {}, { preserveState: true })
                        }
                        className={`rounded-lg px-3 py-1.5 text-sm capitalize ${
                            (filters.status ?? '') === status
                                ? 'bg-brand/10 font-medium text-brand-dark'
                                : 'bg-white text-muted ring-1 ring-slate-200 hover:text-ink'
                        }`}
                    >
                        {status || 'All'}
                    </button>
                ))}
            </div>

            <DataTable
                columns={[
                    { key: 'case_id', label: 'Case ID' },
                    {
                        key: 'patient',
                        label: 'Patient',
                        render: (row) => {
                            const p = row.patient as VisitRow['patient'];
                            return p ? `${p.first_name} ${p.last_name ?? ''}`.trim() : '-';
                        },
                    },
                    {
                        key: 'doctor',
                        label: 'Doctor',
                        render: (row) => (row.doctor as { name?: string })?.name ?? '-',
                    },
                    { key: 'visited_at', label: 'Visited At' },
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
                            <Link href={route('tenant.opd.show', [slug, row.id])} className="text-sm text-brand hover:text-brand-dark">
                                Open
                            </Link>
                        ),
                    },
                ]}
                data={visits.data as unknown as Record<string, unknown>[]}
            />
        </TenantLayout>
    );
}
