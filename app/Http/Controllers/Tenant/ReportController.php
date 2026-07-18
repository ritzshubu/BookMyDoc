<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function dailyCollection(string $tenant, Request $request): Response
    {
        $date = $request->input('date', now()->toDateString());

        $payments = Payment::with(['patient', 'invoice'])
            ->whereDate('paid_at', $date)
            ->latest('paid_at')
            ->get();

        return Inertia::render('Tenant/Reports/DailyCollection', [
            'date' => $date,
            'payments' => $payments,
            'summary' => [
                'total' => $payments->sum('amount'),
                'count' => $payments->count(),
                'by_method' => $payments->groupBy('method')->map->sum('amount'),
            ],
        ]);
    }

    public function appointmentsList(string $tenant, Request $request): Response
    {
        $from = $request->input('from', now()->toDateString());
        $to = $request->input('to', now()->toDateString());

        $appointments = Appointment::with(['patient', 'doctor'])
            ->whereBetween('appointment_date', [$from, $to])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')))
            ->when($request->filled('doctor_id'), fn ($q) => $q->where('doctor_id', $request->input('doctor_id')))
            ->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->paginate(50)
            ->withQueryString();

        return Inertia::render('Tenant/Reports/AppointmentsList', [
            'appointments' => $appointments,
            'filters' => $request->only('from', 'to', 'status', 'doctor_id'),
            'summary' => [
                'total' => Appointment::whereBetween('appointment_date', [$from, $to])->count(),
                'by_status' => Appointment::whereBetween('appointment_date', [$from, $to])
                    ->selectRaw('status, count(*) as count')
                    ->groupBy('status')
                    ->pluck('count', 'status'),
            ],
        ]);
    }
}
