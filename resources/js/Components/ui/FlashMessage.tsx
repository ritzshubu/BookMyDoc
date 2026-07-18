import { usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import { useEffect, useState } from 'react';

export default function FlashMessage() {
    const { flash } = usePage<PageProps>().props;
    const [visible, setVisible] = useState<'success' | 'error' | null>(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (flash?.success) {
            setMessage(flash.success);
            setVisible('success');
        } else if (flash?.error) {
            setMessage(flash.error);
            setVisible('error');
        } else {
            setVisible(null);
        }
    }, [flash?.success, flash?.error]);

    useEffect(() => {
        if (!visible) return;
        const timer = setTimeout(() => setVisible(null), 5000);
        return () => clearTimeout(timer);
    }, [visible, message]);

    if (!visible) return null;

    const isSuccess = visible === 'success';

    return (
        <div
            className={`mb-4 flex items-center justify-between rounded-lg border px-4 py-3 text-sm ${
                isSuccess
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
        >
            <span>{message}</span>
            <button
                type="button"
                onClick={() => setVisible(null)}
                className="ml-4 opacity-70 hover:opacity-100"
            >
                ×
            </button>
        </div>
    );
}
