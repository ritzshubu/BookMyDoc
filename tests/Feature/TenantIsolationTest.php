<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_can_access_own_tenant_dashboard(): void
    {
        $this->seed();

        $user = User::where('email', 'admin@demo-hospital.test')->firstOrFail();
        $tenant = Tenant::where('slug', 'demo-hospital')->firstOrFail();

        $this->actingAs($user)
            ->get(route('tenant.dashboard', $tenant->slug))
            ->assertOk();
    }

    public function test_staff_cannot_access_other_tenant(): void
    {
        $this->seed();

        $other = Tenant::create([
            'name' => 'Other Clinic',
            'slug' => 'other-clinic',
            'status' => 'active',
        ]);

        $user = User::where('email', 'admin@demo-hospital.test')->firstOrFail();

        $this->actingAs($user)
            ->get(route('tenant.dashboard', $other->slug))
            ->assertForbidden();
    }

    public function test_superadmin_dashboard(): void
    {
        $this->seed();

        $admin = User::where('email', 'superadmin@bookmydoc.test')->firstOrFail();

        $this->actingAs($admin)
            ->get(route('superadmin.dashboard'))
            ->assertOk();
    }

    public function test_patient_is_redirected_from_staff_dashboard(): void
    {
        $this->seed();

        $patient = User::where('email', 'patient@demo-hospital.test')->firstOrFail();

        $this->actingAs($patient)
            ->get(route('tenant.dashboard', 'demo-hospital'))
            ->assertRedirect(route('tenant.patient.dashboard', 'demo-hospital'));
    }
}
