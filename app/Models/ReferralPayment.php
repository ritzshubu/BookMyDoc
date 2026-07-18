<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class ReferralPayment extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','referral_id','patient_id','amount','paid_on'];
    protected function casts(): array { return ['amount' => 'decimal:2', 'paid_on' => 'date']; }
}
