<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Objective;

class Lead extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'city',
        'address',
        'contact_name',
        'contact_email',
        'contact_phone',
        'phone',
        'priority',
        'status',
        'interest_level',
        'category_id',
        'source_id',
        'assigned_to',
        'potential_value',
        'created_by_id',
        'updated_by_id',
        'lost_reason',
    ];

    protected $casts = [
        'priority' => 'string',
        'status' => 'string',
        'interest_level' => 'string',
        'potential_value' => 'decimal:2',
    ];

    // ⭐ RELATION POUR LE CRÉATEUR
    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by_id');
    }

    // ⭐ RELATION POUR LE MODIFICATEUR
    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function source()
    {
        return $this->belongsTo(LeadSource::class, 'source_id');
    }

    public function assignedTo()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function activities()
    {
        return $this->hasMany(LeadActivity::class);
    }

    public function client()
    {
        return $this->hasOne(Client::class);
    }

    public function objectives()
    {
        return $this->belongsToMany(Objective::class, 'objective_lead')->withTimestamps();
    }

    public function pipelineLeads()
    {
        return $this->hasMany(PipelineLead::class);
    }

    public function pipelineHistories()
    {
        return $this->hasMany(PipelineHistory::class);
    }

    public function currentStage()
    {
        return $this->hasOneThrough(PipelineStage::class, PipelineLead::class, 'lead_id', 'id', 'id', 'stage_id');
    }

    public function scopeOwnedBy($query, $user)
    {
        return $query->where(function($q) use ($user) {
            $q->where('assigned_to', $user->id)
              ->orWhere('created_by_id', $user->id);
        });
    }
    
}