<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function __construct(protected ActivityLogService $activityLog)
    {
    }

    public function index(Request $request)
    {
        if (auth()->user()->role !== 'admin') {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $logs = $this->activityLog->paginate($request->all(), (int) $request->integer('per_page', 20));

        return response()->json([
            'data' => $logs->items(),
            'meta' => [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
            ],
        ]);
    }

    public function ticketLogs(Request $request, $ticketId)
    {
        if (auth()->user()->role !== 'admin') {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $filters = array_merge($request->all(), ['ticket_id' => $ticketId]);
        $logs = $this->activityLog->paginate($filters, (int) $request->integer('per_page', 50));

        return response()->json([
            'data' => $logs->items(),
            'meta' => [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
            ],
        ]);
    }
}
