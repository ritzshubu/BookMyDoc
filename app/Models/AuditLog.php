<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $fillable = ['tenant_id','user_id','action','subject_type','subject_id','meta','ip_address'];
    protected function casts(): array { return ['meta' => 'array']; }
}
