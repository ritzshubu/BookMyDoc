<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LabOrder extends Model
{
    use BelongsToTenant;
    protected $fillable = ['tenant_id','patient_id','lab_test_id','doctor_id','case_id','status','report','reported_at','invoice_id'];
    protected function casts(): array { return ['reported_at' => 'datetime']; }
    public function patient(): BelongsTo { return $this->belongsTo(Patient::class); }
    public function labTest(): BelongsTo { return $this->belongsTo(LabTest::class); }
}
