<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\ClientsExport;
use App\Exports\ClientTemplateExport;
use App\Imports\ClientsImport;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();
        $query = Client::with('category');

        if ($user->role !== 'admin') {
            $query->where('created_by', $user->id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('contact_name', 'like', "%{$search}%")
                    ->orWhere('contact_email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('priority')) {
            $query->where('priority', $request->priority);
        }

        return response()->json($query->paginate(10));
    }

    protected function normalizeClientContactFields(Request $request)
    {
        if ($request->filled('email') && !$request->filled('contact_email')) {
            $request->merge(['contact_email' => $request->input('email')]);
        }

        if ($request->filled('phone') && !$request->filled('contact_phone')) {
            $request->merge(['contact_phone' => $request->input('phone')]);
        }
    }

    public function store(Request $request)
    {
        $this->normalizeClientContactFields($request);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'city' => 'nullable|string|max:255',
            'contact_name' => 'nullable|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:30',
            'category_id' => 'nullable|exists:categories,id',
            'status' => 'nullable|string|in:in_progress,converted',
            'priority' => 'nullable|string|in:low,medium,high',
            'notes' => 'nullable|string',
        ]);

        $client = Client::create($data);

        return response()->json($client->load('category'), 201);
    }

    public function show(Client $client)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $client->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return response()->json($client->load('category', 'lead'));
    }

    public function update(Request $request, Client $client)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $client->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $this->normalizeClientContactFields($request);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'city' => 'nullable|string|max:255',
            'contact_name' => 'nullable|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:30',
            'category_id' => 'nullable|exists:categories,id',
            'status' => 'nullable|string|in:in_progress,converted',
            'priority' => 'nullable|string|in:low,medium,high',
            'notes' => 'nullable|string',
        ]);

        $client->update($data);

        return response()->json($client->fresh()->load('category'));
    }

    public function destroy(Client $client)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $client->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $client->delete();

        return response()->json(null, 204);
    }

    public function export(Request $request)
    {
        try {
            $filters = $request->only(['status', 'city', 'priority', 'category_id', 'search']);
            $export = new ClientsExport($filters);
            return Excel::download($export, 'clients_' . date('Y-m-d_His') . '.xlsx');
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de l\'export: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function downloadTemplate()
    {
        return Excel::download(new ClientTemplateExport(), 'client_template.xlsx');
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,csv,xls|max:10240',
        ]);

        try {
            $import = new ClientsImport();
            Excel::import($import, $request->file('file'));

            $message = "{$import->importedCount} client(s) importé(s) avec succès.";

            if (count($import->errors) > 0) {
                return response()->json([
                    'message'        => $message . ' Mais ' . count($import->errors) . ' erreur(s) rencontrée(s).',
                    'imported_count' => $import->importedCount,
                    'errors'         => $import->errors,
                ], 207);
            }

            return response()->json([
                'message'        => $message,
                'imported_count' => $import->importedCount,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de l\'import: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function documentCounts(Client $client)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $client->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return response()->json([
            'quotes'       => $client->quotes()->count(),
            'invoices'     => $client->invoices()->count(),
            'subscriptions'=> $client->subscriptions()->count(),
            'payments'     => $client->payments()->count(),
        ]);
    }
}
