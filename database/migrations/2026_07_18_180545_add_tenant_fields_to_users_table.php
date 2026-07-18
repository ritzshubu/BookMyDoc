<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('tenant_id')->nullable()->after('id')->constrained()->nullOnDelete();
            $table->boolean('is_superadmin')->default(false)->after('password');
            $table->string('phone')->nullable()->after('email');
            $table->string('role_key')->nullable()->after('phone'); // admin, doctor, nurse, reception, pharmacist, lab, accountant, patient
            $table->foreignId('patient_id')->nullable()->after('role_key')->constrained()->nullOnDelete();
            $table->boolean('is_active')->default(true)->after('patient_id');
            $table->string('specialist')->nullable();
            $table->string('department')->nullable();
            $table->string('designation')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('tenant_id');
            $table->dropColumn([
                'is_superadmin', 'phone', 'role_key', 'patient_id',
                'is_active', 'specialist', 'department', 'designation',
            ]);
        });
    }
};
