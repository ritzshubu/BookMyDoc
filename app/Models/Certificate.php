<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','name','type','template_html','is_active'];
    protected function casts(): array { return ['is_active' => 'boolean']; }
}
