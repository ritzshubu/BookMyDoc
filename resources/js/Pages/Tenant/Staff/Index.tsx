import Badge from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import FormModal from '@/Components/ui/FormModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Paginator } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface StaffRow {
    id: number;
    name: string;
    email: string;
    phone?: string;
    role_key: string;
    department?: string;
    designation?: string;
    is_active: boolean;
}

export default function Index({
    staff,
    filters,
    roles,
}: PageProps<{
    staff: Paginator<StaffRow>;
    filters: { role_key?: string };
    roles: string[];
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const [showModal, setShowModal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        role_key: 'receptionist',
        specialist: '',
        department: '',
        designation: '',
        is_active: true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('tenant.staff.store', slug), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    return (
        <TenantLayout>
            <Head title="Staff" />
            <PageHeader
                title="Staff"
                description="Manage clinic team members and roles."
                actions={
                    <button type="button" onClick={() => setShowModal(true)} className="btn-brand">
                        Add Staff
                    </button>
                }
            />

            <div className="mb-4 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => router.get(route('tenant.staff.index', slug), {}, { preserveState: true })}
                    className={`rounded-lg px-3 py-1.5 text-sm ${!filters.role_key ? 'bg-brand/10 text-brand-dark' : 'bg-white ring-1 ring-slate-200 text-muted'}`}
                >
                    All
                </button>
                {roles.map((role) => (
                    <button
                        key={role}
                        type="button"
                        onClick={() => router.get(route('tenant.staff.index', slug), { role_key: role }, { preserveState: true })}
                        className={`rounded-lg px-3 py-1.5 text-sm capitalize ${filters.role_key === role ? 'bg-brand/10 text-brand-dark' : 'bg-white ring-1 ring-slate-200 text-muted'}`}
                    >
                        {role.replace('_', ' ')}
                    </button>
                ))}
            </div>

            <DataTable
                columns={[
                    { key: 'name', label: 'Name' },
                    { key: 'email', label: 'Email' },
                    {
                        key: 'role_key',
                        label: 'Role',
                        render: (row) => (
                            <Badge variant="info">
                                {String(row.role_key).replace('_', ' ')}
                            </Badge>
                        ),
                    },
                    { key: 'department', label: 'Department' },
                    { key: 'phone', label: 'Phone' },
                    {
                        key: 'is_active',
                        label: 'Status',
                        render: (row) => (
                            <Badge variant={row.is_active ? 'success' : 'default'}>
                                {row.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                        ),
                    },
                ]}
                data={staff.data as unknown as Record<string, unknown>[]}
            />

            <FormModal show={showModal} title="Add Staff Member" onClose={() => setShowModal(false)}>
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="Name *" />
                            <input className="input-field mt-1" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                            <InputError message={errors.name} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="Email *" />
                            <input type="email" className="input-field mt-1" value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                            <InputError message={errors.email} className="mt-1" />
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="Password *" />
                            <input type="password" className="input-field mt-1" value={data.password} onChange={(e) => setData('password', e.target.value)} required />
                            <InputError message={errors.password} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="Role *" />
                            <select className="input-field mt-1" value={data.role_key} onChange={(e) => setData('role_key', e.target.value)}>
                                {roles.map((role) => (
                                    <option key={role} value={role}>{role.replace('_', ' ')}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="Department" />
                            <input className="input-field mt-1" value={data.department} onChange={(e) => setData('department', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Designation" />
                            <input className="input-field mt-1" value={data.designation} onChange={(e) => setData('designation', e.target.value)} />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn-outline">Cancel</button>
                        <button type="submit" disabled={processing} className="btn-brand">Create</button>
                    </div>
                </form>
            </FormModal>
        </TenantLayout>
    );
}
