<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTicketCategoryRequest;
use App\Http\Requests\UpdateTicketCategoryRequest;
use App\Models\TicketCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class TicketCategoryController extends Controller
{
    public function index(Request $request)
    {
        $categories = TicketCategory::query()
            ->when($request->boolean('active', true), fn ($q) => $q->where('is_active', true))
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $categories]);
    }

    public function store(StoreTicketCategoryRequest $request)
    {
        Gate::authorize('manage-ticket-categories');

        $data = $request->validated();
        $data['slug'] = $data['slug'] ?? str($data['name'])->slug()->toString();

        return response()->json(TicketCategory::create($data), 201);
    }

    public function update(UpdateTicketCategoryRequest $request, TicketCategory $ticketCategory)
    {
        Gate::authorize('manage-ticket-categories');

        $data = $request->validated();
        $data['slug'] = $data['slug'] ?? $ticketCategory->slug;
        $ticketCategory->update($data);

        return response()->json($ticketCategory->fresh());
    }

    public function destroy(TicketCategory $ticketCategory)
    {
        Gate::authorize('manage-ticket-categories');

        $ticketCategory->update(['is_active' => false]);

        return response()->json(['message' => 'Category disabled']);
    }
}
