import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { PageProps } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';

interface Vital {
    id: number;
    height_cm?: number;
    weight_kg?: number;
    bp_systolic?: number;
    bp_diastolic?: number;
    pulse?: number;
    temperature_c?: number;
    spo2?: number;
    bmi?: number;
    recorded_at?: string;
}

interface Prescription {
    id: number;
    medicine_name: string;
    dosage?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
}

interface Visit {
    id: number;
    case_id: string;
    status: string;
    symptoms?: string;
    diagnosis?: string;
    notes?: string;
    patient?: { first_name: string; last_name?: string; mrn: string };
    doctor?: { name: string };
    vitals?: Vital[];
    prescriptions?: Prescription[];
}

export default function Show({ visit }: PageProps<{ visit: Visit }>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';

    const vitalForm = useForm({
        height_cm: '',
        weight_kg: '',
        bp_systolic: '',
        bp_diastolic: '',
        pulse: '',
        temperature_c: '',
        spo2: '',
        notes: '',
    });

    const rxForm = useForm({
        medicine_name: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: '',
    });

    const dischargeForm = useForm({
        diagnosis: visit.diagnosis ?? '',
        notes: visit.notes ?? '',
    });

    const submitVitals = (e: FormEvent) => {
        e.preventDefault();
        vitalForm.post(route('tenant.opd.vitals', [slug, visit.id]), {
            onSuccess: () => vitalForm.reset(),
        });
    };

    const submitRx = (e: FormEvent) => {
        e.preventDefault();
        rxForm.post(route('tenant.opd.prescriptions', [slug, visit.id]), {
            onSuccess: () => rxForm.reset(),
        });
    };

    const submitDischarge = (e: FormEvent) => {
        e.preventDefault();
        dischargeForm.post(route('tenant.opd.discharge', [slug, visit.id]));
    };

    return (
        <TenantLayout>
            <Head title={`OPD ${visit.case_id}`} />
            <PageHeader
                title={`OPD Case ${visit.case_id}`}
                description={`${visit.patient?.first_name ?? ''} ${visit.patient?.last_name ?? ''} - ${visit.patient?.mrn ?? ''}`}
                actions={
                    <Badge variant={statusVariant(visit.status)}>{visit.status}</Badge>
                }
            />

            <div className="mb-6 grid gap-4 lg:grid-cols-2">
                <form onSubmit={submitVitals} className="card space-y-3 p-5">
                    <h3 className="font-display font-semibold text-ink">Record Vitals</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            ['height_cm', 'Height (cm)'],
                            ['weight_kg', 'Weight (kg)'],
                            ['bp_systolic', 'BP Systolic'],
                            ['bp_diastolic', 'BP Diastolic'],
                            ['pulse', 'Pulse'],
                            ['temperature_c', 'Temp (°C)'],
                            ['spo2', 'SpO2 %'],
                        ].map(([field, label]) => (
                            <div key={field}>
                                <InputLabel value={label} />
                                <input
                                    className="input-field mt-1"
                                    value={vitalForm.data[field as keyof typeof vitalForm.data] as string}
                                    onChange={(e) => vitalForm.setData(field as keyof typeof vitalForm.data, e.target.value)}
                                />
                            </div>
                        ))}
                    </div>
                    <button type="submit" disabled={vitalForm.processing} className="btn-brand">
                        Save Vitals
                    </button>
                </form>

                <form onSubmit={submitRx} className="card space-y-3 p-5">
                    <h3 className="font-display font-semibold text-ink">Add Prescription</h3>
                    <div>
                        <InputLabel value="Medicine *" />
                        <input className="input-field mt-1" value={rxForm.data.medicine_name} onChange={(e) => rxForm.setData('medicine_name', e.target.value)} required />
                        <InputError message={rxForm.errors.medicine_name} className="mt-1" />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                            <InputLabel value="Dosage" />
                            <input className="input-field mt-1" value={rxForm.data.dosage} onChange={(e) => rxForm.setData('dosage', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Frequency" />
                            <input className="input-field mt-1" value={rxForm.data.frequency} onChange={(e) => rxForm.setData('frequency', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Duration" />
                            <input className="input-field mt-1" value={rxForm.data.duration} onChange={(e) => rxForm.setData('duration', e.target.value)} />
                        </div>
                    </div>
                    <button type="submit" disabled={rxForm.processing} className="btn-brand">
                        Add Rx
                    </button>
                </form>
            </div>

            <section className="mb-6">
                <h3 className="mb-3 font-display text-lg font-semibold text-ink">Vitals History</h3>
                <DataTable
                    columns={[
                        { key: 'recorded_at', label: 'Recorded' },
                        {
                            key: 'bp',
                            label: 'BP',
                            render: (row) =>
                                row.bp_systolic
                                    ? `${row.bp_systolic}/${row.bp_diastolic}`
                                    : '-',
                        },
                        { key: 'pulse', label: 'Pulse' },
                        { key: 'temperature_c', label: 'Temp' },
                        { key: 'spo2', label: 'SpO2' },
                        { key: 'bmi', label: 'BMI' },
                    ]}
                    data={visit.vitals ?? []}
                    emptyMessage="No vitals recorded yet."
                />
            </section>

            <section className="mb-6">
                <h3 className="mb-3 font-display text-lg font-semibold text-ink">Prescriptions</h3>
                <DataTable
                    columns={[
                        { key: 'medicine_name', label: 'Medicine' },
                        { key: 'dosage', label: 'Dosage' },
                        { key: 'frequency', label: 'Frequency' },
                        { key: 'duration', label: 'Duration' },
                    ]}
                    data={visit.prescriptions ?? []}
                    emptyMessage="No prescriptions yet."
                />
            </section>

            {visit.status === 'open' && (
                <form onSubmit={submitDischarge} className="card space-y-3 p-5">
                    <h3 className="font-display font-semibold text-ink">Discharge Patient</h3>
                    <div>
                        <InputLabel value="Final Diagnosis" />
                        <textarea rows={2} className="input-field mt-1" value={dischargeForm.data.diagnosis} onChange={(e) => dischargeForm.setData('diagnosis', e.target.value)} />
                    </div>
                    <div>
                        <InputLabel value="Discharge Notes" />
                        <textarea rows={2} className="input-field mt-1" value={dischargeForm.data.notes} onChange={(e) => dischargeForm.setData('notes', e.target.value)} />
                    </div>
                    <button type="submit" disabled={dischargeForm.processing} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700">
                        Discharge from OPD
                    </button>
                </form>
            )}
        </TenantLayout>
    );
}
