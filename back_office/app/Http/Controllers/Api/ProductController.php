<?php

namespace App\Http\Controllers\Api;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\Controller;

class ProductController extends Controller
{
    /**
     * Liste de tous les produits.
     */
    public function index()
    {
        $user = auth()->user();
        $query = Product::latest();

        if ($user->role !== 'admin') {
            $query->where('created_by', $user->id);
        }

        $products = $query->get();
        return response()->json(['data' => $products]);
    }

    /**
     * Créer un nouveau produit.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:255',
            'type'        => 'sometimes|in:product,service',
            'billing_type'=> 'sometimes|in:monthly,annual,one_time',
            'price'       => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'image'       => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'status'      => 'sometimes|in:active,inactive',
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $data['image_url'] = asset('storage/' . $path);
        }

        $product = Product::create($data);

        return response()->json($product, 201);
    }

    /**
     * Afficher un produit spécifique.
     */
    public function show(Product $product)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $product->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return response()->json($product);
    }

    /**
     * Mettre à jour un produit.
     */
    public function update(Request $request, Product $product)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $product->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        // Pour les requêtes avec fichiers, accepter même avec _method=PUT
        $request->merge([
            'image' => $request->file('image') ?: $request->input('image')
        ]);

        $data = $request->validate([
            'name'         => 'sometimes|required|string|max:255',
            'type'         => 'sometimes|in:product,service',
            'billing_type' => 'sometimes|in:monthly,annual,one_time',
            'price'        => 'sometimes|required|numeric|min:0',
            'description'  => 'nullable|string',
            'image'        => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'remove_image' => 'sometimes|boolean',
            'status'       => 'sometimes|in:active,inactive',
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $data['image_url'] = asset('storage/' . $path);
        } elseif ($request->boolean('remove_image')) {
            $data['image_url'] = null;
        }

        $product->update($data);

        return response()->json($product);
    }

    /**
     * Supprimer un produit (seulement s'il n'est pas référencé).
     */
    public function destroy(Product $product)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $product->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        // Vérifier si le produit est utilisé dans des abonnements ou lignes de facture
        if ($product->subscriptions()->exists() || $product->invoiceItems()->exists()) {
            return response()->json([
                'error' => 'Ce produit est déjà utilisé dans des abonnements ou factures. Impossible de le supprimer.'
            ], 422);
        }

        $product->delete();

        return response()->json(null, 204);
    }
}