import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

interface Patient {
    id: number;
    mrn: string;
    first_name: string;
    last_name?: string;
    gender?: string;
    age?: number;
    blood_group?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    allergies?: string;
    notes?: string;
    is_active: boolean;
    appointments?: Record<string, unknown>[];
    opd_visits?: Record<string, unknown>[];
    opdVisits?: Record<string, unknown>[];
    invoices?: Record<string, unknown>[];
}

export default function Show({ patient }: PageProps<{ patient: Patient }>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const opdVisits = patient.opdVisits ?? patient.opd_visits ?? [];

    return (
        <TenantLayout>
            <Head title={`${patient.first_name} ${patient.last_name ?? ''}`} />
            <PageHeader
                title={`${patient.first_name} ${patient.last_name ?? ''}`.trim()}
                description={`MRN: ${patient.mrn}`}
                actions={
                    <Link href={route('tenant.patients.edit', [slug, patient.id])} className="btn-outline">
                        Edit Patient
                    </Link>
                }
            />

            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { label: 'Gender', value: patient.gender ?? '-' },
                    { label: 'Age', value: patient.age ?? '-' },
                    { label: 'Blood Group', value: patient.blood_group ?? '-' },
                    { label: 'Phone', value: patient.phone ?? '-' },
                ].map((item) => (
                    <div key={item.label} className="card p-4">
                        <p className="text-xs font-medium uppercase text-muted">{item.label}</p>
                        <p className="mt-1 font-medium capitalize text-ink">{item.value}</p>
                    </div>
                ))}
            </div>

            {(patient.allergies || patient.notes) && (
                <div className="mb-6 grid gap-4 lg:grid-cols-2">
                    {patient.allergies && (
                        <div className="card border-amber-200 bg-amber-50/50 p-4">
                            <p className="text-sm font-semibold text-amber-900">Allergies</p>
                            <p className="mt-1 text-sm text-amber-800">{patient.allergies}</p>
                        </div>
                    )}
                    {patient.notes && (
                        <div className="card p-4">
                            <p className="text-sm font-semibold text-ink">Notes</p>
                            <p className="mt-1 text-sm text-muted">{patient.notes}</p>
                        </div>
                    )}
                </div>
            )}

            <section className="mb-6">
                <h2 className="mb-3 font-display text-lg font-semibold text-ink">Appointments</h2>
                <DataTable
                    columns={[
                        { key: 'appointment_date', label: 'Date' },
                        { key: 'appointment_time', label: 'Time' },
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
                    data={(patient.appointments ?? []) as Record<string, unknown>[]}
                    emptyMessage="No appointments on record."
                />
            </section>

            <section className="mb-6">
                <h2 className="mb-3 font-display text-lg font-semibold text-ink">OPD Visits</h2>
                <DataTable
                    columns={[
                        { key: 'case_id', label: 'Case ID' },
                        { key: 'visited_at', label: 'Visited At' },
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
                                    {String(row.status)}
                                </Badge>
                            ),
                        },
                    ]}
                    data={opdVisits as Record<string, unknown>[]}
                    emptyMessage="No OPD visits on record."
                />
            </section>

            <section>
                <h2 className="mb-3 font-display text-lg font-semibold text-ink">Invoices</h2>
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
                            key: 'status',
                            label: 'Status',
                            render: (row) => (
                                <Badge variant={statusVariant(row.status as string)}>
                                    {String(row.status)}
                                </Badge>
                            ),
                        },
                    ]}
                    data={(patient.invoices ?? []) as Record<string, unknown>[]}
                    emptyMessage="No invoices on record."
                />
            </section>
        </TenantLayout>
    );
}
