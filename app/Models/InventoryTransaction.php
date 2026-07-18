<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class InventoryTransaction extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','inventory_item_id','type','quantity','issued_to','notes'];
}
