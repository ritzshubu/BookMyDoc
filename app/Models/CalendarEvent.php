<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class CalendarEvent extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','type','title','start_date','end_date','description','show_on_front'];
    protected function casts(): array { return ['start_date' => 'date', 'end_date' => 'date', 'show_on_front' => 'boolean']; }
}
