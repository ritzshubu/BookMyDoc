<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Charge;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\User;
use App\Support\Sequence;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class TenantController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('SuperAdmin/Tenants/Index', [
            'tenants' => Tenant::with('plan')->latest()->paginate(20),
            'plans' => Plan::where('is_active', true)->get(['id', 'name', 'price_monthly']),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email',
            'phone' => 'nullable|string|max:50',
            'plan_id' => 'nullable|exists:plans,id',
            'admin_name' => 'required|string|max:255',
            'admin_email' => 'required|email|unique:users,email',
            'admin_password' => 'required|string|min:8',
        ]);

        DB::transaction(function () use ($data) {
            $tenant = Tenant::create([
                'name' => $data['name'],
                'slug' => Sequence::slug($data['name']),
                'email' => $data['email'] ?? $data['admin_email'],
                'phone' => $data['phone'] ?? null,
                'plan_id' => $data['plan_id'] ?? null,
                'status' => 'trial',
                'trial_ends_at' => now()->addDays(14),
            ]);

            if (! empty($data['plan_id'])) {
                Subscription::withoutGlobalScopes()->create([
                    'tenant_id' => $tenant->id,
                    'plan_id' => $data['plan_id'],
                    'status' => 'trialing',
                    'starts_at' => now(),
                    'ends_at' => now()->addDays(14),
                ]);
            }

            User::create([
                'tenant_id' => $tenant->id,
                'name' => $data['admin_name'],
                'email' => $data['admin_email'],
                'password' => Hash::make($data['admin_password']),
                'role_key' => 'admin',
                'is_active' => true,
                'email_verified_at' => now(),
            ]);

            foreach ([
                ['Consultation', 'CONS', 'opd', 500],
                ['Follow-up', 'FUP', 'opd', 300],
                ['Admission fee', 'ADM', 'ipd', 1000],
            ] as [$name, $code, $cat, $amt]) {
                Charge::withoutGlobalScopes()->create([
                    'tenant_id' => $tenant->id,
                    'name' => $name,
                    'code' => $code,
                    'category' => $cat,
                    'amount' => $amt,
                ]);
            }
        });

        return redirect()->back()->with('success', 'Clinic created successfully.');
    }

    public function update(Request $request, Tenant $tenant)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'status' => 'required|in:active,trial,suspended,cancelled',
            'plan_id' => 'nullable|exists:plans,id',
            'email' => 'nullable|email',
            'phone' => 'nullable|string|max:50',
        ]);

        $tenant->update($data);

        return redirect()->back()->with('success', 'Clinic updated.');
    }
}
