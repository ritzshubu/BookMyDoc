<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DoctorSchedule extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','doctor_id','weekday','start_time','end_time','slot_minutes','is_active'];
    protected function casts(): array { return ['is_active' => 'boolean']; }
    public function doctor(): BelongsTo { return $this->belongsTo(User::class, 'doctor_id'); }
}
