<?php

namespace App\Http\Controllers\Admin\Product;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return view('admin.product.index');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
{
    $request->validate([
        'marks'        => 'required|string',
        'product_name' => 'required|string',
        'qty'          => 'required|numeric',
        'weight'       => 'required|string',
        'price'        => 'required|numeric',
    ]);

    $product = Product::create([
        'product_name' => $request->product_name,
        'marks'        => $request->marks,
        'qty'          => $request->qty,
        'weight'       => $request->weight,
        'price'        => $request->price,
    ]);

    return redirect()->back()->with('success', 'Product created successfully');
}

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
