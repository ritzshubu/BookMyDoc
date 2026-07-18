<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Charge;
use App\Models\Patient;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\TenantSetting;
use App\Models\User;
use App\Models\Ward;
use App\Models\Bed;
use App\Models\Medicine;
use App\Models\LabTest;
use App\Models\Department;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $starter = Plan::create([
            'name' => 'Starter',
            'slug' => 'starter',
            'description' => 'For small clinics',
            'price_monthly' => 1999,
            'max_users' => 15,
            'max_patients' => 2000,
            'features' => ['opd', 'billing', 'appointments'],
            'is_active' => true,
        ]);

        $growth = Plan::create([
            'name' => 'Growth',
            'slug' => 'growth',
            'description' => 'Full hospital modules',
            'price_monthly' => 4999,
            'max_users' => 100,
            'max_patients' => 50000,
            'features' => ['opd', 'ipd', 'pharmacy', 'lab', 'billing', 'hr', 'cms'],
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Platform Superadmin',
            'email' => 'superadmin@bookmydoc.test',
            'password' => Hash::make('password'),
            'is_superadmin' => true,
            'role_key' => 'admin',
            'email_verified_at' => now(),
        ]);

        $tenant = Tenant::create([
            'name' => 'Demo City Hospital',
            'slug' => 'demo-hospital',
            'email' => 'admin@demo-hospital.test',
            'phone' => '+91 98765 43210',
            'address' => '12 Marine Drive, Mumbai',
            'city' => 'Mumbai',
            'country' => 'India',
            'plan_id' => $growth->id,
            'status' => 'active',
            'timezone' => 'Asia/Kolkata',
            'currency' => 'INR',
        ]);

        Subscription::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'plan_id' => $growth->id,
            'status' => 'active',
            'starts_at' => now(),
            'ends_at' => now()->addYear(),
        ]);

        foreach ([
            ['upi_vpa', 'demohospital@upi'],
            ['upi_name', 'Demo City Hospital'],
            ['default_consultation_fee', '500'],
        ] as [$key, $value]) {
            TenantSetting::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'key' => $key,
                'value' => $value,
            ]);
        }

        $admin = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Clinic Admin',
            'email' => 'admin@demo-hospital.test',
            'password' => Hash::make('password'),
            'role_key' => 'admin',
            'email_verified_at' => now(),
        ]);

        $doctor = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Dr. Ananya Sharma',
            'email' => 'doctor@demo-hospital.test',
            'password' => Hash::make('password'),
            'role_key' => 'doctor',
            'specialist' => 'General Medicine',
            'consultation_fee' => 500,
            'bio' => 'Senior physician with 12 years of experience in adult medicine and preventive care.',
            'is_listed' => true,
            'email_verified_at' => now(),
        ]);

        User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Dr. Rohan Mehta',
            'email' => 'cardio@demo-hospital.test',
            'password' => Hash::make('password'),
            'role_key' => 'doctor',
            'specialist' => 'Cardiology',
            'consultation_fee' => 800,
            'bio' => 'Interventional cardiologist focusing on hypertension and heart failure.',
            'is_listed' => true,
            'email_verified_at' => now(),
        ]);

        User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Reception Desk',
            'email' => 'reception@demo-hospital.test',
            'password' => Hash::make('password'),
            'role_key' => 'reception',
            'email_verified_at' => now(),
        ]);

        foreach ([
            ['Consultation', 'CONS', 'opd', 500],
            ['Follow-up', 'FUP', 'opd', 300],
            ['Admission fee', 'ADM', 'ipd', 1500],
            ['CBC', 'CBC', 'pathology', 450],
            ['X-Ray Chest', 'XRC', 'radiology', 800],
        ] as [$name, $code, $cat, $amt]) {
            Charge::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'name' => $name,
                'code' => $code,
                'category' => $cat,
                'amount' => $amt,
            ]);
        }

        $patient = Patient::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'mrn' => 'MRN000001',
            'first_name' => 'Rahul',
            'last_name' => 'Verma',
            'gender' => 'male',
            'age' => 34,
            'phone' => '9988776655',
            'blood_group' => 'B+',
            'city' => 'Mumbai',
        ]);

        User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Rahul Verma',
            'email' => 'patient@demo-hospital.test',
            'password' => Hash::make('password'),
            'role_key' => 'patient',
            'patient_id' => $patient->id,
            'email_verified_at' => now(),
        ]);

        Appointment::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'appointment_date' => now()->toDateString(),
            'appointment_time' => '10:30:00',
            'status' => 'confirmed',
            'source' => 'walk_in',
            'reason' => 'Fever and cough',
            'created_by' => $admin->id,
        ]);

        $ward = Ward::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'name' => 'General Ward',
            'type' => 'general',
        ]);

        Bed::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'ward_id' => $ward->id,
            'bed_number' => 'G-101',
            'status' => 'available',
            'charge_per_day' => 1200,
        ]);

        Medicine::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'name' => 'Paracetamol 500mg',
            'generic_name' => 'Paracetamol',
            'category' => 'Analgesic',
            'sale_price' => 25,
            'purchase_price' => 15,
        ]);

        LabTest::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'type' => 'pathology',
            'name' => 'Complete Blood Count',
            'code' => 'CBC',
            'charge' => 450,
            'sample_type' => 'Blood',
        ]);

        LabTest::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'type' => 'radiology',
            'name' => 'Chest X-Ray',
            'code' => 'CXR',
            'charge' => 800,
        ]);

        Department::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'name' => 'General Medicine',
        ]);

        // Second city clinic for marketplace demos
        $pune = Tenant::create([
            'name' => 'Pune Care Clinic',
            'slug' => 'pune-care',
            'email' => 'admin@pune-care.test',
            'phone' => '+91 98887 76655',
            'address' => 'FC Road, Pune',
            'city' => 'Pune',
            'country' => 'India',
            'plan_id' => $starter->id,
            'status' => 'active',
            'timezone' => 'Asia/Kolkata',
            'currency' => 'INR',
        ]);

        Subscription::withoutGlobalScopes()->create([
            'tenant_id' => $pune->id,
            'plan_id' => $starter->id,
            'status' => 'active',
            'starts_at' => now(),
            'ends_at' => now()->addYear(),
        ]);

        TenantSetting::withoutGlobalScopes()->create([
            'tenant_id' => $pune->id,
            'key' => 'upi_vpa',
            'value' => 'punecare@upi',
        ]);
        TenantSetting::withoutGlobalScopes()->create([
            'tenant_id' => $pune->id,
            'key' => 'upi_name',
            'value' => 'Pune Care Clinic',
        ]);
        TenantSetting::withoutGlobalScopes()->create([
            'tenant_id' => $pune->id,
            'key' => 'default_consultation_fee',
            'value' => '400',
        ]);

        User::create([
            'tenant_id' => $pune->id,
            'name' => 'Pune Admin',
            'email' => 'admin@pune-care.test',
            'password' => Hash::make('password'),
            'role_key' => 'admin',
            'email_verified_at' => now(),
        ]);

        User::create([
            'tenant_id' => $pune->id,
            'name' => 'Dr. Priya Deshmukh',
            'email' => 'doctor@pune-care.test',
            'password' => Hash::make('password'),
            'role_key' => 'doctor',
            'specialist' => 'Dermatology',
            'consultation_fee' => 450,
            'bio' => 'Dermatologist for acne, eczema, and cosmetic skin care.',
            'is_listed' => true,
            'email_verified_at' => now(),
        ]);

        Charge::withoutGlobalScopes()->create([
            'tenant_id' => $pune->id,
            'name' => 'Consultation',
            'code' => 'CONS',
            'category' => 'opd',
            'amount' => 400,
        ]);
    }
}
