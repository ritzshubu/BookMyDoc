<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Ambulance extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','vehicle_no','model','driver_name','driver_phone','status'];
}
