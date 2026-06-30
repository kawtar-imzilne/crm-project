<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Services\ObjectiveService;

class Objective extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'type',
        'target_amount',
        'current_amount',
        'minimum_expected_percent',
        'bonus_percent',
        'start_date',
        'end_date',
        'status',
        'mode',
        'created_by',
    ];

    protected $casts = [
        'target_amount' => 'decimal:2',
        'current_amount' => 'decimal:2',
        'minimum_expected_percent' => 'integer',
        'bonus_percent' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    public const MODE_INDIVIDUAL = 'individual';
    public const MODE_TEAM = 'team';

    public function user()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Backwards-compatible alias used by controllers
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Many-to-many relation to assign specific leads to this objective
    public function leads()
    {
        return $this->belongsToMany(Lead::class, 'objective_lead')->withTimestamps();
    }

    // Many-to-many relation to assign users to this objective
    public function users()
    {
        return $this->belongsToMany(User::class, 'objective_user')->withTimestamps();
    }

    // Attach a lead to this objective (id or Lead instance)
    public function attachLead($lead)
    {
        $id = $lead instanceof Lead ? $lead->id : $lead;
        $this->leads()->syncWithoutDetaching([$id]);
        return $this->refresh();
    }

    // Detach a lead from this objective
    public function detachLead($lead)
    {
        $id = $lead instanceof Lead ? $lead->id : $lead;
        $this->leads()->detach([$id]);
        return $this->refresh();
    }

    public function getProgressPercentAttribute()
    {
        $service = app(ObjectiveService::class);
        return $service->progressPercent($this);
    }

    public function getBonusAmountAttribute()
    {
        $service = app(ObjectiveService::class);
        return $service->calculateBonus($this);
    }

    public function isTeam(): bool
    {
        return $this->mode === self::MODE_TEAM;
    }

    public function isIndividual(): bool
    {
        return $this->mode === self::MODE_INDIVIDUAL || $this->mode === null;
    }

    public function scopeOwnedBy($query, $user)
    {
        return $query->where(function($q) use ($user) {
            $q->where('created_by', $user->id)
              ->orWhereHas('users', fn($uq) => $uq->where('user_id', $user->id));
        });
    }
}
