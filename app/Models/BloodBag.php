<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class BloodBag extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','blood_donor_id','bag_no','blood_group','component','status','expiry_date'];
    protected function casts(): array { return ['expiry_date' => 'date']; }
}
