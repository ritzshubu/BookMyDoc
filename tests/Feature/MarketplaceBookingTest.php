<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MarketplaceBookingTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_lists_cities_and_doctors(): void
    {
        $this->seed();

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Public/Home')
                ->has('cities')
                ->has('featuredDoctors'));
    }

    public function test_guest_can_book_and_upload_upi_proof(): void
    {
        Storage::fake('public');
        $this->seed();

        $doctor = User::where('email', 'doctor@demo-hospital.test')->firstOrFail();

        $response = $this->post(route('public.doctors.book.store', $doctor->id), [
            'first_name' => 'Guest',
            'last_name' => 'Patient',
            'phone' => '9000011122',
            'email' => 'guest@example.com',
            'appointment_date' => now()->addDay()->toDateString(),
            'appointment_time' => '11:00',
            'reason' => 'Checkup',
        ]);

        $appointment = Appointment::withoutGlobalScopes()
            ->where('doctor_id', $doctor->id)
            ->where('source', 'online')
            ->latest('id')
            ->firstOrFail();

        $response->assertRedirect(route('public.bookings.pay', $appointment->booking_token));
        $this->assertSame('awaiting_payment', $appointment->payment_status);

        $pay = $this->post(route('public.bookings.pay.store', $appointment->booking_token), [
            'upi_reference' => 'TXN123',
            'proof' => UploadedFile::fake()->image('upi.jpg'),
        ]);

        $pay->assertRedirect(route('public.bookings.status', $appointment->booking_token));

        $appointment->refresh();
        $this->assertSame('pending_review', $appointment->payment_status);

        $payment = Payment::withoutGlobalScopes()
            ->where('appointment_id', $appointment->id)
            ->firstOrFail();
        $this->assertSame('pending', $payment->review_status);
        Storage::disk('public')->assertExists($payment->proof_path);
    }

    public function test_clinic_can_approve_payment_and_confirm(): void
    {
        Storage::fake('public');
        Mail::fake();
        $this->seed();

        $doctor = User::where('email', 'doctor@demo-hospital.test')->firstOrFail();
        $admin = User::where('email', 'admin@demo-hospital.test')->firstOrFail();

        $this->post(route('public.doctors.book.store', $doctor->id), [
            'first_name' => 'Guest',
            'last_name' => 'Patient',
            'phone' => '9000011133',
            'email' => 'guest2@example.com',
            'appointment_date' => now()->addDay()->toDateString(),
            'appointment_time' => '12:00',
        ]);

        $appointment = Appointment::withoutGlobalScopes()
            ->where('doctor_id', $doctor->id)
            ->where('source', 'online')
            ->latest('id')
            ->firstOrFail();

        $this->post(route('public.bookings.pay.store', $appointment->booking_token), [
            'proof' => UploadedFile::fake()->image('upi.png'),
        ]);

        $payment = Payment::withoutGlobalScopes()
            ->where('appointment_id', $appointment->id)
            ->firstOrFail();

        $this->actingAs($admin)
            ->post(route('tenant.booking-payments.approve', ['demo-hospital', $payment->id]))
            ->assertRedirect();

        $appointment->refresh();
        $this->assertSame('confirmed', $appointment->status);
        $this->assertSame('paid', $appointment->payment_status);

        Mail::assertSent(\App\Mail\AppointmentConfirmedMail::class);
    }
}
