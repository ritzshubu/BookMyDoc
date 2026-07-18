<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\TenantSetting;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    protected array $keys = [
        'clinic_name',
        'address',
        'phone',
        'email',
        'timezone',
        'currency',
        'appointment_slot_minutes',
        'invoice_footer',
        'opd_prefix',
        'ipd_prefix',
        'upi_vpa',
        'upi_name',
        'default_consultation_fee',
    ];

    public function index(string $tenant): Response
    {
        $settings = TenantSetting::query()
            ->whereIn('key', $this->keys)
            ->pluck('value', 'key');

        $tenantModel = TenantContext::get();

        return Inertia::render('Tenant/Settings/Index', [
            'settings' => collect($this->keys)->mapWithKeys(
                fn ($key) => [$key => $settings->get($key, $tenantModel?->{$key} ?? '')]
            ),
            'tenant' => $tenantModel?->only(['id', 'name', 'slug', 'email', 'phone', 'timezone', 'currency']),
        ]);
    }

    public function update(string $tenant, Request $request): RedirectResponse
    {
        $data = $request->validate([
            'clinic_name' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'timezone' => 'nullable|string|max:100',
            'currency' => 'nullable|string|max:10',
            'appointment_slot_minutes' => 'nullable|integer|min:5|max:120',
            'invoice_footer' => 'nullable|string',
            'opd_prefix' => 'nullable|string|max:10',
            'ipd_prefix' => 'nullable|string|max:10',
            'upi_vpa' => 'nullable|string|max:100',
            'upi_name' => 'nullable|string|max:100',
            'default_consultation_fee' => 'nullable|numeric|min:0',
        ]);

        $tenantModel = TenantContext::get();

        if ($tenantModel) {
            $tenantModel->update([
                'name' => $data['clinic_name'] ?? $tenantModel->name,
                'email' => $data['email'] ?? $tenantModel->email,
                'phone' => $data['phone'] ?? $tenantModel->phone,
                'timezone' => $data['timezone'] ?? $tenantModel->timezone,
                'currency' => $data['currency'] ?? $tenantModel->currency,
            ]);
        }

        foreach ($data as $key => $value) {
            if ($value === null) {
                continue;
            }

            TenantSetting::updateOrCreate(
                ['tenant_id' => TenantContext::id(), 'key' => $key],
                ['value' => (string) $value]
            );
        }

        return redirect()->back()->with('success', 'Settings saved.');
    }
}
