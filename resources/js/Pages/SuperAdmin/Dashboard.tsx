import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import StatCard from '@/Components/ui/StatCard';
import Badge, { statusVariant } from '@/Components/ui/Badge';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';

interface TenantRow {
    id: number;
    name: string;
    slug: string;
    status: string;
    plan?: { name: string };
    created_at?: string;
}

export default function Dashboard({
    stats,
    recentTenants,
}: PageProps<{
    stats: {
        tenants: number;
        active_tenants: number;
        plans: number;
        users: number;
    };
    recentTenants: TenantRow[];
}>) {
    return (
        <SuperAdminLayout>
            <Head title="Super Admin Dashboard" />
            <PageHeader
                title="Platform Overview"
                description="Monitor clinics, plans, and platform activity."
            />

            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Clinics" value={stats.tenants} tone="brand" />
                <StatCard label="Active / Trial" value={stats.active_tenants} tone="success" />
                <StatCard label="Plans" value={stats.plans} />
                <StatCard label="Staff Users" value={stats.users} />
            </div>

            <div className="card p-6">
                <h2 className="mb-4 font-display text-lg font-semibold text-ink">
                    Recent Clinics
                </h2>
                <DataTable
                    columns={[
                        { key: 'name', label: 'Name' },
                        { key: 'slug', label: 'Slug' },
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
                            key: 'plan',
                            label: 'Plan',
                            render: (row) => row.plan?.name ?? '-',
                        },
                    ]}
                    data={recentTenants}
                />
            </div>
        </SuperAdminLayout>
    );
}
