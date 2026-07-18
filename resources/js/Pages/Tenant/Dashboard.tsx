import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import StatCard from '@/Components/ui/StatCard';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

interface AppointmentRow {
    id: number;
    appointment_time?: string;
    status: string;
    patient?: { first_name: string; last_name?: string; mrn: string };
    doctor?: { name: string };
}

export default function Dashboard({
    stats,
    recentAppointments,
}: PageProps<{
    stats: {
        patients_today: number;
        appointments_today: number;
        open_opd: number;
        unpaid_invoices: number;
        collection_today: number;
    };
    recentAppointments: AppointmentRow[];
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    return (
        <TenantLayout>
            <Head title="Dashboard" />
            <PageHeader
                title="Dashboard"
                description={`Today's overview for ${tenant?.name ?? 'your clinic'}.`}
                actions={
                    <Link href={route('tenant.patients.create', slug)} className="btn-brand">
                        Register Patient
                    </Link>
                }
            />

            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <StatCard label="New Patients Today" value={stats.patients_today} tone="brand" />
                <StatCard label="Appointments Today" value={stats.appointments_today} />
                <StatCard label="Open OPD" value={stats.open_opd} tone="warning" />
                <StatCard label="Unpaid Invoices" value={stats.unpaid_invoices} tone="warning" />
                <StatCard
                    label="Collection Today"
                    value={`₹${Number(stats.collection_today).toLocaleString()}`}
                    tone="success"
                />
            </div>

            <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-ink">
                        Today's Appointments
                    </h2>
                    <Link
                        href={route('tenant.appointments.index', slug)}
                        className="text-sm text-brand hover:text-brand-dark"
                    >
                        View all
                    </Link>
                </div>
                <DataTable
                    columns={[
                        {
                            key: 'time',
                            label: 'Time',
                            render: (row) => (row.appointment_time as string) ?? '-',
                        },
                        {
                            key: 'patient',
                            label: 'Patient',
                            render: (row) => {
                                const p = row.patient as AppointmentRow['patient'];
                                return p ? `${p.first_name} ${p.last_name ?? ''}`.trim() : '-';
                            },
                        },
                        {
                            key: 'doctor',
                            label: 'Doctor',
                            render: (row) => (row.doctor as { name?: string })?.name ?? '-',
                        },
                        {
                            key: 'status',
                            label: 'Status',
                            render: (row) => (
                                <Badge variant={statusVariant(row.status as string)}>
                                    {String(row.status).replace('_', ' ')}
                                </Badge>
                            ),
                        },
                    ]}
                    data={recentAppointments as unknown as Record<string, unknown>[]}
                    emptyMessage="No appointments scheduled for today."
                />
            </div>
        </TenantLayout>
    );
}
