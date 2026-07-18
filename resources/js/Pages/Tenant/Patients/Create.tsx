import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';

export default function Create() {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        gender: '',
        date_of_birth: '',
        age: '',
        blood_group: '',
        phone: '',
        email: '',
        address: '',
        city: '',
        allergies: '',
        notes: '',
        is_active: true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('tenant.patients.store', slug));
    };

    return (
        <TenantLayout>
            <Head title="Register Patient" />
            <PageHeader title="Register Patient" description="Add a new patient to the registry." />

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
                        <InputError message={errors.last_name} className="mt-1" />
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
                        <InputLabel htmlFor="age" value="Age" />
                        <input id="age" type="number" className="input-field mt-1" value={data.age} onChange={(e) => setData('age', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel htmlFor="blood_group" value="Blood Group" />
                        <input id="blood_group" className="input-field mt-1" value={data.blood_group} onChange={(e) => setData('blood_group', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel htmlFor="phone" value="Phone" />
                        <input id="phone" className="input-field mt-1" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel htmlFor="email" value="Email" />
                        <input id="email" type="email" className="input-field mt-1" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                    </div>
                    <div className="sm:col-span-2">
                        <InputLabel htmlFor="address" value="Address" />
                        <input id="address" className="input-field mt-1" value={data.address} onChange={(e) => setData('address', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel htmlFor="city" value="City" />
                        <input id="city" className="input-field mt-1" value={data.city} onChange={(e) => setData('city', e.target.value)} />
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
                <div className="flex justify-end gap-2">
                    <button type="submit" disabled={processing} className="btn-brand">
                        Register Patient
                    </button>
                </div>
            </form>
        </TenantLayout>
    );
}
