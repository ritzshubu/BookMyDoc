<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Bed extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','ward_id','bed_number','status','charge_per_day'];
    protected function casts(): array { return ['charge_per_day' => 'decimal:2']; }
    public function ward(): BelongsTo { return $this->belongsTo(Ward::class); }
}
