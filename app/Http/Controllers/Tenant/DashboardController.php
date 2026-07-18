<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Invoice;
use App\Models\OpdVisit;
use App\Models\Patient;
use App\Models\Payment;
use App\Support\TenantContext;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(string $tenant): Response
    {
        $today = now()->toDateString();

        return Inertia::render('Tenant/Dashboard', [
            'stats' => [
                'patients_today' => Patient::whereDate('created_at', $today)->count(),
                'appointments_today' => Appointment::whereDate('appointment_date', $today)->count(),
                'open_opd' => OpdVisit::where('status', 'open')->count(),
                'unpaid_invoices' => Invoice::whereIn('status', ['unpaid', 'partial'])->count(),
                'collection_today' => Payment::whereDate('paid_at', $today)->sum('amount'),
            ],
            'recentAppointments' => Appointment::with(['patient', 'doctor'])
                ->whereDate('appointment_date', $today)
                ->orderBy('appointment_time')
                ->take(10)
                ->get(),
            'tenant' => TenantContext::get(),
        ]);
    }
}
