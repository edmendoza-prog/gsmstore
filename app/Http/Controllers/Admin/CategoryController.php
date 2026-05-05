<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Category::query()->orderBy('category_name')->get());
    }

    public function show(int $category): JsonResponse
    {
        return response()->json(Category::query()->findOrFail($category));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:categories,slug'],
        ]);

        $category = Category::create([
            'category_name' => $data['category_name'],
            'slug' => $data['slug'] ?? Str::slug($data['category_name']),
        ]);

        return response()->json($category, 201);
    }

    public function update(Request $request, int $category): JsonResponse
    {
        $record = Category::query()->findOrFail($category);

        $data = $request->validate([
            'category_name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('categories', 'slug')->ignore($record->category_id, 'category_id'),
            ],
        ]);

        $record->update([
            'category_name' => $data['category_name'],
            'slug' => $data['slug'] ?? Str::slug($data['category_name']),
        ]);

        return response()->json($record);
    }

    public function destroy(int $category): JsonResponse
    {
        Category::query()->findOrFail($category)->delete();

        return response()->json(null, 204);
    }
}