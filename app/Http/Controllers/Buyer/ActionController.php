<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ActionController extends Controller
{
	public function cancelOrder(Request $request, int $order): RedirectResponse
	{
		$buyerId = (int) ($request->user()?->buyer?->buyer_id ?? 0);

		if ($buyerId <= 0) {
			throw new HttpResponseException(
				to_route('buyer.orders')->withErrors(['order' => 'Only buyer accounts can cancel orders.'])
			);
		}

		DB::transaction(function () use ($buyerId, $order): void {
			$orderRecord = DB::table('orders')
				->where('order_id', $order)
				->where('buyer_id', $buyerId)
				->lockForUpdate()
				->first(['order_id', 'order_status']);

			if ($orderRecord === null) {
				throw ValidationException::withMessages([
					'order' => 'Order not found.',
				]);
			}

			$payment = DB::table('payments')
				->where('order_id', $order)
				->lockForUpdate()
				->first(['payment_id', 'status']);

			$shipment = DB::table('shipments')
				->where('order_id', $order)
				->lockForUpdate()
				->first(['shipment_id', 'status']);

			if (
				strtolower((string) $orderRecord->order_status) !== 'pending'
				|| strtolower((string) ($payment?->status ?? 'pending')) !== 'pending'
				|| strtolower((string) ($shipment?->status ?? 'preparing')) !== 'preparing'
			) {
				throw ValidationException::withMessages([
					'order' => 'Only pending orders can be cancelled before they are processed.',
				]);
			}

			$items = DB::table('order_items')
				->where('order_id', $order)
				->lockForUpdate()
				->get(['variant_id', 'quantity']);

			foreach ($items as $item) {
				DB::table('product_variants')
					->where('variant_id', (int) $item->variant_id)
					->increment('stock_quantity', (int) $item->quantity);
			}

			DB::table('orders')
				->where('order_id', $order)
				->update(['order_status' => 'cancelled']);

			if ($payment !== null) {
				DB::table('payments')
					->where('payment_id', (int) $payment->payment_id)
					->update(['status' => 'cancelled']);
			}

			if ($shipment !== null) {
				DB::table('shipments')
					->where('shipment_id', (int) $shipment->shipment_id)
					->update(['status' => 'cancelled']);
			}
		});

		return to_route('buyer.orders')->with('success', 'Order cancelled successfully.');
	}

	public function checkoutFromCart(Request $request): RedirectResponse
	{
		$buyerId = (int) ($request->user()?->buyer?->buyer_id ?? 0);

		if ($buyerId <= 0) {
			throw new HttpResponseException(
				to_route('buyer.dashboard')->withErrors(['quantity' => 'Only buyer accounts can checkout cart items.'])
			);
		}

		$cartItem = DB::table('cart_items')
			->join('carts', 'carts.cart_id', '=', 'cart_items.cart_id')
			->join('product_variants', 'product_variants.variant_id', '=', 'cart_items.variant_id')
			->where('carts.buyer_id', $buyerId)
			->orderByDesc('cart_items.cart_item_id')
			->first([
				'cart_items.cart_item_id',
				'cart_items.variant_id',
				'cart_items.quantity',
				'product_variants.stock_quantity',
			]);

		if ($cartItem === null) {
			return to_route('buyer.cart')->with('status', 'Your cart is empty. Add an item before checkout.');
		}

		$quantity = min(
			max(1, (int) $cartItem->quantity),
			max(0, (int) $cartItem->stock_quantity)
		);

		if ($quantity <= 0) {
			return to_route('buyer.cart')->with('status', 'This cart item is out of stock. Please update your cart first.');
		}

		$request->session()->put('checkout.buy_now', [
			'variant_id' => (int) $cartItem->variant_id,
			'quantity' => $quantity,
			'cart_item_id' => (int) $cartItem->cart_item_id,
		]);

		return to_route('buyer.checkout');
	}

	public function addToCart(Request $request): RedirectResponse
	{
		$validated = $request->validate([
			'variant_id' => ['required', 'integer', 'exists:product_variants,variant_id'],
			'quantity' => ['required', 'integer', 'min:1', 'max:99'],
		]);

		$buyerId = (int) ($request->user()?->buyer?->buyer_id ?? 0);

		if ($buyerId <= 0) {
			throw new HttpResponseException(
				back()->withErrors(['quantity' => 'Only buyer accounts can add products to cart.'])
			);
		}

		$variant = DB::table('product_variants')
			->where('variant_id', (int) $validated['variant_id'])
			->first(['variant_id', 'stock_quantity']);

		if ($variant === null) {
			throw ValidationException::withMessages([
				'variant_id' => 'Selected product variant is not available.',
			]);
		}

		$stock = max(0, (int) $variant->stock_quantity);

		if ($stock <= 0) {
			throw ValidationException::withMessages([
				'quantity' => 'This variant is currently out of stock.',
			]);
		}

		$requestedQty = (int) $validated['quantity'];

		DB::transaction(function () use ($buyerId, $variant, $requestedQty, $stock): void {
			$cartId = DB::table('carts')
				->where('buyer_id', $buyerId)
				->value('cart_id');

			if ($cartId === null) {
				$cartId = DB::table('carts')->insertGetId([
					'buyer_id' => $buyerId,
				], 'cart_id');
			}

			$existing = DB::table('cart_items')
				->where('cart_id', (int) $cartId)
				->where('variant_id', (int) $variant->variant_id)
				->first(['cart_item_id', 'quantity']);

			if ($existing !== null) {
				$newQty = min($stock, ((int) $existing->quantity) + $requestedQty);

				DB::table('cart_items')
					->where('cart_item_id', (int) $existing->cart_item_id)
					->update(['quantity' => $newQty]);

				return;
			}

			DB::table('cart_items')->insert([
				'cart_id' => (int) $cartId,
				'variant_id' => (int) $variant->variant_id,
				'quantity' => min($stock, $requestedQty),
			]);
		});

		return back()->with('status', 'Item added to cart.');
	}

	public function buyNow(Request $request): RedirectResponse
	{
		$validated = $request->validate([
			'variant_id' => ['required', 'integer', 'exists:product_variants,variant_id'],
			'quantity' => ['required', 'integer', 'min:1', 'max:99'],
		]);

		$buyerId = (int) ($request->user()?->buyer?->buyer_id ?? 0);

		if ($buyerId <= 0) {
			throw new HttpResponseException(
				back()->withErrors(['quantity' => 'Only buyer accounts can place orders.'])
			);
		}

		$variant = DB::table('product_variants')
			->where('variant_id', (int) $validated['variant_id'])
			->first(['variant_id', 'price', 'stock_quantity']);

		if ($variant === null) {
			throw ValidationException::withMessages([
				'variant_id' => 'Selected product variant is not available.',
			]);
		}

		$requestedQty = (int) $validated['quantity'];
		$stock = max(0, (int) $variant->stock_quantity);

		if ($stock < $requestedQty) {
			throw ValidationException::withMessages([
				'quantity' => 'The selected quantity is no longer available in stock.',
			]);
		}

		$request->session()->put('checkout.buy_now', [
			'variant_id' => (int) $variant->variant_id,
			'quantity' => $requestedQty,
		]);

		return to_route('buyer.checkout');
	}

	public function placeOrder(Request $request): RedirectResponse
	{
		$validated = $request->validate([
			'payment_method' => ['required', 'string', 'in:cash_on_delivery,gcash'],
			'voucher_code' => ['nullable', 'string', 'max:50'],
		]);

		$checkout = $request->session()->get('checkout.buy_now');

		if (!is_array($checkout) || !isset($checkout['variant_id'], $checkout['quantity'])) {
			return to_route('buyer.dashboard')->with('status', 'Your checkout session has expired. Please try again.');
		}

		$buyerId = (int) ($request->user()?->buyer?->buyer_id ?? 0);

		if ($buyerId <= 0) {
			throw new HttpResponseException(
				to_route('buyer.dashboard')->withErrors(['payment_method' => 'Only buyer accounts can place orders.'])
			);
		}

		$variantId = (int) $checkout['variant_id'];
		$requestedQty = max(1, (int) $checkout['quantity']);
		$cartItemId = isset($checkout['cart_item_id']) ? (int) $checkout['cart_item_id'] : null;
		$shippingFee = 144.0;
		$voucherCode = Str::upper(trim((string) ($validated['voucher_code'] ?? '')));
		$voucherDiscount = $voucherCode === 'LESS5' ? 5.0 : 0.0;

		DB::transaction(function () use ($buyerId, $variantId, $requestedQty, $validated, $shippingFee, $voucherDiscount, $cartItemId): void {
			$variant = DB::table('product_variants')
				->where('variant_id', $variantId)
				->lockForUpdate()
				->first(['variant_id', 'price', 'stock_quantity']);

			if ($variant === null) {
				throw ValidationException::withMessages([
					'payment_method' => 'The selected product variant is not available anymore.',
				]);
			}

			if ((int) $variant->stock_quantity < $requestedQty) {
				throw ValidationException::withMessages([
					'payment_method' => 'This item is out of stock for the selected quantity.',
				]);
			}

			$unitPrice = (float) $variant->price;
			$subTotal = $unitPrice * $requestedQty;
			$total = max(0, $subTotal + $shippingFee - $voucherDiscount);

			$orderId = DB::table('orders')->insertGetId([
				'buyer_id' => $buyerId,
				'total_amount' => $total,
				'order_status' => 'pending',
				'created_at' => now(),
			], 'order_id');

			DB::table('order_items')->insert([
				'order_id' => (int) $orderId,
				'variant_id' => (int) $variant->variant_id,
				'quantity' => $requestedQty,
				'price' => $unitPrice,
			]);

			DB::table('payments')->insert([
				'order_id' => (int) $orderId,
				'method' => $validated['payment_method'],
				'status' => 'pending',
				'paid_at' => null,
			]);

			DB::table('shipments')->insert([
				'order_id' => (int) $orderId,
				'tracking_number' => sprintf('TRK-%s-%s', now()->format('YmdHis'), Str::upper(Str::random(6))),
				'status' => 'preparing',
			]);

			DB::table('product_variants')
				->where('variant_id', (int) $variant->variant_id)
				->decrement('stock_quantity', $requestedQty);

			if ($cartItemId !== null) {
				DB::table('cart_items')
					->where('cart_item_id', $cartItemId)
					->delete();
			}
		});

		$request->session()->forget('checkout.buy_now');

		return to_route('buyer.orders')->with('status', 'Order placed successfully.');
	}
}
