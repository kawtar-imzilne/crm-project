<?php

require __DIR__.'/vendor/autoload.php';
$app = require __DIR__.'/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$users = DB::table('users')->select('id', 'name', 'email', 'role')->get();
foreach ($users as $u) {
    echo $u->id.' | '.$u->name.' | '.$u->email.' | '.$u->role.PHP_EOL;
}
