<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ObjectiveType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ObjectiveTypeController extends Controller
{
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => ObjectiveType::where('is_active', true)->orderBy('sort_order')->get(),
        ]);
    }

    public function all()
    {
        return response()->json([
            'success' => true,
            'data' => ObjectiveType::orderBy('sort_order')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'key' => 'required|string|max:50|unique:objective_types,key',
            'name' => 'required|string|max:255',
            'icon' => 'required|string|max:50',
            'color' => 'required|string|max:7',
            'unit' => 'nullable|string|max:50',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $type = ObjectiveType::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Type d\'objectif créé avec succès',
            'data' => $type,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $type = ObjectiveType::findOrFail($id);

        $validated = $request->validate([
            'key' => 'sometimes|string|max:50|unique:objective_types,key,' . $id,
            'name' => 'sometimes|string|max:255',
            'icon' => 'sometimes|string|max:50',
            'color' => 'sometimes|string|max:7',
            'unit' => 'nullable|string|max:50',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        $type->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Type d\'objectif mis à jour',
            'data' => $type,
        ]);
    }

    public function destroy($id)
    {
        $type = ObjectiveType::findOrFail($id);
        $type->delete();

        return response()->json([
            'success' => true,
            'message' => 'Type d\'objectif supprimé',
        ]);
    }
}
