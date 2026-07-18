<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Vital extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id', 'opd_visit_id', 'ipd_admission_id', 'patient_id',
        'height_cm', 'weight_kg', 'bmi', 'bp_systolic', 'bp_diastolic',
        'pulse', 'temperature_c', 'spo2', 'notes', 'recorded_at',
    ];

    protected function casts(): array
    {
        return ['recorded_at' => 'datetime'];
    }
}
