<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Prescription extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id', 'opd_visit_id', 'ipd_admission_id', 'patient_id', 'doctor_id',
        'medicine_name', 'dosage', 'frequency', 'duration', 'instructions',
    ];
}
