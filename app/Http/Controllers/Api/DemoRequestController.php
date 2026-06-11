<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DemoRequest;
use Illuminate\Http\Request;

class DemoRequestController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'contact_name' => ['required', 'string', 'max:255'],
            'contact_email' => ['required', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'product_id' => ['nullable', 'exists:products,id'],
            'message' => ['nullable', 'string', 'max:2000'],
        ]);

        $demoRequest = DemoRequest::create($validated);

        return response()->json([
            'data' => $demoRequest,
        ], 201);
    }

    public function index(Request $request)
    {
        $query = DemoRequest::with(['client', 'product', 'subscription']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $perPage = $request->input('per_page', 20);

        return response()->json([
            'data' => $query->latest()->paginate($perPage),
        ]);
    }

    public function show(DemoRequest $demoRequest)
    {
        return response()->json([
            'data' => $demoRequest->load(['client', 'product', 'subscription']),
        ]);
    }

    public function update(Request $request, DemoRequest $demoRequest)
    {
        $validated = $request->validate([
            'status' => ['sometimes', 'string', 'in:pending,contacted,converted,closed'],
            'notes' => ['nullable', 'string'],
            'client_id' => ['sometimes', 'exists:clients,id'],
        ]);

        $demoRequest->update($validated);

        return response()->json([
            'data' => $demoRequest->fresh()->load(['client', 'product', 'subscription']),
        ]);
    }

    public function destroy(DemoRequest $demoRequest)
    {
        $demoRequest->delete();

        return response()->json(null, 204);
    }
}
