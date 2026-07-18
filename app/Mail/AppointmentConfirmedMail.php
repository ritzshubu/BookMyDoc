<?php

namespace App\Mail;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AppointmentConfirmedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Appointment $appointment) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Appointment confirmed — '.$this->appointment->doctor?->name,
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: $this->buildHtml(),
        );
    }

    protected function buildHtml(): string
    {
        $appointment = $this->appointment->loadMissing(['patient', 'doctor', 'tenant']);
        $patient = $appointment->patient;
        $doctor = $appointment->doctor;
        $clinic = $appointment->tenant;
        $date = $appointment->appointment_date?->format('D, d M Y');
        $time = $appointment->appointment_time
            ? substr((string) $appointment->appointment_time, 0, 5)
            : 'TBD';
        $statusUrl = url('/bookings/'.$appointment->booking_token.'/status');

        return <<<HTML
        <div style="font-family: Georgia, serif; color: #1e293b; line-height: 1.5;">
            <h1 style="color: #0f766e;">Appointment confirmed</h1>
            <p>Hi {$patient?->first_name},</p>
            <p>Your payment was verified. Your appointment is confirmed.</p>
            <ul>
                <li><strong>Doctor:</strong> {$doctor?->name}</li>
                <li><strong>Clinic:</strong> {$clinic?->name}</li>
                <li><strong>Date:</strong> {$date}</li>
                <li><strong>Time:</strong> {$time}</li>
            </ul>
            <p><a href="{$statusUrl}" style="color: #0d9488;">View booking status</a></p>
            <p style="color: #64748b; font-size: 14px;">— BookMyDoc</p>
        </div>
        HTML;
    }
}
