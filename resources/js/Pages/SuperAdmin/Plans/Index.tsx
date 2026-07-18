import DataTable from '@/Components/ui/DataTable';
import FormModal from '@/Components/ui/FormModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import Badge from '@/Components/ui/Badge';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { PageProps } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface PlanRow {
    id: number;
    name: string;
    slug: string;
    price_monthly: number;
    max_users: number;
    max_patients: number;
    is_active: boolean;
    description?: string;
}

export default function Index({
    plans,
}: PageProps<{ plans: PlanRow[] }>) {
    const [showModal, setShowModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        price_monthly: '',
        max_users: '10',
        max_patients: '1000',
        description: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('superadmin.plans.store'), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    return (
        <SuperAdminLayout>
            <Head title="Plans" />
            <PageHeader
                title="Subscription Plans"
                description="Define pricing tiers for clinics."
                actions={
                    <button type="button" onClick={() => setShowModal(true)} className="btn-brand">
                        Create Plan
                    </button>
                }
            />

            <DataTable
                columns={[
                    { key: 'name', label: 'Name' },
                    {
                        key: 'price_monthly',
                        label: 'Monthly',
                        render: (row) => `₹${row.price_monthly}`,
                    },
                    { key: 'max_users', label: 'Max Users' },
                    { key: 'max_patients', label: 'Max Patients' },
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
                data={plans as unknown as Record<string, unknown>[]}
            />

            <FormModal show={showModal} title="Create Plan" onClose={() => setShowModal(false)}>
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="name" value="Plan Name" />
                        <input
                            id="name"
                            className="input-field mt-1"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <InputLabel htmlFor="price_monthly" value="Price / Month" />
                            <input
                                id="price_monthly"
                                type="number"
                                min="0"
                                step="0.01"
                                className="input-field mt-1"
                                value={data.price_monthly}
                                onChange={(e) => setData('price_monthly', e.target.value)}
                                required
                            />
                            <InputError message={errors.price_monthly} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="max_users" value="Max Users" />
                            <input
                                id="max_users"
                                type="number"
                                min="1"
                                className="input-field mt-1"
                                value={data.max_users}
                                onChange={(e) => setData('max_users', e.target.value)}
                                required
                            />
                            <InputError message={errors.max_users} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="max_patients" value="Max Patients" />
                            <input
                                id="max_patients"
                                type="number"
                                min="1"
                                className="input-field mt-1"
                                value={data.max_patients}
                                onChange={(e) => setData('max_patients', e.target.value)}
                                required
                            />
                            <InputError message={errors.max_patients} className="mt-1" />
                        </div>
                    </div>
                    <div>
                        <InputLabel htmlFor="description" value="Description" />
                        <textarea
                            id="description"
                            rows={3}
                            className="input-field mt-1"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                        />
                        <InputError message={errors.description} className="mt-1" />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn-outline">
                            Cancel
                        </button>
                        <button type="submit" disabled={processing} className="btn-brand">
                            Create Plan
                        </button>
                    </div>
                </form>
            </FormModal>
        </SuperAdminLayout>
    );
}
