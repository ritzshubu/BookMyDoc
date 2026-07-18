<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Support\Sequence;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    public function index(string $tenant, Request $request): Response
    {
        $query = Patient::query()->latest();

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('mrn', 'like', "%{$search}%")
                    ->orWhere('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        return Inertia::render('Tenant/Patients/Index', [
            'patients' => $query->paginate(20)->withQueryString(),
            'filters' => $request->only('search'),
        ]);
    }

    public function create(string $tenant): Response
    {
        return Inertia::render('Tenant/Patients/Create');
    }

    public function store(string $tenant, Request $request): RedirectResponse
    {
        $data = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'nullable|string|max:255',
            'gender' => 'nullable|in:male,female,other',
            'date_of_birth' => 'nullable|date',
            'age' => 'nullable|integer|min:0|max:150',
            'blood_group' => 'nullable|string|max:10',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'allergies' => 'nullable|string',
            'notes' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $data['mrn'] = Sequence::mrn(TenantContext::id());
        $data['is_active'] = $data['is_active'] ?? true;

        Patient::create($data);

        return redirect()->route('tenant.patients.index', $tenant)
            ->with('success', 'Patient registered successfully.');
    }

    public function show(string $tenant, Patient $patient): Response
    {
        $patient->load([
            'appointments' => fn ($q) => $q->with('doctor')->latest()->take(20),
            'opdVisits' => fn ($q) => $q->with('doctor')->latest()->take(20),
            'invoices' => fn ($q) => $q->latest()->take(20),
        ]);

        return Inertia::render('Tenant/Patients/Show', [
            'patient' => $patient,
        ]);
    }

    public function edit(string $tenant, Patient $patient): Response
    {
        return Inertia::render('Tenant/Patients/Edit', [
            'patient' => $patient,
        ]);
    }

    public function update(string $tenant, Request $request, Patient $patient): RedirectResponse
    {
        $data = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'nullable|string|max:255',
            'gender' => 'nullable|in:male,female,other',
            'date_of_birth' => 'nullable|date',
            'age' => 'nullable|integer|min:0|max:150',
            'blood_group' => 'nullable|string|max:10',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'allergies' => 'nullable|string',
            'notes' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $patient->update($data);

        return redirect()->route('tenant.patients.show', [$tenant, $patient])
            ->with('success', 'Patient updated.');
    }

    public function destroy(string $tenant, Patient $patient): RedirectResponse
    {
        $patient->update(['is_active' => false]);

        return redirect()->route('tenant.patients.index', $tenant)
            ->with('success', 'Patient deactivated.');
    }
}
