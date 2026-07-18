export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role_key?: string;
    is_superadmin?: boolean;
    tenant_id?: number | null;
}

export interface Tenant {
    id: number;
    name: string;
    slug: string;
    currency?: string;
    email?: string;
    phone?: string;
    timezone?: string;
}

export interface PaginatorLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number;
    to?: number;
    links?: PaginatorLink[];
}

export interface ModuleField {
    name: string;
    label: string;
    type: string;
    options?: string[];
    relation?: string;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User | null;
    };
    tenant?: Tenant | null;
    flash?: {
        success?: string | null;
        error?: string | null;
    };
};
