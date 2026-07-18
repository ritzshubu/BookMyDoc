<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Mail\AppointmentConfirmedMail;
use App\Models\Appointment;
use App\Models\Invoice;
use App\Models\Payment;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BookingPaymentController extends Controller
{
    public function index(string $tenant, Request $request): Response
    {
        $status = $request->input('status', 'pending');

        $query = Payment::query()
            ->with([
                'patient:id,first_name,last_name,phone,email',
                'invoice:id,invoice_no,total',
            ])
            ->whereNotNull('appointment_id')
            ->where('method', 'upi')
            ->latest();

        if (in_array($status, ['pending', 'approved', 'rejected'], true)) {
            $query->where('review_status', $status);
        }

        $payments = $query->paginate(20)->withQueryString();

        $payments->getCollection()->transform(function (Payment $payment) {
            $appointment = Appointment::withoutGlobalScopes()
                ->with('doctor:id,name,specialist')
                ->find($payment->appointment_id);

            return [
                'id' => $payment->id,
                'amount' => (float) $payment->amount,
                'reference' => $payment->reference,
                'review_status' => $payment->review_status,
                'paid_at' => $payment->paid_at?->toDateTimeString(),
                'reviewed_at' => $payment->reviewed_at?->toDateTimeString(),
                'proof_url' => $payment->proof_path
                    ? Storage::disk('public')->url($payment->proof_path)
                    : null,
                'patient' => $payment->patient ? [
                    'name' => $payment->patient->full_name,
                    'phone' => $payment->patient->phone,
                    'email' => $payment->patient->email,
                ] : null,
                'invoice' => $payment->invoice ? [
                    'invoice_no' => $payment->invoice->invoice_no,
                    'total' => (float) $payment->invoice->total,
                ] : null,
                'appointment' => $appointment ? [
                    'id' => $appointment->id,
                    'date' => $appointment->appointment_date?->toDateString(),
                    'time' => $appointment->appointment_time
                        ? substr((string) $appointment->appointment_time, 0, 5)
                        : null,
                    'status' => $appointment->status,
                    'doctor' => $appointment->doctor?->only(['id', 'name', 'specialist']),
                ] : null,
            ];
        });

        return Inertia::render('Tenant/BookingPayments/Index', [
            'payments' => $payments,
            'filters' => ['status' => $status],
        ]);
    }

    public function approve(string $tenant, Payment $payment): RedirectResponse
    {
        $this->assertBookingPayment($payment);

        DB::transaction(function () use ($payment) {
            $payment->update([
                'review_status' => 'approved',
                'reviewed_by' => auth()->id(),
                'reviewed_at' => now(),
                'notes' => trim(($payment->notes ?? '')."\nApproved by clinic staff."),
            ]);

            $invoice = Invoice::find($payment->invoice_id);
            if ($invoice) {
                $paid = (float) $invoice->paid + (float) $payment->amount;
                $balance = max(0, (float) $invoice->total - $paid);
                $invoice->update([
                    'paid' => $paid,
                    'balance' => $balance,
                    'status' => $balance <= 0 ? 'paid' : 'partial',
                ]);
            }

            $appointment = Appointment::withoutGlobalScopes()->find($payment->appointment_id);
            if ($appointment) {
                $appointment->update([
                    'status' => 'confirmed',
                    'payment_status' => 'paid',
                ]);
            }
        });

        $appointment = Appointment::withoutGlobalScopes()
            ->with(['patient', 'doctor', 'tenant'])
            ->find($payment->appointment_id);

        if ($appointment?->patient?->email) {
            Mail::to($appointment->patient->email)
                ->send(new AppointmentConfirmedMail($appointment));
        }

        return redirect()->back()->with('success', 'Payment approved. Appointment confirmed.');
    }

    public function reject(string $tenant, Request $request, Payment $payment): RedirectResponse
    {
        $this->assertBookingPayment($payment);

        $data = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        DB::transaction(function () use ($payment, $data) {
            $payment->update([
                'review_status' => 'rejected',
                'reviewed_by' => auth()->id(),
                'reviewed_at' => now(),
                'notes' => trim(($payment->notes ?? '')."\nRejected: ".($data['reason'] ?? 'Invalid proof')),
            ]);

            $appointment = Appointment::withoutGlobalScopes()->find($payment->appointment_id);
            if ($appointment) {
                $appointment->update([
                    'status' => 'cancelled',
                    'payment_status' => 'rejected',
                    'notes' => trim(($appointment->notes ?? '')."\nPayment rejected."),
                ]);
            }
        });

        return redirect()->back()->with('success', 'Payment rejected. Appointment cancelled.');
    }

    protected function assertBookingPayment(Payment $payment): void
    {
        if ($payment->tenant_id !== TenantContext::id()) {
            abort(403);
        }

        if (! $payment->appointment_id || $payment->method !== 'upi') {
            abort(404);
        }
    }
}
