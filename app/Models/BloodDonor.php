<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class BloodDonor extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','name','blood_group','phone','last_donation'];
    protected function casts(): array { return ['last_donation' => 'date']; }
}
