<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Referral extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','person_name','phone','category','commission_percent'];
    protected function casts(): array { return ['commission_percent' => 'decimal:2']; }
}
