<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class FrontOfficeLog extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','type','subject','body','contact_name','contact_phone','status','created_by'];
}
