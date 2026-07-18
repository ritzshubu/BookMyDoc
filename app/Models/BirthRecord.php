<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class BirthRecord extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','child_name','gender','born_at','mother_name','father_name','weight_kg'];
    protected function casts(): array { return ['born_at' => 'datetime']; }
}
