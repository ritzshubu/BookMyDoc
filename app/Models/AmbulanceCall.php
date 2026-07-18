<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AmbulanceCall extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','ambulance_id','patient_id','from_address','to_address','called_at','charge','status'];
    protected function casts(): array { return ['called_at' => 'datetime', 'charge' => 'decimal:2']; }
    public function ambulance(): BelongsTo { return $this->belongsTo(Ambulance::class); }
}
