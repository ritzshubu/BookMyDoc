<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class DeathRecord extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','patient_id','name','died_at','cause'];
    protected function casts(): array { return ['died_at' => 'datetime']; }
}
