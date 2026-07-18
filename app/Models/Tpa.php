<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Tpa extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','name','code','contact','discount_percent','is_active'];
    protected function casts(): array { return ['discount_percent' => 'decimal:2', 'is_active' => 'boolean']; }
}
