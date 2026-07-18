<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MedicineStock extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','medicine_id','batch_no','expiry_date','quantity','type','notes'];
    protected function casts(): array { return ['expiry_date' => 'date']; }
    public function medicine(): BelongsTo { return $this->belongsTo(Medicine::class); }
}
