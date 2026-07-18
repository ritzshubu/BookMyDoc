import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Paginator } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface PatientRow {
    id: number;
    mrn: string;
    first_name: string;
    last_name?: string;
    phone?: string;
    gender?: string;
    is_active: boolean;
}

export default function Index({
    patients,
    filters,
}: PageProps<{
    patients: Paginator<PatientRow>;
    filters: { search?: string };
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const [search, setSearch] = useState(filters.search ?? '');

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('tenant.patients.index', slug), { search }, { preserveState: true });
    };

    return (
        <TenantLayout>
            <Head title="Patients" />
            <PageHeader
                title="Patients"
                description="Search and manage patient records."
                actions={
                    <Link href={route('tenant.patients.create', slug)} className="btn-brand">
                        Register Patient
                    </Link>
                }
            />

            <form onSubmit={submitSearch} className="mb-4 flex gap-2">
                <input
                    type="search"
                    placeholder="Search MRN, name, phone..."
                    className="input-field max-w-md"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <button type="submit" className="btn-outline">
                    Search
                </button>
            </form>

            <DataTable
                columns={[
                    { key: 'mrn', label: 'MRN' },
                    {
                        key: 'name',
                        label: 'Name',
                        render: (row) =>
                            `${row.first_name} ${(row.last_name as string) ?? ''}`.trim(),
                    },
                    { key: 'phone', label: 'Phone' },
                    { key: 'gender', label: 'Gender' },
                    {
                        key: 'is_active',
                        label: 'Status',
                        render: (row) => (
                            <Badge variant={row.is_active ? 'success' : 'default'}>
                                {row.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                        ),
                    },
                    {
                        key: 'actions',
                        label: '',
                        render: (row) => (
                            <Link
                                href={route('tenant.patients.show', [slug, row.id])}
                                className="text-sm text-brand hover:text-brand-dark"
                            >
                                View
                            </Link>
                        ),
                    },
                ]}
                data={patients.data as unknown as Record<string, unknown>[]}
            />
        </TenantLayout>
    );
}
