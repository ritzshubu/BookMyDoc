<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class CmsPage extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','title','slug','content','is_published'];
    protected function casts(): array { return ['is_published' => 'boolean']; }
}
