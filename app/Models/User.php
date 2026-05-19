<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'password',
        'role',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    // JWT: user identifier
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    // JWT: custom claims (extra data in token)
    public function getJWTCustomClaims()
    {
        return [];
    }
    public function assignedTickets()
{
    return $this->hasMany(Ticket::class, 'assigned_to');
}
}