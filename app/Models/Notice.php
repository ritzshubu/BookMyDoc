<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Notice extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','title','body','publish_date','is_active'];
    protected function casts(): array { return ['publish_date' => 'date', 'is_active' => 'boolean']; }
}
