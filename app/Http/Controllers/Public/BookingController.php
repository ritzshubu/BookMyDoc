<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Charge;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\TenantSetting;
use App\Models\User;
use App\Support\Sequence;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function create(int $doctor): Response
    {
        $user = $this->listedDoctor($doctor);

        return Inertia::render('Public/Book', [
            'doctor' => $this->doctorPayload($user),
            'fee' => $this->consultationFee($user),
            'upi' => $this->upiSettings((int) $user->tenant_id),
        ]);
    }

    public function store(int $doctor, Request $request): RedirectResponse
    {
        $user = $this->listedDoctor($doctor);
        $tenant = $user->tenant;
        TenantContext::set($tenant);

        $data = $request->validate([
            'first_name' => 'required|string|max:100',
            'last_name' => 'nullable|string|max:100',
            'phone' => 'required|string|max:20',
            'email' => 'nullable|email|max:255',
            'gender' => 'nullable|in:male,female,other',
            'appointment_date' => 'required|date|after_or_equal:today',
            'appointment_time' => 'required|date_format:H:i',
            'reason' => 'nullable|string|max:1000',
        ]);

        $fee = $this->consultationFee($user);
        $token = Str::random(40);

        $appointment = DB::transaction(function () use ($data, $user, $tenant, $fee, $token) {
            $patient = Patient::withoutGlobalScopes()
                ->where('tenant_id', $tenant->id)
                ->where('phone', $data['phone'])
                ->first();

            if (! $patient) {
                $patient = Patient::withoutGlobalScopes()->create([
                    'tenant_id' => $tenant->id,
                    'mrn' => Sequence::mrn($tenant->id),
                    'first_name' => $data['first_name'],
                    'last_name' => $data['last_name'] ?? null,
                    'phone' => $data['phone'],
                    'email' => $data['email'] ?? null,
                    'gender' => $data['gender'] ?? null,
                    'city' => $tenant->city,
                    'is_active' => true,
                ]);
            } else {
                $patient->update([
                    'first_name' => $data['first_name'],
                    'last_name' => $data['last_name'] ?? $patient->last_name,
                    'email' => $data['email'] ?? $patient->email,
                    'gender' => $data['gender'] ?? $patient->gender,
                ]);
            }

            $invoice = null;
            if ($fee > 0) {
                $invoice = Invoice::withoutGlobalScopes()->create([
                    'tenant_id' => $tenant->id,
                    'invoice_no' => Sequence::invoiceNo($tenant->id),
                    'patient_id' => $patient->id,
                    'module' => 'opd',
                    'invoice_date' => now()->toDateString(),
                    'subtotal' => $fee,
                    'discount' => 0,
                    'tax' => 0,
                    'total' => $fee,
                    'paid' => 0,
                    'balance' => $fee,
                    'status' => 'unpaid',
                    'notes' => 'Online consultation booking',
                ]);

                $charge = Charge::withoutGlobalScopes()
                    ->where('tenant_id', $tenant->id)
                    ->where('code', 'CONS')
                    ->first();

                InvoiceItem::withoutGlobalScopes()->create([
                    'tenant_id' => $tenant->id,
                    'invoice_id' => $invoice->id,
                    'charge_id' => $charge?->id,
                    'description' => 'Consultation — '.$user->name,
                    'quantity' => 1,
                    'unit_price' => $fee,
                    'total' => $fee,
                ]);
            }

            return Appointment::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'patient_id' => $patient->id,
                'doctor_id' => $user->id,
                'appointment_date' => $data['appointment_date'],
                'appointment_time' => $data['appointment_time'],
                'status' => 'scheduled',
                'source' => 'online',
                'reason' => $data['reason'] ?? null,
                'booking_token' => $token,
                'payment_status' => $fee > 0 ? 'awaiting_payment' : 'not_required',
                'invoice_id' => $invoice?->id,
            ]);
        });

        TenantContext::clear();

        if ($fee > 0) {
            return redirect()->route('public.bookings.pay', $appointment->booking_token);
        }

        $appointment->update(['status' => 'confirmed', 'payment_status' => 'not_required']);

        return redirect()->route('public.bookings.status', $appointment->booking_token)
            ->with('success', 'Appointment booked. No payment required.');
    }

    public function pay(string $token): Response|RedirectResponse
    {
        $appointment = $this->findByToken($token)->load(['doctor.tenant', 'patient', 'invoice']);

        if (in_array($appointment->payment_status, ['paid', 'not_required'], true)
            || $appointment->status === 'confirmed') {
            return redirect()->route('public.bookings.status', $token);
        }

        if ($appointment->payment_status === 'pending_review') {
            return redirect()->route('public.bookings.status', $token);
        }

        $tenantId = (int) $appointment->tenant_id;

        return Inertia::render('Public/Pay', [
            'booking' => [
                'token' => $appointment->booking_token,
                'date' => $appointment->appointment_date?->toDateString(),
                'time' => $appointment->appointment_time
                    ? substr((string) $appointment->appointment_time, 0, 5)
                    : null,
                'reason' => $appointment->reason,
                'payment_status' => $appointment->payment_status,
                'amount' => (float) ($appointment->invoice?->total ?? 0),
                'doctor' => [
                    'name' => $appointment->doctor?->name,
                    'specialist' => $appointment->doctor?->specialist,
                ],
                'clinic' => [
                    'name' => $appointment->doctor?->tenant?->name,
                    'city' => $appointment->doctor?->tenant?->city,
                ],
                'patient' => [
                    'name' => $appointment->patient?->full_name,
                    'phone' => $appointment->patient?->phone,
                    'email' => $appointment->patient?->email,
                ],
            ],
            'upi' => $this->upiSettings($tenantId),
        ]);
    }

    public function submitPayment(string $token, Request $request): RedirectResponse
    {
        $appointment = $this->findByToken($token);

        if ($appointment->payment_status === 'paid' || $appointment->status === 'confirmed') {
            return redirect()->route('public.bookings.status', $token);
        }

        if ($appointment->payment_status === 'pending_review') {
            return redirect()->route('public.bookings.status', $token)
                ->with('success', 'Payment proof already submitted. Awaiting clinic review.');
        }

        $data = $request->validate([
            'upi_reference' => 'nullable|string|max:100',
            'proof' => 'required|file|mimes:jpg,jpeg,png,webp,pdf|max:5120',
        ]);

        $tenant = $appointment->tenant ?? \App\Models\Tenant::findOrFail($appointment->tenant_id);
        TenantContext::set($tenant);

        $path = $request->file('proof')->store(
            'payment-proofs/'.$tenant->id,
            'public'
        );

        DB::transaction(function () use ($appointment, $data, $path, $tenant) {
            $invoice = $appointment->invoice_id
                ? Invoice::withoutGlobalScopes()->find($appointment->invoice_id)
                : null;

            if (! $invoice) {
                abort(422, 'Invoice missing for this booking.');
            }

            Payment::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'invoice_id' => $invoice->id,
                'patient_id' => $appointment->patient_id,
                'appointment_id' => $appointment->id,
                'receipt_no' => Sequence::receiptNo($tenant->id),
                'amount' => $invoice->total,
                'method' => 'upi',
                'reference' => $data['upi_reference'] ?? null,
                'paid_at' => now(),
                'notes' => 'Guest UPI booking — awaiting review',
                'proof_path' => $path,
                'review_status' => 'pending',
            ]);

            $appointment->update(['payment_status' => 'pending_review']);
        });

        TenantContext::clear();

        return redirect()->route('public.bookings.status', $token)
            ->with('success', 'Payment proof uploaded. The clinic will confirm shortly.');
    }

    public function status(string $token): Response
    {
        $appointment = $this->findByToken($token)->load(['doctor.tenant', 'patient', 'invoice']);

        $payment = Payment::withoutGlobalScopes()
            ->where('appointment_id', $appointment->id)
            ->latest()
            ->first();

        return Inertia::render('Public/BookingStatus', [
            'booking' => [
                'token' => $appointment->booking_token,
                'status' => $appointment->status,
                'payment_status' => $appointment->payment_status,
                'date' => $appointment->appointment_date?->toDateString(),
                'time' => $appointment->appointment_time
                    ? substr((string) $appointment->appointment_time, 0, 5)
                    : null,
                'reason' => $appointment->reason,
                'amount' => (float) ($appointment->invoice?->total ?? 0),
                'doctor' => [
                    'name' => $appointment->doctor?->name,
                    'specialist' => $appointment->doctor?->specialist,
                ],
                'clinic' => [
                    'name' => $appointment->doctor?->tenant?->name,
                    'city' => $appointment->doctor?->tenant?->city,
                    'phone' => $appointment->doctor?->tenant?->phone,
                ],
                'patient' => [
                    'name' => $appointment->patient?->full_name,
                    'phone' => $appointment->patient?->phone,
                    'email' => $appointment->patient?->email,
                ],
                'review_status' => $payment?->review_status,
            ],
        ]);
    }

    protected function listedDoctor(int $id): User
    {
        return User::query()
            ->with('tenant')
            ->where('role_key', 'doctor')
            ->where('is_active', true)
            ->where('is_listed', true)
            ->whereHas('tenant', fn ($q) => $q->whereIn('status', ['active', 'trial']))
            ->findOrFail($id);
    }

    protected function findByToken(string $token): Appointment
    {
        return Appointment::withoutGlobalScopes()
            ->where('booking_token', $token)
            ->where('source', 'online')
            ->firstOrFail();
    }

    protected function consultationFee(User $doctor): float
    {
        if ($doctor->consultation_fee !== null) {
            return (float) $doctor->consultation_fee;
        }

        $default = TenantSetting::withoutGlobalScopes()
            ->where('tenant_id', $doctor->tenant_id)
            ->where('key', 'default_consultation_fee')
            ->value('value');

        if ($default !== null && $default !== '') {
            return (float) $default;
        }

        $charge = Charge::withoutGlobalScopes()
            ->where('tenant_id', $doctor->tenant_id)
            ->where('code', 'CONS')
            ->value('amount');

        return (float) ($charge ?? 500);
    }

    protected function upiSettings(int $tenantId): array
    {
        $settings = TenantSetting::withoutGlobalScopes()
            ->where('tenant_id', $tenantId)
            ->whereIn('key', ['upi_vpa', 'upi_name'])
            ->pluck('value', 'key');

        return [
            'vpa' => $settings->get('upi_vpa', 'clinic@upi'),
            'name' => $settings->get('upi_name', 'Clinic UPI'),
        ];
    }

    protected function doctorPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'specialist' => $user->specialist,
            'consultation_fee' => $user->consultation_fee,
            'bio' => $user->bio,
            'tenant' => $user->tenant?->only(['id', 'name', 'slug', 'city', 'address', 'phone']),
        ];
    }
}
