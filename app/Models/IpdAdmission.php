<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IpdAdmission extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','case_id','patient_id','doctor_id','bed_id','admitted_at','discharged_at','admission_note','discharge_note','status'];
    protected function casts(): array { return ['admitted_at' => 'datetime', 'discharged_at' => 'datetime']; }
    public function patient(): BelongsTo { return $this->belongsTo(Patient::class); }
    public function doctor(): BelongsTo { return $this->belongsTo(User::class, 'doctor_id'); }
    public function bed(): BelongsTo { return $this->belongsTo(Bed::class); }
}
