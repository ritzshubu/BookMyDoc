import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';

interface PatientOption {
    id: number;
    first_name: string;
    last_name?: string;
    mrn: string;
}

interface ChargeOption {
    id: number;
    name: string;
    amount: number;
    category: string;
}

interface InvoiceItem {
    charge_id: string;
    description: string;
    quantity: number;
    unit_price: number;
}

export default function Create({
    patients,
    charges,
    prefill,
}: PageProps<{
    patients: PatientOption[];
    charges: ChargeOption[];
    prefill?: { patient_id?: string; case_id?: string; module?: string };
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    const { data, setData, post, processing, errors } = useForm({
        patient_id: prefill?.patient_id ?? '',
        case_id: prefill?.case_id ?? '',
        module: prefill?.module ?? 'general',
        invoice_date: new Date().toISOString().slice(0, 10),
        discount: '0',
        tax: '0',
        notes: '',
        items: [
            { charge_id: '', description: '', quantity: 1, unit_price: 0 },
        ] as InvoiceItem[],
    });

    const addItem = () => {
        setData('items', [...data.items, { charge_id: '', description: '', quantity: 1, unit_price: 0 }]);
    };

    const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
        const items = [...data.items];
        items[index] = { ...items[index], [field]: value };

        if (field === 'charge_id' && value) {
            const charge = charges.find((c) => c.id === Number(value));
            if (charge) {
                items[index].description = charge.name;
                items[index].unit_price = charge.amount;
            }
        }

        setData('items', items);
    };

    const removeItem = (index: number) => {
        setData('items', data.items.filter((_, i) => i !== index));
    };

    const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
    const total = Math.max(0, subtotal - Number(data.discount || 0) + Number(data.tax || 0));

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('tenant.billing.invoices.store', slug));
    };

    return (
        <TenantLayout>
            <Head title="Create Invoice" />
            <PageHeader title="Create Invoice" description="Generate a new patient invoice." />

            <form onSubmit={submit} className="space-y-6">
                <div className="card grid gap-4 p-6 sm:grid-cols-2">
                    <div>
                        <InputLabel value="Patient *" />
                        <select className="input-field mt-1" value={data.patient_id} onChange={(e) => setData('patient_id', e.target.value)} required>
                            <option value="">Select patient</option>
                            {patients.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.first_name} {p.last_name} - {p.mrn}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.patient_id} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel value="Module" />
                        <select className="input-field mt-1" value={data.module} onChange={(e) => setData('module', e.target.value)}>
                            {['opd', 'ipd', 'pharmacy', 'pathology', 'radiology', 'general'].map((m) => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <InputLabel value="Invoice Date" />
                        <input type="date" className="input-field mt-1" value={data.invoice_date} onChange={(e) => setData('invoice_date', e.target.value)} required />
                    </div>
                    <div>
                        <InputLabel value="Case ID" />
                        <input className="input-field mt-1" value={data.case_id} onChange={(e) => setData('case_id', e.target.value)} />
                    </div>
                </div>

                <div className="card p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="font-display font-semibold text-ink">Line Items</h3>
                        <button type="button" onClick={addItem} className="btn-outline text-sm">
                            Add Item
                        </button>
                    </div>
                    <div className="space-y-3">
                        {data.items.map((item, index) => (
                            <div key={index} className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-12">
                                <div className="sm:col-span-3">
                                    <select
                                        className="input-field"
                                        value={item.charge_id}
                                        onChange={(e) => updateItem(index, 'charge_id', e.target.value)}
                                    >
                                        <option value="">Custom</option>
                                        {charges.map((c) => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="sm:col-span-4">
                                    <input
                                        className="input-field"
                                        placeholder="Description"
                                        value={item.description}
                                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <input
                                        type="number"
                                        min="1"
                                        className="input-field"
                                        value={item.quantity}
                                        onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className="input-field"
                                        value={item.unit_price}
                                        onChange={(e) => updateItem(index, 'unit_price', Number(e.target.value))}
                                    />
                                </div>
                                <div className="sm:col-span-1 flex items-center">
                                    {data.items.length > 1 && (
                                        <button type="button" onClick={() => removeItem(index)} className="text-rose-600 text-sm">
                                            ×
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card grid gap-4 p-6 sm:grid-cols-3">
                    <div>
                        <InputLabel value="Discount" />
                        <input type="number" min="0" className="input-field mt-1" value={data.discount} onChange={(e) => setData('discount', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel value="Tax" />
                        <input type="number" min="0" className="input-field mt-1" value={data.tax} onChange={(e) => setData('tax', e.target.value)} />
                    </div>
                    <div className="flex flex-col justify-end">
                        <p className="text-sm text-muted">Estimated Total</p>
                        <p className="font-display text-2xl font-semibold text-ink">₹{total.toFixed(2)}</p>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={processing} className="btn-brand">
                        Create Invoice
                    </button>
                </div>
            </form>
        </TenantLayout>
    );
}
