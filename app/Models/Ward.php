<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ward extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','name','type','is_active'];
    protected function casts(): array { return ['is_active' => 'boolean']; }
    public function beds(): HasMany { return $this->hasMany(Bed::class); }
}
