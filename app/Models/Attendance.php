<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','user_id','date','check_in','check_out','status','method'];
    protected function casts(): array { return ['date' => 'date']; }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
