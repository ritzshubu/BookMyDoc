<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Leave extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','user_id','leave_type_id','from_date','to_date','status','reason'];
    protected function casts(): array { return ['from_date' => 'date', 'to_date' => 'date']; }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function leaveType(): BelongsTo { return $this->belongsTo(LeaveType::class); }
}
