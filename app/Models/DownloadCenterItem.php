<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class DownloadCenterItem extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','title','category','file_path'];
}
