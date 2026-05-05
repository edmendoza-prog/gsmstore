<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;

class BrandController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Brand::query()->orderBy('brand_name')->get());
    }

    public function show(int $brand): JsonResponse
    {
        return response()->json(Brand::query()->findOrFail($brand));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'brand_name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:brands,slug'],
        ]);

        $brand = Brand::create([
            'brand_name' => $data['brand_name'],
            'slug' => $data['slug'] ?? Str::slug($data['brand_name']),
        ]);

        return response()->json($brand, 201);
    }

    public function update(Request $request, int $brand): JsonResponse
    {
        $record = Brand::query()->findOrFail($brand);

        $data = $request->validate([
            'brand_name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('brands', 'slug')->ignore($record->brand_id, 'brand_id'),
            ],
        ]);

        $record->update([
            'brand_name' => $data['brand_name'],
            'slug' => $data['slug'] ?? Str::slug($data['brand_name']),
        ]);

        return response()->json($record);
    }

    public function destroy(int $brand): JsonResponse
    {
        Brand::query()->findOrFail($brand)->delete();

        return response()->json(null, 204);
    }
}