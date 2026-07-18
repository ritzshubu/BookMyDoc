<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class PharmacyBill extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','patient_id','invoice_id','bill_no','total','items'];
    protected function casts(): array { return ['total' => 'decimal:2', 'items' => 'array']; }
}
