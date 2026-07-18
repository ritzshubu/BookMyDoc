<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Public\BookingController;
use App\Http\Controllers\Public\MarketplaceController;
use App\Http\Controllers\SuperAdmin\DashboardController as SuperAdminDashboard;
use App\Http\Controllers\SuperAdmin\PlanController;
use App\Http\Controllers\SuperAdmin\TenantController as SuperAdminTenantController;
use App\Http\Controllers\Tenant\AppointmentController;
use App\Http\Controllers\Tenant\BillingController;
use App\Http\Controllers\Tenant\BookingPaymentController;
use App\Http\Controllers\Tenant\DashboardController as TenantDashboard;
use App\Http\Controllers\Tenant\ModuleController;
use App\Http\Controllers\Tenant\OpdController;
use App\Http\Controllers\Tenant\PatientController;
use App\Http\Controllers\Tenant\PatientPanelController;
use App\Http\Controllers\Tenant\ReportController;
use App\Http\Controllers\Tenant\SettingsController;
use App\Http\Controllers\Tenant\StaffController;
use App\Http\Middleware\EnsureNotPatient;
use App\Http\Middleware\EnsureSuperAdmin;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [MarketplaceController::class, 'home'])->name('home');
Route::get('/search', [MarketplaceController::class, 'search'])->name('public.search');
Route::get('/cities/{city}', [MarketplaceController::class, 'city'])->name('public.city');
Route::get('/doctors/{doctor}', [MarketplaceController::class, 'doctor'])->name('public.doctors.show');
Route::get('/doctors/{doctor}/book', [BookingController::class, 'create'])->name('public.doctors.book');
Route::post('/doctors/{doctor}/book', [BookingController::class, 'store'])->name('public.doctors.book.store');
Route::get('/bookings/{token}/pay', [BookingController::class, 'pay'])->name('public.bookings.pay');
Route::post('/bookings/{token}/pay', [BookingController::class, 'submitPayment'])->name('public.bookings.pay.store');
Route::get('/bookings/{token}/status', [BookingController::class, 'status'])->name('public.bookings.status');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        $user = auth()->user();

        if ($user->is_superadmin) {
            return redirect()->route('superadmin.dashboard');
        }

        if ($user->tenant_id && $user->tenant) {
            if ($user->role_key === 'patient') {
                return redirect()->route('tenant.patient.dashboard', $user->tenant->slug);
            }

            return redirect()->route('tenant.dashboard', $user->tenant->slug);
        }

        return Inertia::render('Dashboard');
    })->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'verified', EnsureSuperAdmin::class])
    ->prefix('superadmin')
    ->name('superadmin.')
    ->group(function () {
        Route::get('/', [SuperAdminDashboard::class, 'index'])->name('dashboard');
        Route::get('/tenants', [SuperAdminTenantController::class, 'index'])->name('tenants.index');
        Route::post('/tenants', [SuperAdminTenantController::class, 'store'])->name('tenants.store');
        Route::put('/tenants/{tenant}', [SuperAdminTenantController::class, 'update'])->name('tenants.update');
        Route::get('/plans', [PlanController::class, 'index'])->name('plans.index');
        Route::post('/plans', [PlanController::class, 'store'])->name('plans.store');
        Route::put('/plans/{plan}', [PlanController::class, 'update'])->name('plans.update');
    });

Route::middleware(['auth', 'verified'])
    ->prefix('t/{tenant}')
    ->name('tenant.')
    ->group(function () {
        Route::get('/patient', [PatientPanelController::class, 'dashboard'])->name('patient.dashboard');

        Route::middleware([EnsureNotPatient::class])->group(function () {
            Route::get('/', [TenantDashboard::class, 'index'])->name('dashboard');

            Route::get('/patients', [PatientController::class, 'index'])->name('patients.index');
            Route::get('/patients/create', [PatientController::class, 'create'])->name('patients.create');
            Route::post('/patients', [PatientController::class, 'store'])->name('patients.store');
            Route::get('/patients/{patient}', [PatientController::class, 'show'])->name('patients.show');
            Route::get('/patients/{patient}/edit', [PatientController::class, 'edit'])->name('patients.edit');
            Route::put('/patients/{patient}', [PatientController::class, 'update'])->name('patients.update');
            Route::delete('/patients/{patient}', [PatientController::class, 'destroy'])->name('patients.destroy');

            Route::get('/appointments', [AppointmentController::class, 'index'])->name('appointments.index');
            Route::post('/appointments', [AppointmentController::class, 'store'])->name('appointments.store');
            Route::put('/appointments/{appointment}', [AppointmentController::class, 'update'])->name('appointments.update');

            Route::get('/booking-payments', [BookingPaymentController::class, 'index'])->name('booking-payments.index');
            Route::post('/booking-payments/{payment}/approve', [BookingPaymentController::class, 'approve'])->name('booking-payments.approve');
            Route::post('/booking-payments/{payment}/reject', [BookingPaymentController::class, 'reject'])->name('booking-payments.reject');

            Route::get('/opd', [OpdController::class, 'index'])->name('opd.index');
            Route::get('/opd/create', [OpdController::class, 'create'])->name('opd.create');
            Route::post('/opd', [OpdController::class, 'store'])->name('opd.store');
            Route::get('/opd/{opd}', [OpdController::class, 'show'])->name('opd.show');
            Route::post('/opd/{opd}/vitals', [OpdController::class, 'storeVital'])->name('opd.vitals');
            Route::post('/opd/{opd}/prescriptions', [OpdController::class, 'storePrescription'])->name('opd.prescriptions');
            Route::post('/opd/{opd}/discharge', [OpdController::class, 'discharge'])->name('opd.discharge');

            Route::get('/billing/charges', [BillingController::class, 'chargesIndex'])->name('billing.charges');
            Route::post('/billing/charges', [BillingController::class, 'storeCharge'])->name('billing.charges.store');
            Route::get('/billing/invoices', [BillingController::class, 'invoicesIndex'])->name('billing.invoices');
            Route::get('/billing/invoices/create', [BillingController::class, 'createInvoice'])->name('billing.invoices.create');
            Route::post('/billing/invoices', [BillingController::class, 'storeInvoice'])->name('billing.invoices.store');
            Route::get('/billing/invoices/{invoice}', [BillingController::class, 'showInvoice'])->name('billing.invoices.show');
            Route::post('/billing/invoices/{invoice}/payments', [BillingController::class, 'storePayment'])->name('billing.payments.store');

            Route::get('/reports/daily-collection', [ReportController::class, 'dailyCollection'])->name('reports.daily');
            Route::get('/reports/appointments', [ReportController::class, 'appointmentsList'])->name('reports.appointments');

            Route::get('/staff', [StaffController::class, 'index'])->name('staff.index');
            Route::post('/staff', [StaffController::class, 'store'])->name('staff.store');

            Route::get('/settings', [SettingsController::class, 'index'])->name('settings.index');
            Route::put('/settings', [SettingsController::class, 'update'])->name('settings.update');

            Route::get('/modules/{resource}', [ModuleController::class, 'index'])->name('modules.index');
            Route::post('/modules/{resource}', [ModuleController::class, 'store'])->name('modules.store');
            Route::put('/modules/{resource}/{id}', [ModuleController::class, 'update'])->name('modules.update');
            Route::delete('/modules/{resource}/{id}', [ModuleController::class, 'destroy'])->name('modules.destroy');
            Route::post('/modules/ipd/{id}/discharge', [ModuleController::class, 'discharge'])->name('modules.ipd.discharge');
        });
    });

require __DIR__.'/auth.php';
