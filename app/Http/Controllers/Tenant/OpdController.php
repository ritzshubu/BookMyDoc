<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\OpdVisit;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\User;
use App\Models\Vital;
use App\Support\Sequence;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OpdController extends Controller
{
    public function index(string $tenant, Request $request): Response
    {
        $query = OpdVisit::with(['patient', 'doctor'])->latest('visited_at');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        return Inertia::render('Tenant/Opd/Index', [
            'visits' => $query->paginate(20)->withQueryString(),
            'filters' => $request->only('status'),
        ]);
    }

    public function create(string $tenant, Request $request): Response
    {
        return Inertia::render('Tenant/Opd/Create', [
            'patients' => Patient::where('is_active', true)->orderBy('first_name')->get(['id', 'first_name', 'last_name', 'mrn']),
            'doctors' => User::where('tenant_id', TenantContext::id())->where('role_key', 'doctor')->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'appointments' => Appointment::with('patient')
                ->whereDate('appointment_date', today())
                ->whereIn('status', ['scheduled', 'confirmed', 'checked_in'])
                ->get(),
            'prefill' => $request->only('patient_id', 'appointment_id', 'doctor_id'),
        ]);
    }

    public function store(string $tenant, Request $request): RedirectResponse
    {
        $data = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'nullable|exists:users,id',
            'appointment_id' => 'nullable|exists:appointments,id',
            'symptoms' => 'nullable|string|max:255',
            'diagnosis' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $visit = OpdVisit::create([
            ...$data,
            'case_id' => Sequence::caseId(TenantContext::id()),
            'visited_at' => now(),
            'status' => 'open',
        ]);

        if (! empty($data['appointment_id'])) {
            Appointment::whereKey($data['appointment_id'])->update(['status' => 'checked_in']);
        }

        return redirect()->route('tenant.opd.show', [$tenant, $visit])
            ->with('success', 'OPD visit opened.');
    }

    public function show(string $tenant, OpdVisit $opd): Response
    {
        $opd->load(['patient', 'doctor', 'vitals', 'prescriptions']);

        return Inertia::render('Tenant/Opd/Show', [
            'visit' => $opd,
        ]);
    }

    public function storeVital(string $tenant, Request $request, OpdVisit $opd): RedirectResponse
    {
        $data = $request->validate([
            'height_cm' => 'nullable|numeric|min:0',
            'weight_kg' => 'nullable|numeric|min:0',
            'bp_systolic' => 'nullable|integer|min:0',
            'bp_diastolic' => 'nullable|integer|min:0',
            'pulse' => 'nullable|integer|min:0',
            'temperature_c' => 'nullable|numeric',
            'spo2' => 'nullable|integer|min:0|max:100',
            'notes' => 'nullable|string',
        ]);

        if (! empty($data['height_cm']) && ! empty($data['weight_kg']) && $data['height_cm'] > 0) {
            $heightM = $data['height_cm'] / 100;
            $data['bmi'] = round($data['weight_kg'] / ($heightM * $heightM), 2);
        }

        Vital::create([
            ...$data,
            'opd_visit_id' => $opd->id,
            'patient_id' => $opd->patient_id,
            'recorded_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Vitals recorded.');
    }

    public function storePrescription(string $tenant, Request $request, OpdVisit $opd): RedirectResponse
    {
        $data = $request->validate([
            'medicine_name' => 'required|string|max:255',
            'dosage' => 'nullable|string|max:100',
            'frequency' => 'nullable|string|max:100',
            'duration' => 'nullable|string|max:100',
            'instructions' => 'nullable|string',
            'doctor_id' => 'nullable|exists:users,id',
        ]);

        Prescription::create([
            ...$data,
            'opd_visit_id' => $opd->id,
            'patient_id' => $opd->patient_id,
            'doctor_id' => $data['doctor_id'] ?? $opd->doctor_id ?? $request->user()?->id,
        ]);

        return redirect()->back()->with('success', 'Prescription added.');
    }

    public function discharge(string $tenant, Request $request, OpdVisit $opd): RedirectResponse
    {
        $data = $request->validate([
            'diagnosis' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $opd->update([
            ...$data,
            'status' => 'discharged',
        ]);

        if ($opd->appointment_id) {
            Appointment::whereKey($opd->appointment_id)->update(['status' => 'completed']);
        }

        return redirect()->route('tenant.opd.index', $tenant)
            ->with('success', 'Patient discharged from OPD.');
    }
}
