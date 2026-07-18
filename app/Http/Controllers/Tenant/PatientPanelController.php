<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Invoice;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PatientPanelController extends Controller
{
    public function dashboard(string $tenant, Request $request): Response
    {
        $user = $request->user();
        $patientId = $user?->patient_id;

        abort_unless($patientId, 403, 'No patient profile linked to this account.');

        return Inertia::render('Tenant/PatientPanel/Dashboard', [
            'upcomingAppointments' => Appointment::with('doctor')
                ->where('patient_id', $patientId)
                ->whereDate('appointment_date', '>=', today())
                ->whereNotIn('status', ['cancelled', 'no_show'])
                ->orderBy('appointment_date')
                ->orderBy('appointment_time')
                ->take(10)
                ->get(),
            'recentAppointments' => Appointment::with('doctor')
                ->where('patient_id', $patientId)
                ->latest('appointment_date')
                ->take(10)
                ->get(),
            'invoices' => Invoice::where('patient_id', $patientId)
                ->latest('invoice_date')
                ->take(10)
                ->get(['id', 'invoice_no', 'invoice_date', 'total', 'paid', 'balance', 'status']),
            'stats' => [
                'upcoming' => Appointment::where('patient_id', $patientId)
                    ->whereDate('appointment_date', '>=', today())
                    ->whereNotIn('status', ['cancelled', 'no_show', 'completed'])
                    ->count(),
                'outstanding' => Invoice::where('patient_id', $patientId)
                    ->whereIn('status', ['unpaid', 'partial'])
                    ->sum('balance'),
            ],
        ]);
    }
}
