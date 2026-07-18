import FlashMessage from '@/Components/ui/FlashMessage';
import { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useState } from 'react';

type NavItem = {
    label: string;
    href?: string;
    routeName?: string;
    routeParams?: unknown[];
    children?: NavItem[];
};

function NavLink({
    item,
    slug,
    active,
}: {
    item: NavItem;
    slug: string;
    active?: boolean;
}) {
    const href =
        item.href ??
        (item.routeName
            ? route(item.routeName, item.routeParams ?? [slug])
            : '#');

    return (
        <Link
            href={href}
            className={`block rounded-lg px-3 py-2 text-sm transition ${
                active
                    ? 'bg-brand/10 font-medium text-brand-dark'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
            }`}
        >
            {item.label}
        </Link>
    );
}

function moduleLink(slug: string, resource: string, query?: string) {
    const base = route('tenant.modules.index', [slug, resource]);
    return query ? `${base}?${query}` : base;
}

export default function TenantLayout({ children }: PropsWithChildren) {
    const { auth, tenant } = usePage<PageProps>().props;
    const slug = tenant?.slug ?? '';
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const sections: { title: string; items: NavItem[] }[] = [
        {
            title: 'Overview',
            items: [
                { label: 'Dashboard', routeName: 'tenant.dashboard' },
            ],
        },
        {
            title: 'Front Desk',
            items: [
                { label: 'Patients', routeName: 'tenant.patients.index' },
                { label: 'Appointments', routeName: 'tenant.appointments.index' },
                { label: 'Online payments', routeName: 'tenant.booking-payments.index' },
                { label: 'OPD', routeName: 'tenant.opd.index' },
            ],
        },
        {
            title: 'Billing & Reports',
            items: [
                { label: 'Charges', routeName: 'tenant.billing.charges' },
                { label: 'Invoices', routeName: 'tenant.billing.invoices' },
                { label: 'Daily Collection', routeName: 'tenant.reports.daily' },
                { label: 'Appointments Report', routeName: 'tenant.reports.appointments' },
            ],
        },
        {
            title: 'Clinical',
            items: [
                { label: 'IPD', href: moduleLink(slug, 'ipd') },
                { label: 'Medicines', href: moduleLink(slug, 'medicines') },
                { label: 'Medicine Stock', href: moduleLink(slug, 'medicine-stocks') },
                { label: 'Pathology Tests', href: moduleLink(slug, 'lab-tests', 'type=pathology') },
                { label: 'Radiology Tests', href: moduleLink(slug, 'lab-tests', 'type=radiology') },
                { label: 'Lab Orders', href: moduleLink(slug, 'lab-orders') },
            ],
        },
        {
            title: 'Operations',
            items: [
                { label: 'Staff', routeName: 'tenant.staff.index' },
                { label: 'Front Office', href: moduleLink(slug, 'front-office') },
                { label: 'Departments', href: moduleLink(slug, 'departments') },
                { label: 'Leaves', href: moduleLink(slug, 'leaves') },
                { label: 'Attendance', href: moduleLink(slug, 'attendances') },
                { label: 'Inventory', href: moduleLink(slug, 'inventory-items') },
                { label: 'Blood Donors', href: moduleLink(slug, 'blood-donors') },
                { label: 'Blood Bags', href: moduleLink(slug, 'blood-bags') },
                { label: 'Ambulances', href: moduleLink(slug, 'ambulances') },
                { label: 'Ambulance Calls', href: moduleLink(slug, 'ambulance-calls') },
                { label: 'Birth Records', href: moduleLink(slug, 'birth-records') },
                { label: 'Death Records', href: moduleLink(slug, 'death-records') },
                { label: 'Notices', href: moduleLink(slug, 'notices') },
                { label: 'Certificates', href: moduleLink(slug, 'certificates') },
            ],
        },
        {
            title: 'Growth',
            items: [
                { label: 'TPA', href: moduleLink(slug, 'tpas') },
                { label: 'Referrals', href: moduleLink(slug, 'referrals') },
                { label: 'CMS Pages', href: moduleLink(slug, 'cms-pages') },
                { label: 'Live Consult', href: moduleLink(slug, 'live-consultations') },
                { label: 'Branches', href: moduleLink(slug, 'branches') },
            ],
        },
        {
            title: 'System',
            items: [
                { label: 'Settings', routeName: 'tenant.settings.index' },
            ],
        },
    ];

    const sidebar = (
        <aside className="flex h-full flex-col border-r border-slate-200/80 bg-white">
            <div className="border-b border-slate-200/80 px-4 py-5">
                <Link href={route('tenant.dashboard', slug)} className="block">
                    <span className="font-display text-lg font-semibold text-brand-dark">
                        BookMyDoc
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                        {tenant?.name ?? 'Clinic'}
                    </span>
                </Link>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
                {sections.map((section) => (
                    <div key={section.title} className="mb-5">
                        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
                            {section.title}
                        </p>
                        <div className="space-y-0.5">
                            {section.items.map((item) => (
                                <NavLink key={item.label} item={item} slug={slug} />
                            ))}
                        </div>
                    </div>
                ))}
            </nav>
            <div className="border-t border-slate-200/80 px-4 py-4">
                <p className="truncate text-sm font-medium text-ink">
                    {auth.user?.name}
                </p>
                <p className="truncate text-xs capitalize text-muted">
                    {auth.user?.role_key?.replace('_', ' ')}
                </p>
                <Link
                    href={route('profile.edit')}
                    className="mt-2 inline-block text-xs text-brand hover:text-brand-dark"
                >
                    Profile
                </Link>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen bg-surface">
            <div className="lg:hidden">
                <header className="flex items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        className="rounded-lg p-2 text-muted hover:bg-slate-100"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <span className="font-display font-semibold text-brand-dark">
                        {tenant?.name}
                    </span>
                    <div className="w-10" />
                </header>
                {sidebarOpen && (
                    <div className="fixed inset-0 z-40 lg:hidden">
                        <div
                            className="absolute inset-0 bg-slate-900/40"
                            onClick={() => setSidebarOpen(false)}
                        />
                        <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">
                            {sidebar}
                        </div>
                    </div>
                )}
            </div>

            <div className="mx-auto flex min-h-screen max-w-[1600px]">
                <div className="hidden w-64 shrink-0 lg:block">{sidebar}</div>
                <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    <FlashMessage />
                    {children}
                </main>
            </div>
        </div>
    );
}
