<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Buyer;
use App\Models\Cart;
use App\Models\User;
use App\Models\Seller;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'full_name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'phone_number' => 'nullable|string|max:30',
            'role' => 'required|in:buyer,seller',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = DB::transaction(function () use ($request) {
            $user = User::create([
                'full_name' => $request->full_name,
                'email' => $request->email,
                'phone_number' => $request->input('phone_number'),
                'role' => $request->role,
                'password' => Hash::make($request->password),
            ]);

            if ($request->role === 'buyer') {
                $buyer = Buyer::create([
                    'user_id' => $user->id,
                    'default_address' => null,
                ]);

                Cart::create([
                    'buyer_id' => $buyer->buyer_id,
                ]);
            }

            if ($request->role === 'seller') {
                Seller::create([
                    'user_id' => $user->id,
                    'shop_name' => $request->full_name.' Shop',
                    'shop_logo' => null,
                    'shop_description' => null,
                    'rating' => 0,
                ]);
            }

            return $user;
        });

        event(new Registered($user));

        Auth::login($user);

        return to_route('dashboard');
    }
}
