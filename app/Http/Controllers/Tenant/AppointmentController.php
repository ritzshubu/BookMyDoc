<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function index(string $tenant, Request $request): Response
    {
        $date = $request->input('date', now()->toDateString());

        $appointments = Appointment::with(['patient', 'doctor'])
            ->whereDate('appointment_date', $date)
            ->orderBy('appointment_time')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Tenant/Appointments/Index', [
            'appointments' => $appointments,
            'filters' => ['date' => $date],
            'patients' => Patient::where('is_active', true)->orderBy('first_name')->get(['id', 'first_name', 'last_name', 'mrn']),
            'doctors' => User::where('tenant_id', \App\Support\TenantContext::id())->where('role_key', 'doctor')->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(string $tenant, Request $request): RedirectResponse
    {
        $data = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:users,id',
            'appointment_date' => 'required|date',
            'appointment_time' => 'nullable|date_format:H:i',
            'source' => 'nullable|in:walk_in,phone,online,patient_panel',
            'reason' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $data['status'] = 'scheduled';
        $data['source'] = $data['source'] ?? 'walk_in';
        $data['created_by'] = $request->user()?->id;

        Appointment::create($data);

        return redirect()->back()->with('success', 'Appointment scheduled.');
    }

    public function update(string $tenant, Request $request, Appointment $appointment): RedirectResponse
    {
        $data = $request->validate([
            'status' => 'required|in:scheduled,confirmed,checked_in,completed,cancelled,no_show',
            'appointment_date' => 'sometimes|date',
            'appointment_time' => 'nullable|date_format:H:i',
            'notes' => 'nullable|string',
        ]);

        $appointment->update($data);

        return redirect()->back()->with('success', 'Appointment updated.');
    }
}
