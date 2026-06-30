<?php

namespace App\Events;

use App\Models\LeadActivity;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class LeadActivityCreated
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public LeadActivity $activity,
    ) {
    }
}
