import DataTable from '@/Components/ui/DataTable';
import FormModal from '@/Components/ui/FormModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import Badge from '@/Components/ui/Badge';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Paginator } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface ChargeRow {
    id: number;
    name: string;
    code?: string;
    category: string;
    amount: number;
    is_active: boolean;
}

export default function Index({
    charges,
}: PageProps<{ charges: Paginator<ChargeRow> }>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const [showModal, setShowModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        code: '',
        category: 'opd',
        amount: '',
        is_active: true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('tenant.billing.charges.store', slug), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    return (
        <TenantLayout>
            <Head title="Charges" />
            <PageHeader
                title="Service Charges"
                description="Manage billable services and fee schedules."
                actions={
                    <button type="button" onClick={() => setShowModal(true)} className="btn-brand">
                        Add Charge
                    </button>
                }
            />

            <DataTable
                columns={[
                    { key: 'name', label: 'Name' },
                    { key: 'code', label: 'Code' },
                    { key: 'category', label: 'Category' },
                    {
                        key: 'amount',
                        label: 'Amount',
                        render: (row) => `₹${row.amount}`,
                    },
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
                data={charges.data as unknown as Record<string, unknown>[]}
            />

            <FormModal show={showModal} title="Add Charge" onClose={() => setShowModal(false)}>
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel value="Name *" />
                        <input className="input-field mt-1" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                        <InputError message={errors.name} className="mt-1" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="Code" />
                            <input className="input-field mt-1" value={data.code} onChange={(e) => setData('code', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Category" />
                            <select className="input-field mt-1" value={data.category} onChange={(e) => setData('category', e.target.value)}>
                                {['opd', 'ipd', 'pharmacy', 'pathology', 'radiology', 'procedure', 'other'].map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <InputLabel value="Amount *" />
                        <input type="number" min="0" step="0.01" className="input-field mt-1" value={data.amount} onChange={(e) => setData('amount', e.target.value)} required />
                        <InputError message={errors.amount} className="mt-1" />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn-outline">Cancel</button>
                        <button type="submit" disabled={processing} className="btn-brand">Save</button>
                    </div>
                </form>
            </FormModal>
        </TenantLayout>
    );
}
