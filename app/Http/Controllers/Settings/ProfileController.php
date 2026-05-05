<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\AddressUpdateRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\Address;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'profile' => [
                'full_name' => (string) ($user?->full_name ?? ''),
                'email' => (string) ($user?->email ?? ''),
                'phone_number' => (string) ($user?->phone_number ?? ''),
            ],
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        $user->fill([
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'phone_number' => $validated['phone_number'] ?? null,
        ]);

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        return to_route('profile.edit')->with('status', 'Account profile updated successfully.');
    }

    public function editAddress(Request $request): Response
    {
        $user = $request->user();
        $address = $user?->address;

        return Inertia::render('settings/address', [
            'status' => $request->session()->get('status'),
            'profile' => [
                'full_name' => (string) ($user?->full_name ?? ''),
                'email' => (string) ($user?->email ?? ''),
                'phone_number' => (string) ($user?->phone_number ?? ''),
            ],
            'address' => [
                'full_name' => (string) ($address?->full_name ?? $user?->full_name ?? ''),
                'phone_number' => (string) ($address?->phone_number ?? $user?->phone_number ?? ''),
                'province' => (string) ($address?->province ?? ''),
                'city' => (string) ($address?->city ?? ''),
                'barangay' => (string) ($address?->barangay ?? ''),
                'street_address' => (string) ($address?->street_address ?? ''),
                'postal_code' => (string) ($address?->postal_code ?? ''),
            ],
            'addressBook' => $address === null ? [] : [[
                'id' => (int) $address->address_id,
                'recipientName' => (string) $address->full_name,
                'phoneNumber' => (string) ($address->phone_number ?? ''),
                'addressLine' => collect([
                    $address->street_address,
                    $address->barangay,
                    $address->city,
                    $address->province,
                ])->filter(static fn ($value): bool => is_string($value) && trim($value) !== '')->implode(', '),
                'postalCode' => (string) ($address->postal_code ?? ''),
                'isDefault' => true,
            ]],
        ]);
    }

    public function updateAddress(AddressUpdateRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        $payload = [
            'full_name' => trim((string) $validated['full_name']),
            'phone_number' => trim((string) ($validated['phone_number'] ?? '')),
            'province' => trim((string) ($validated['province'] ?? '')),
            'city' => trim((string) ($validated['city'] ?? '')),
            'barangay' => trim((string) ($validated['barangay'] ?? '')),
            'street_address' => trim((string) ($validated['street_address'] ?? '')),
            'postal_code' => trim((string) ($validated['postal_code'] ?? '')),
        ];

        $hasAddressDetails = collect([
            $payload['province'],
            $payload['city'],
            $payload['barangay'],
            $payload['street_address'],
            $payload['postal_code'],
        ])->contains(static fn (string $value): bool => $value !== '');

        if ($hasAddressDetails) {
            Address::updateOrCreate(
                ['user_id' => $user->id],
                array_merge(['user_id' => $user->id], $payload)
            );
        } else {
            Address::where('user_id', $user->id)->delete();
        }

        return to_route('address.edit')->with('status', 'Address updated successfully.');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
