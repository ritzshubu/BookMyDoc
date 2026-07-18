<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->decimal('consultation_fee', 12, 2)->nullable()->after('designation');
            $table->text('bio')->nullable()->after('consultation_fee');
            $table->boolean('is_listed')->default(true)->after('bio');
        });

        Schema::table('appointments', function (Blueprint $table) {
            $table->string('booking_token', 64)->nullable()->unique()->after('created_by');
            $table->string('payment_status', 32)->nullable()->after('booking_token');
            $table->foreignId('invoice_id')->nullable()->after('payment_status')->constrained()->nullOnDelete();
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->string('proof_path')->nullable()->after('notes');
            $table->string('review_status', 32)->nullable()->after('proof_path');
            $table->foreignId('reviewed_by')->nullable()->after('review_status')->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable()->after('reviewed_by');
            $table->foreignId('appointment_id')->nullable()->after('reviewed_at')->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('appointment_id');
            $table->dropConstrainedForeignId('reviewed_by');
            $table->dropColumn(['proof_path', 'review_status', 'reviewed_at']);
        });

        Schema::table('appointments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('invoice_id');
            $table->dropColumn(['booking_token', 'payment_status']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['consultation_fee', 'bio', 'is_listed']);
        });
    }
};
