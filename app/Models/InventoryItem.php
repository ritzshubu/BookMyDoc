<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class InventoryItem extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','name','category','unit','quantity','unit_price'];
    protected function casts(): array { return ['unit_price' => 'decimal:2']; }
}
