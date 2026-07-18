import Badge, { statusVariant } from '@/Components/ui/Badge';
import DataTable from '@/Components/ui/DataTable';
import FormModal from '@/Components/ui/FormModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PageHeader from '@/Components/ui/PageHeader';
import TenantLayout from '@/Layouts/TenantLayout';
import { ModuleField, PageProps, Paginator } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FormEvent, ReactNode, useMemo, useState } from 'react';

function renderCellValue(value: unknown): string {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') {
        const obj = value as Record<string, unknown>;
        if ('name' in obj) return String(obj.name);
        if ('first_name' in obj) {
            return `${obj.first_name ?? ''} ${obj.last_name ?? ''}`.trim();
        }
        if ('bed_number' in obj) return String(obj.bed_number);
        if ('title' in obj) return String(obj.title);
        return JSON.stringify(value);
    }
    return String(value);
}

function DynamicField({
    field,
    value,
    onChange,
    error,
}: {
    field: ModuleField;
    value: string | boolean;
    onChange: (val: string | boolean) => void;
    error?: string;
}) {
    const id = field.name;

    if (field.type === 'textarea') {
        return (
            <div>
                <InputLabel htmlFor={id} value={field.label} />
                <textarea id={id} rows={3} className="input-field mt-1" value={String(value)} onChange={(e) => onChange(e.target.value)} />
                <InputError message={error} className="mt-1" />
            </div>
        );
    }

    if (field.type === 'boolean') {
        return (
            <label className="flex items-center gap-2 text-sm">
                <input
                    id={id}
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => onChange(e.target.checked)}
                    className="rounded border-slate-300 text-brand focus:ring-brand/30"
                />
                {field.label}
                <InputError message={error} className="mt-1" />
            </label>
        );
    }

    if (field.type === 'select' && field.options) {
        return (
            <div>
                <InputLabel htmlFor={id} value={field.label} />
                <select id={id} className="input-field mt-1" value={String(value)} onChange={(e) => onChange(e.target.value)}>
                    <option value="">Select</option>
                    {field.options.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                    ))}
                </select>
                <InputError message={error} className="mt-1" />
            </div>
        );
    }

    const inputType =
        field.type === 'number'
            ? 'number'
            : field.type === 'date'
              ? 'date'
              : field.type === 'time'
                ? 'time'
                : field.type === 'datetime'
                  ? 'datetime-local'
                  : 'text';

    return (
        <div>
            <InputLabel htmlFor={id} value={field.label} />
            <input
                id={id}
                type={inputType}
                className="input-field mt-1"
                value={String(value)}
                onChange={(e) => onChange(e.target.value)}
                placeholder={field.relation ? `Enter ${field.relation} ID` : undefined}
            />
            <InputError message={error} className="mt-1" />
        </div>
    );
}

export default function Index({
    resource,
    title,
    fields,
    items,
}: PageProps<{
    resource: string;
    title: string;
    fields: ModuleField[];
    items: Paginator<Record<string, unknown>>;
}>) {
    const { tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const [showModal, setShowModal] = useState(false);
    const [dischargeId, setDischargeId] = useState<number | null>(null);

    const initialForm = useMemo(() => {
        const form: Record<string, string | boolean> = {};
        fields.forEach((f) => {
            form[f.name] = f.type === 'boolean' ? false : '';
        });
        return form;
    }, [fields]);

    const { data, setData, post, processing, errors, reset } = useForm(initialForm);
    const dischargeForm = useForm({ discharge_note: '' });

    const tableColumns = useMemo(() => {
        type Col = {
            key: string;
            label: string;
            render?: (row: Record<string, unknown>) => ReactNode;
        };

        const cols: Col[] = fields.slice(0, 6).map((f) => ({
            key: f.name,
            label: f.label,
            render: (row: Record<string, unknown>) => renderCellValue(row[f.name]),
        }));

        if (resource === 'ipd') {
            cols.push({
                key: 'status',
                label: 'Status',
                render: (row) => (
                    <Badge variant={statusVariant(row.status as string)}>
                        {String(row.status ?? '-')}
                    </Badge>
                ),
            });
        }

        cols.push({
            key: 'actions',
            label: '',
            render: (row) =>
                resource === 'ipd' && row.status === 'admitted' ? (
                    <button
                        type="button"
                        onClick={() => setDischargeId(row.id as number)}
                        className="text-sm text-rose-600 hover:text-rose-700"
                    >
                        Discharge
                    </button>
                ) : (
                    '-'
                ),
        });

        return cols;
    }, [fields, resource]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('tenant.modules.store', [slug, resource]), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    const submitDischarge = (e: FormEvent) => {
        e.preventDefault();
        if (!dischargeId) return;
        dischargeForm.post(route('tenant.modules.ipd.discharge', [slug, dischargeId]), {
            onSuccess: () => {
                setDischargeId(null);
                dischargeForm.reset();
            },
        });
    };

    return (
        <TenantLayout>
            <Head title={title} />
            <PageHeader
                title={title}
                description={`Manage ${title.toLowerCase()} records.`}
                actions={
                    <button type="button" onClick={() => setShowModal(true)} className="btn-brand">
                        Add {title.replace(/s$/, '')}
                    </button>
                }
            />

            <DataTable columns={tableColumns} data={items.data} />

            {items.last_page > 1 && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {items.links?.map((link, i) =>
                        link.url ? (
                            <button
                                key={i}
                                type="button"
                                onClick={() => router.get(link.url!)}
                                className={`rounded px-3 py-1 text-sm ${
                                    link.active ? 'bg-brand text-white' : 'bg-white ring-1 ring-slate-200 text-muted'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : null,
                    )}
                </div>
            )}

            <FormModal show={showModal} title={`Add ${title.replace(/s$/, '')}`} onClose={() => setShowModal(false)}>
                <form onSubmit={submit} className="space-y-4">
                    {fields.map((field) => (
                        <DynamicField
                            key={field.name}
                            field={field}
                            value={data[field.name] ?? (field.type === 'boolean' ? false : '')}
                            onChange={(val) => setData(field.name, val)}
                            error={errors[field.name as keyof typeof errors] as string | undefined}
                        />
                    ))}
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn-outline">Cancel</button>
                        <button type="submit" disabled={processing} className="btn-brand">Create</button>
                    </div>
                </form>
            </FormModal>

            <FormModal
                show={dischargeId !== null}
                title="Discharge IPD Patient"
                onClose={() => setDischargeId(null)}
            >
                <form onSubmit={submitDischarge} className="space-y-4">
                    <div>
                        <InputLabel value="Discharge Note" />
                        <textarea
                            rows={3}
                            className="input-field mt-1"
                            value={dischargeForm.data.discharge_note}
                            onChange={(e) => dischargeForm.setData('discharge_note', e.target.value)}
                        />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setDischargeId(null)} className="btn-outline">Cancel</button>
                        <button type="submit" disabled={dischargeForm.processing} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700">
                            Confirm Discharge
                        </button>
                    </div>
                </form>
            </FormModal>
        </TenantLayout>
    );
}
