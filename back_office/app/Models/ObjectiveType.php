<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ObjectiveType extends Model
{
    protected $fillable = [
        'key',
        'name',
        'icon',
        'color',
        'unit',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];
}
