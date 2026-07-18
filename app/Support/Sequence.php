<?php

namespace App\Support;

use App\Models\Invoice;
use App\Models\OpdVisit;
use App\Models\Patient;
use App\Models\Payment;
use Illuminate\Support\Str;

class Sequence
{
    public static function mrn(int $tenantId): string
    {
        $count = Patient::withoutGlobalScopes()->where('tenant_id', $tenantId)->count() + 1;

        return 'MRN'.str_pad((string) $count, 6, '0', STR_PAD_LEFT);
    }

    public static function caseId(int $tenantId, string $prefix = 'OPD'): string
    {
        $count = $prefix === 'IPD'
            ? \App\Models\IpdAdmission::withoutGlobalScopes()->where('tenant_id', $tenantId)->count() + 1
            : OpdVisit::withoutGlobalScopes()->where('tenant_id', $tenantId)->count() + 1;

        return $prefix.'-'.date('Y').'-'.str_pad((string) $count, 5, '0', STR_PAD_LEFT);
    }

    public static function invoiceNo(int $tenantId): string
    {
        $count = Invoice::withoutGlobalScopes()->where('tenant_id', $tenantId)->count() + 1;

        return 'INV-'.date('Ym').'-'.str_pad((string) $count, 5, '0', STR_PAD_LEFT);
    }

    public static function receiptNo(int $tenantId): string
    {
        $count = Payment::withoutGlobalScopes()->where('tenant_id', $tenantId)->count() + 1;

        return 'RCP-'.date('Ym').'-'.str_pad((string) $count, 5, '0', STR_PAD_LEFT);
    }

    public static function slug(string $name): string
    {
        return Str::slug($name).'-'.Str::lower(Str::random(4));
    }
}
