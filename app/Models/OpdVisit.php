<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OpdVisit extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id', 'case_id', 'patient_id', 'doctor_id', 'appointment_id',
        'visited_at', 'symptoms', 'diagnosis', 'notes', 'status',
    ];

    protected function casts(): array
    {
        return ['visited_at' => 'datetime'];
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }

    public function vitals(): HasMany
    {
        return $this->hasMany(Vital::class);
    }

    public function prescriptions(): HasMany
    {
        return $this->hasMany(Prescription::class);
    }
}
