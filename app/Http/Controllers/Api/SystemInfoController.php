<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\Controller;

class SystemInfoController extends Controller
{
    public function index(Request $request)
    {
        $appName = config('app.name', 'CRM');
        $appVersion = env('APP_VERSION', null);
        $laravelVersion = app()->version();
        $phpVersion = PHP_VERSION;

        // DB status
        $dbStatus = 'unknown';
        try {
            DB::connection()->getPdo();
            $dbStatus = 'ok';
        } catch (\Exception $e) {
            $dbStatus = 'down';
        }

        // Queue driver
        $queueDriver = config('queue.default');

        // Storage writable
        $storageWritable = Storage::disk(config('filesystems.default'))->exists('.') && Storage::disk(config('filesystems.default'))->put('laravel_health_check.txt', 'ok');
        if ($storageWritable) {
            Storage::disk(config('filesystems.default'))->delete('laravel_health_check.txt');
        }

        return response()->json([
            'app_name' => $appName,
            'app_version' => $appVersion,
            'laravel_version' => $laravelVersion,
            'php_version' => $phpVersion,
            'db_status' => $dbStatus,
            'queue_driver' => $queueDriver,
            'storage' => $storageWritable ? 'writable' : 'readonly',
        ]);
    }
}
