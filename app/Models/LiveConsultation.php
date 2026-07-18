<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LiveConsultation extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','patient_id','doctor_id','title','scheduled_at','meeting_url','status'];
    protected function casts(): array { return ['scheduled_at' => 'datetime']; }
    public function patient(): BelongsTo { return $this->belongsTo(Patient::class); }
    public function doctor(): BelongsTo { return $this->belongsTo(User::class, 'doctor_id'); }
}
