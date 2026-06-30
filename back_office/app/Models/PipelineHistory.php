<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PipelineHistory extends Model
{
    use HasFactory;

    protected $table = 'pipeline_history';

    protected $fillable = [
        'lead_id',
        'from_stage_id',
        'to_stage_id',
        'description',
        'user_id',
    ];

    public function lead()
    {
        return $this->belongsTo(Lead::class);
    }

    public function fromStage()
    {
        return $this->belongsTo(PipelineStage::class, 'from_stage_id');
    }

    public function toStage()
    {
        return $this->belongsTo(PipelineStage::class, 'to_stage_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}