<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Branch extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','name','code','address','phone','is_home','is_active'];
    protected function casts(): array { return ['is_home' => 'boolean', 'is_active' => 'boolean']; }
}
