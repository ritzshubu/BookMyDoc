<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Medicine extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','name','generic_name','category','unit','sale_price','purchase_price','reorder_level','is_active'];
    protected function casts(): array { return ['sale_price' => 'decimal:2', 'purchase_price' => 'decimal:2', 'is_active' => 'boolean']; }
    public function stocks(): HasMany { return $this->hasMany(MedicineStock::class); }
}
