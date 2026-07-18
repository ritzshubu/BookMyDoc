<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class BloodIssue extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','blood_bag_id','patient_id','issued_at','notes'];
    protected function casts(): array { return ['issued_at' => 'datetime']; }
}
