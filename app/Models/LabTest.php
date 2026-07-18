<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class LabTest extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','type','name','code','charge','sample_type','is_active'];
    protected function casts(): array { return ['charge' => 'decimal:2', 'is_active' => 'boolean']; }
}
