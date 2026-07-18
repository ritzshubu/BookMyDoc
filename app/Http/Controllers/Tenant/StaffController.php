<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(string $tenant, Request $request): Response
    {
        $query = User::query()
            ->where('tenant_id', TenantContext::id())
            ->where('is_superadmin', false)
            ->where('role_key', '!=', 'patient')
            ->latest();

        if ($role = $request->input('role_key')) {
            $query->where('role_key', $role);
        }

        return Inertia::render('Tenant/Staff/Index', [
            'staff' => $query->paginate(20)->withQueryString(),
            'filters' => $request->only('role_key'),
            'roles' => ['admin', 'doctor', 'nurse', 'reception', 'accountant', 'pharmacist', 'lab'],
        ]);
    }

    public function create(string $tenant): Response
    {
        return Inertia::render('Tenant/Staff/Create', [
            'roles' => ['admin', 'doctor', 'nurse', 'reception', 'accountant', 'pharmacist', 'lab'],
        ]);
    }

    public function store(string $tenant, Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string|max:50',
            'password' => 'required|string|min:8',
            'role_key' => 'required|string|max:50',
            'specialist' => 'nullable|string|max:255',
            'department' => 'nullable|string|max:255',
            'designation' => 'nullable|string|max:255',
            'is_active' => 'boolean',
        ]);

        User::create([
            'tenant_id' => TenantContext::id(),
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password' => Hash::make($data['password']),
            'role_key' => $data['role_key'],
            'specialist' => $data['specialist'] ?? null,
            'department' => $data['department'] ?? null,
            'designation' => $data['designation'] ?? null,
            'is_active' => $data['is_active'] ?? true,
            'is_superadmin' => false,
            'email_verified_at' => now(),
        ]);

        return redirect()->route('tenant.staff.index', $tenant)
            ->with('success', 'Staff member created.');
    }
}
