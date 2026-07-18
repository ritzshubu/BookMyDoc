import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import FormModal from '@/Components/ui/FormModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps, Paginator } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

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

interface AppointmentRow {
    id: number;
    appointment_date: string;
    appointment_time?: string;
    status: string;
    reason?: string;
    patient?: PatientOption;
    doctor?: DoctorOption;
}

export default function Index({
    appointments,
    filters,
    patients,
    doctors,
}: PageProps<{
    appointments: Paginator<AppointmentRow>;
    filters: { date?: string };
    patients: PatientOption[];
    doctors: DoctorOption[];
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const [date, setDate] = useState(filters.date ?? new Date().toISOString().slice(0, 10));
    const [showModal, setShowModal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        patient_id: '',
        doctor_id: '',
        appointment_date: date,
        appointment_time: '',
        source: 'walk_in',
        reason: '',
        notes: '',
    });

    const filterDate = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('tenant.appointments.index', slug), { date }, { preserveState: true });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('tenant.appointments.store', slug), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    const updateStatus = (id: number, status: string) => {
        router.put(route('tenant.appointments.update', [slug, id]), { status });
    };

    return (
        <TenantLayout>
            <Head title="Appointments" />
            <PageHeader
                title="Appointments"
                description="Schedule and manage daily appointments."
                actions={
                    <button type="button" onClick={() => setShowModal(true)} className="btn-brand">
                        New Appointment
                    </button>
                }
            />

            <form onSubmit={filterDate} className="mb-4 flex items-end gap-2">
                <div>
                    <InputLabel htmlFor="date" value="Date" />
                    <input
                        id="date"
                        type="date"
                        className="input-field mt-1"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>
                <button type="submit" className="btn-outline">
                    Filter
                </button>
            </form>

            <DataTable
                columns={[
                    { key: 'appointment_time', label: 'Time' },
                    {
                        key: 'patient',
                        label: 'Patient',
                        render: (row) => {
                            const p = row.patient as PatientOption | undefined;
                            return p ? `${p.first_name} ${p.last_name ?? ''} (${p.mrn})` : '-';
                        },
                    },
                    {
                        key: 'doctor',
                        label: 'Doctor',
                        render: (row) => (row.doctor as DoctorOption | undefined)?.name ?? '-',
                    },
                    {
                        key: 'status',
                        label: 'Status',
                        render: (row) => (
                            <Badge variant={statusVariant(row.status as string)}>
                                {String(row.status).replace('_', ' ')}
                            </Badge>
                        ),
                    },
                    {
                        key: 'actions',
                        label: 'Actions',
                        render: (row) => (
                            <select
                                className="rounded border-slate-300 text-xs"
                                value={row.status as string}
                                onChange={(e) => updateStatus(row.id as number, e.target.value)}
                            >
                                {['scheduled', 'confirmed', 'checked_in', 'completed', 'cancelled', 'no_show'].map((s) => (
                                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                                ))}
                            </select>
                        ),
                    },
                ]}
                data={appointments.data as unknown as Record<string, unknown>[]}
            />

            <FormModal show={showModal} title="Schedule Appointment" onClose={() => setShowModal(false)}>
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="patient_id" value="Patient" />
                        <select id="patient_id" className="input-field mt-1" value={data.patient_id} onChange={(e) => setData('patient_id', e.target.value)} required>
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
                        <InputLabel htmlFor="doctor_id" value="Doctor" />
                        <select id="doctor_id" className="input-field mt-1" value={data.doctor_id} onChange={(e) => setData('doctor_id', e.target.value)} required>
                            <option value="">Select doctor</option>
                            {doctors.map((d) => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                        <InputError message={errors.doctor_id} className="mt-1" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="appointment_date" value="Date" />
                            <input id="appointment_date" type="date" className="input-field mt-1" value={data.appointment_date} onChange={(e) => setData('appointment_date', e.target.value)} required />
                        </div>
                        <div>
                            <InputLabel htmlFor="appointment_time" value="Time" />
                            <input id="appointment_time" type="time" className="input-field mt-1" value={data.appointment_time} onChange={(e) => setData('appointment_time', e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <InputLabel htmlFor="reason" value="Reason" />
                        <textarea id="reason" rows={2} className="input-field mt-1" value={data.reason} onChange={(e) => setData('reason', e.target.value)} />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn-outline">Cancel</button>
                        <button type="submit" disabled={processing} className="btn-brand">Schedule</button>
                    </div>
                </form>
            </FormModal>
        </TenantLayout>
    );
}
