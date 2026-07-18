<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class CmsBanner extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','title','image_path','link','sort_order','is_active'];
    protected function casts(): array { return ['is_active' => 'boolean']; }
}
