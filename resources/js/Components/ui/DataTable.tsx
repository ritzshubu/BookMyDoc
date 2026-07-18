import { ReactNode } from 'react';

interface Column<T> {
    key: string;
    label: string;
    render?: (row: T) => ReactNode;
    className?: string;
}

interface DataTableProps<T extends object> {
    columns: Column<T>[];
    data: T[];
    keyField?: string;
    emptyMessage?: string;
}

export default function DataTable<T extends object>({
    columns,
    data,
    keyField = 'id',
    emptyMessage = 'No records found.',
}: DataTableProps<T>) {
    if (data.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center text-sm text-muted">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead className="bg-slate-50">
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted ${col.className ?? ''}`}
                                >
                                    {col.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data.map((row, idx) => {
                            const record = row as Record<string, unknown>;
                            return (
                            <tr
                                key={String(record[keyField] ?? idx)}
                                className="transition hover:bg-slate-50/80"
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`px-4 py-3 text-ink ${col.className ?? ''}`}
                                    >
                                        {col.render
                                            ? col.render(row)
                                            : String(record[col.key] ?? '-')}
                                    </td>
                                ))}
                            </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
