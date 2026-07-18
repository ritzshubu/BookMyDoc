import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';

interface Patient {
    id: number;
    mrn: string;
    first_name: string;
    last_name?: string;
    gender?: string;
    date_of_birth?: string;
    age?: number;
    blood_group?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    allergies?: string;
    notes?: string;
    is_active: boolean;
}

export default function Edit({ patient }: PageProps<{ patient: Patient }>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const { data, setData, put, processing, errors } = useForm({
        first_name: patient.first_name,
        last_name: patient.last_name ?? '',
        gender: patient.gender ?? '',
        date_of_birth: patient.date_of_birth?.slice(0, 10) ?? '',
        age: patient.age?.toString() ?? '',
        blood_group: patient.blood_group ?? '',
        phone: patient.phone ?? '',
        email: patient.email ?? '',
        address: patient.address ?? '',
        city: patient.city ?? '',
        allergies: patient.allergies ?? '',
        notes: patient.notes ?? '',
        is_active: patient.is_active,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        put(route('tenant.patients.update', [slug, patient.id]));
    };

    return (
        <TenantLayout>
            <Head title={`Edit ${patient.first_name}`} />
            <PageHeader
                title={`Edit Patient — ${patient.mrn}`}
                description="Update patient demographics and clinical notes."
            />

            <form onSubmit={submit} className="card max-w-3xl space-y-6 p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel htmlFor="first_name" value="First Name *" />
                        <input id="first_name" className="input-field mt-1" value={data.first_name} onChange={(e) => setData('first_name', e.target.value)} required />
                        <InputError message={errors.first_name} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel htmlFor="last_name" value="Last Name" />
                        <input id="last_name" className="input-field mt-1" value={data.last_name} onChange={(e) => setData('last_name', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel htmlFor="gender" value="Gender" />
                        <select id="gender" className="input-field mt-1" value={data.gender} onChange={(e) => setData('gender', e.target.value)}>
                            <option value="">Select</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <InputLabel htmlFor="date_of_birth" value="Date of Birth" />
                        <input id="date_of_birth" type="date" className="input-field mt-1" value={data.date_of_birth} onChange={(e) => setData('date_of_birth', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel htmlFor="phone" value="Phone" />
                        <input id="phone" className="input-field mt-1" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel htmlFor="email" value="Email" />
                        <input id="email" type="email" className="input-field mt-1" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                    </div>
                </div>
                <div>
                    <InputLabel htmlFor="allergies" value="Allergies" />
                    <textarea id="allergies" rows={2} className="input-field mt-1" value={data.allergies} onChange={(e) => setData('allergies', e.target.value)} />
                </div>
                <div>
                    <InputLabel htmlFor="notes" value="Notes" />
                    <textarea id="notes" rows={2} className="input-field mt-1" value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                </div>
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="rounded border-slate-300 text-brand focus:ring-brand/30" />
                    Active patient
                </label>
                <div className="flex justify-end gap-2">
                    <button type="submit" disabled={processing} className="btn-brand">
                        Save Changes
                    </button>
                </div>
            </form>
        </TenantLayout>
    );
}
