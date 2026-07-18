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

interface DoctorOption {
    id: number;
    name: string;
}

interface AppointmentOption {
    id: number;
    patient?: PatientOption;
}

export default function Create({
    patients,
    doctors,
    appointments,
    prefill,
}: PageProps<{
    patients: PatientOption[];
    doctors: DoctorOption[];
    appointments: AppointmentOption[];
    prefill?: { patient_id?: string; appointment_id?: string; doctor_id?: string };
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const { data, setData, post, processing, errors } = useForm({
        patient_id: prefill?.patient_id ?? '',
        doctor_id: prefill?.doctor_id ?? '',
        appointment_id: prefill?.appointment_id ?? '',
        symptoms: '',
        diagnosis: '',
        notes: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('tenant.opd.store', slug));
    };

    return (
        <TenantLayout>
            <Head title="Open OPD Visit" />
            <PageHeader title="Open OPD Visit" description="Start a new outpatient case." />

            <form onSubmit={submit} className="card max-w-2xl space-y-4 p-6">
                <div>
                    <InputLabel htmlFor="patient_id" value="Patient *" />
                    <select id="patient_id" className="input-field mt-1" value={data.patient_id} onChange={(e) => setData('patient_id', e.target.value)} required>
                        <option value="">Select patient</option>
                        {patients.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.first_name} {p.last_name} — {p.mrn}
                            </option>
                        ))}
                    </select>
                    <InputError message={errors.patient_id} className="mt-1" />
                </div>
                <div>
                    <InputLabel htmlFor="doctor_id" value="Doctor" />
                    <select id="doctor_id" className="input-field mt-1" value={data.doctor_id} onChange={(e) => setData('doctor_id', e.target.value)}>
                        <option value="">Select doctor</option>
                        {doctors.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <InputLabel htmlFor="appointment_id" value="Linked Appointment" />
                    <select id="appointment_id" className="input-field mt-1" value={data.appointment_id} onChange={(e) => setData('appointment_id', e.target.value)}>
                        <option value="">None</option>
                        {appointments.map((a) => (
                            <option key={a.id} value={a.id}>
                                #{a.id} — {a.patient?.first_name} {a.patient?.last_name}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <InputLabel htmlFor="symptoms" value="Symptoms" />
                    <input id="symptoms" className="input-field mt-1" value={data.symptoms} onChange={(e) => setData('symptoms', e.target.value)} />
                </div>
                <div>
                    <InputLabel htmlFor="diagnosis" value="Diagnosis" />
                    <textarea id="diagnosis" rows={2} className="input-field mt-1" value={data.diagnosis} onChange={(e) => setData('diagnosis', e.target.value)} />
                </div>
                <div>
                    <InputLabel htmlFor="notes" value="Notes" />
                    <textarea id="notes" rows={2} className="input-field mt-1" value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                </div>
                <div className="flex justify-end">
                    <button type="submit" disabled={processing} className="btn-brand">
                        Open Visit
                    </button>
                </div>
            </form>
        </TenantLayout>
    );
}
