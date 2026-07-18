import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import StatCard from '@/Components/ui/StatCard';
import PatientLayout from '@/Layouts/PatientLayout';
import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';

interface AppointmentRow {
    id: number;
    appointment_date: string;
    appointment_time?: string;
    status: string;
    reason?: string;
    doctor?: { name: string };
}

interface InvoiceRow {
    id: number;
    invoice_no: string;
    invoice_date: string;
    total: number;
    paid: number;
    balance: number;
    status: string;
}

export default function Dashboard({
    upcomingAppointments,
    recentAppointments,
    invoices,
    stats,
}: PageProps<{
    upcomingAppointments: AppointmentRow[];
    recentAppointments: AppointmentRow[];
    invoices: InvoiceRow[];
    stats: { upcoming: number; outstanding: number };
}>) {
    return (
        <PatientLayout>
            <Head title="My Health Portal" />
            <PageHeader
                title="My Health Portal"
                description="View appointments, visit history, and billing."
            />

            <div className="mb-8 grid gap-4 sm:grid-cols-2">
                <StatCard label="Upcoming Appointments" value={stats.upcoming} tone="brand" />
                <StatCard
                    label="Outstanding Balance"
                    value={`₹${Number(stats.outstanding).toLocaleString()}`}
                    tone={stats.outstanding > 0 ? 'warning' : 'success'}
                />
            </div>

            <section className="mb-8">
                <h2 className="mb-3 font-display text-lg font-semibold text-ink">
                    Upcoming Appointments
                </h2>
                <DataTable
                    columns={[
                        { key: 'appointment_date', label: 'Date' },
                        { key: 'appointment_time', label: 'Time' },
                        {
                            key: 'doctor',
                            label: 'Doctor',
                            render: (row) => (row.doctor as { name?: string })?.name ?? '—',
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
                    data={upcomingAppointments as unknown as Record<string, unknown>[]}
                    emptyMessage="No upcoming appointments."
                />
            </section>

            <section className="mb-8">
                <h2 className="mb-3 font-display text-lg font-semibold text-ink">
                    Recent Visits
                </h2>
                <DataTable
                    columns={[
                        { key: 'appointment_date', label: 'Date' },
                        {
                            key: 'doctor',
                            label: 'Doctor',
                            render: (row) => (row.doctor as { name?: string })?.name ?? '—',
                        },
                        { key: 'reason', label: 'Reason' },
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
                    emptyMessage="No recent visits."
                />
            </section>

            <section>
                <h2 className="mb-3 font-display text-lg font-semibold text-ink">
                    Invoices
                </h2>
                <DataTable
                    columns={[
                        { key: 'invoice_no', label: 'Invoice #' },
                        { key: 'invoice_date', label: 'Date' },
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
                    ]}
                    data={invoices as unknown as Record<string, unknown>[]}
                    emptyMessage="No invoices on file."
                />
            </section>
        </PatientLayout>
    );
}
