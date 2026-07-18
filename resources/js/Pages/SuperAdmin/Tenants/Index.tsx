import DataTable from '@/Components/ui/DataTable';
import FormModal from '@/Components/ui/FormModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import Badge, { statusVariant } from '@/Components/ui/Badge';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { PageProps, Paginator } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface PlanOption {
    id: number;
    name: string;
    price_monthly: number;
}

interface TenantRow {
    id: number;
    name: string;
    slug: string;
    status: string;
    email?: string;
    plan?: { name: string };
}

export default function Index({
    tenants,
    plans,
}: PageProps<{
    tenants: Paginator<TenantRow>;
    plans: PlanOption[];
}>) {
    const [showModal, setShowModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        admin_name: '',
        admin_email: '',
        admin_password: '',
        plan_id: '' as string | number,
        email: '',
        phone: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('superadmin.tenants.store'), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    return (
        <SuperAdminLayout>
            <Head title="Tenants" />
            <PageHeader
                title="Clinics"
                description="Manage tenant clinics on the platform."
                actions={
                    <button type="button" onClick={() => setShowModal(true)} className="btn-brand">
                        Create Clinic
                    </button>
                }
            />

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
                        render: (row) => (row.plan as { name?: string })?.name ?? '—',
                    },
                    { key: 'email', label: 'Email' },
                ]}
                data={tenants.data as unknown as Record<string, unknown>[]}
            />

            <FormModal show={showModal} title="Create Clinic" onClose={() => setShowModal(false)}>
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="name" value="Clinic Name" />
                        <input
                            id="name"
                            className="input-field mt-1"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="admin_name" value="Admin Name" />
                            <input
                                id="admin_name"
                                className="input-field mt-1"
                                value={data.admin_name}
                                onChange={(e) => setData('admin_name', e.target.value)}
                                required
                            />
                            <InputError message={errors.admin_name} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="admin_email" value="Admin Email" />
                            <input
                                id="admin_email"
                                type="email"
                                className="input-field mt-1"
                                value={data.admin_email}
                                onChange={(e) => setData('admin_email', e.target.value)}
                                required
                            />
                            <InputError message={errors.admin_email} className="mt-1" />
                        </div>
                    </div>
                    <div>
                        <InputLabel htmlFor="admin_password" value="Admin Password" />
                        <input
                            id="admin_password"
                            type="password"
                            className="input-field mt-1"
                            value={data.admin_password}
                            onChange={(e) => setData('admin_password', e.target.value)}
                            required
                        />
                        <InputError message={errors.admin_password} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel htmlFor="plan_id" value="Plan" />
                        <select
                            id="plan_id"
                            className="input-field mt-1"
                            value={data.plan_id}
                            onChange={(e) => setData('plan_id', e.target.value)}
                        >
                            <option value="">Select plan</option>
                            {plans.map((plan) => (
                                <option key={plan.id} value={plan.id}>
                                    {plan.name} — ₹{plan.price_monthly}/mo
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.plan_id} className="mt-1" />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn-outline">
                            Cancel
                        </button>
                        <button type="submit" disabled={processing} className="btn-brand">
                            Create
                        </button>
                    </div>
                </form>
            </FormModal>
        </SuperAdminLayout>
    );
}
