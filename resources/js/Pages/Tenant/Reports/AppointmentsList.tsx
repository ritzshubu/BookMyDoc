import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import StatCard from '@/Components/ui/StatCard';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Paginator } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import { FormEvent, useState } from 'react';

interface AppointmentRow {
    id: number;
    appointment_date: string;
    appointment_time?: string;
    status: string;
    patient?: { first_name: string; last_name?: string };
    doctor?: { name: string };
}

export default function AppointmentsList({
    appointments,
    filters,
    summary,
}: PageProps<{
    appointments: Paginator<AppointmentRow>;
    filters: { from?: string; to?: string; status?: string; doctor_id?: string };
    summary: { total: number; by_status: Record<string, number> };
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const [from, setFrom] = useState(filters.from ?? new Date().toISOString().slice(0, 10));
    const [to, setTo] = useState(filters.to ?? new Date().toISOString().slice(0, 10));
    const [status, setStatus] = useState(filters.status ?? '');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('tenant.reports.appointments', slug), {
            from,
            to,
            ...(status ? { status } : {}),
        });
    };

    return (
        <TenantLayout>
            <Head title="Appointments Report" />
            <PageHeader title="Appointments Report" description="Appointment volume and status breakdown." />

            <form onSubmit={submit} className="mb-6 flex flex-wrap items-end gap-3">
                <div>
                    <InputLabel value="From" />
                    <input type="date" className="input-field mt-1" value={from} onChange={(e) => setFrom(e.target.value)} />
                </div>
                <div>
                    <InputLabel value="To" />
                    <input type="date" className="input-field mt-1" value={to} onChange={(e) => setTo(e.target.value)} />
                </div>
                <div>
                    <InputLabel value="Status" />
                    <select className="input-field mt-1" value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="">All</option>
                        {['scheduled', 'confirmed', 'checked_in', 'completed', 'cancelled', 'no_show'].map((s) => (
                            <option key={s} value={s}>{s.replace('_', ' ')}</option>
                        ))}
                    </select>
                </div>
                <button type="submit" className="btn-outline">Run Report</button>
            </form>

            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Appointments" value={summary.total} tone="brand" />
                {Object.entries(summary.by_status ?? {}).slice(0, 3).map(([key, count]) => (
                    <StatCard key={key} label={key.replace('_', ' ')} value={count} />
                ))}
            </div>

            <DataTable
                columns={[
                    { key: 'appointment_date', label: 'Date' },
                    { key: 'appointment_time', label: 'Time' },
                    {
                        key: 'patient',
                        label: 'Patient',
                        render: (row) => {
                            const p = row.patient as AppointmentRow['patient'];
                            return p ? `${p.first_name} ${p.last_name ?? ''}`.trim() : '—';
                        },
                    },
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
                data={appointments.data as unknown as Record<string, unknown>[]}
            />
        </TenantLayout>
    );
}
