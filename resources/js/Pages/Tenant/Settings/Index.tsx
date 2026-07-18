import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Tenant } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';

interface SettingsData {
    clinic_name: string;
    address: string;
    phone: string;
    email: string;
    timezone: string;
    currency: string;
    appointment_slot_minutes: string;
    invoice_footer: string;
    opd_prefix: string;
    ipd_prefix: string;
    upi_vpa: string;
    upi_name: string;
    default_consultation_fee: string;
}

export default function Index({
    settings,
    tenant: tenantInfo,
}: PageProps<{ settings: SettingsData; tenant: Tenant }>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    const { data, setData, put, processing, errors } = useForm({
        ...settings,
        appointment_slot_minutes: String(settings.appointment_slot_minutes ?? '15'),
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        put(route('tenant.settings.update', slug));
    };

    return (
        <TenantLayout>
            <Head title="Settings" />
            <PageHeader
                title="Clinic Settings"
                description={`Configure ${tenantInfo?.name ?? 'your clinic'} preferences.`}
            />

            <form onSubmit={submit} className="card max-w-3xl space-y-6 p-6">
                <div>
                    <h3 className="mb-4 font-display font-semibold text-ink">General</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <InputLabel value="Clinic Name" />
                            <input className="input-field mt-1" value={data.clinic_name} onChange={(e) => setData('clinic_name', e.target.value)} />
                            <InputError message={errors.clinic_name} className="mt-1" />
                        </div>
                        <div className="sm:col-span-2">
                            <InputLabel value="Address" />
                            <textarea rows={2} className="input-field mt-1" value={data.address} onChange={(e) => setData('address', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Phone" />
                            <input className="input-field mt-1" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Email" />
                            <input type="email" className="input-field mt-1" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Timezone" />
                            <input className="input-field mt-1" value={data.timezone} onChange={(e) => setData('timezone', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Currency" />
                            <input className="input-field mt-1" value={data.currency} onChange={(e) => setData('currency', e.target.value)} />
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="mb-4 font-display font-semibold text-ink">Clinical & Billing</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="Appointment Slot (minutes)" />
                            <input type="number" min="5" max="120" className="input-field mt-1" value={data.appointment_slot_minutes} onChange={(e) => setData('appointment_slot_minutes', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="OPD Prefix" />
                            <input className="input-field mt-1" value={data.opd_prefix} onChange={(e) => setData('opd_prefix', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="IPD Prefix" />
                            <input className="input-field mt-1" value={data.ipd_prefix} onChange={(e) => setData('ipd_prefix', e.target.value)} />
                        </div>
                        <div className="sm:col-span-2">
                            <InputLabel value="Invoice Footer" />
                            <textarea rows={2} className="input-field mt-1" value={data.invoice_footer} onChange={(e) => setData('invoice_footer', e.target.value)} />
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="mb-4 font-display font-semibold text-ink">Online booking (UPI)</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="UPI ID (VPA)" />
                            <input className="input-field mt-1" value={data.upi_vpa} onChange={(e) => setData('upi_vpa', e.target.value)} placeholder="clinic@upi" />
                            <InputError message={errors.upi_vpa} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="UPI display name" />
                            <input className="input-field mt-1" value={data.upi_name} onChange={(e) => setData('upi_name', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Default consultation fee (₹)" />
                            <input type="number" min="0" step="1" className="input-field mt-1" value={data.default_consultation_fee} onChange={(e) => setData('default_consultation_fee', e.target.value)} />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={processing} className="btn-brand">
                        Save Settings
                    </button>
                </div>
            </form>
        </TenantLayout>
    );
}
