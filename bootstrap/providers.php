<?php

use App\Providers\AppServiceProvider;
use App\Providers\BroadcastServiceProvider;
use Laravel\Reverb\ReverbServiceProvider;

return [
    AppServiceProvider::class,
    BroadcastServiceProvider::class,
    ReverbServiceProvider::class,
];
