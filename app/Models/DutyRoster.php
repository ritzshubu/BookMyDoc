<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DutyRoster extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','user_id','duty_shift_id','date'];
    protected function casts(): array { return ['date' => 'date']; }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function shift(): BelongsTo { return $this->belongsTo(DutyShift::class, 'duty_shift_id'); }
}
