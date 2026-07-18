<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class DutyShift extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','name','start_time','end_time'];
}
