<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return array_merge(parent::share($request), [
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'status' => fn () => $request->session()->get('status'),
            ],
            'buyerShipmentNotifications' => fn (): array => $this->buyerShipmentNotifications($request),
        ]);
    }

    /**
     * @return array{items: array<int, array{shipmentId: int, orderId: int, trackingNumber: string, status: string, message: string}>, unreadCount: int}
     */
    private function buyerShipmentNotifications(Request $request): array
    {
        $buyerId = (int) ($request->user()?->buyer?->buyer_id ?? 0);

        if ($buyerId <= 0) {
            return [
                'items' => [],
                'unreadCount' => 0,
            ];
        }

        $rows = DB::table('shipments')
            ->join('orders', 'orders.order_id', '=', 'shipments.order_id')
            ->where('orders.buyer_id', $buyerId)
            ->orderByDesc('shipments.shipment_id')
            ->limit(6)
            ->get([
                'shipments.shipment_id',
                'shipments.order_id',
                'shipments.tracking_number',
                'shipments.status',
            ]);

        $items = $rows
            ->map(fn (object $row): array => [
                'shipmentId' => (int) $row->shipment_id,
                'orderId' => (int) $row->order_id,
                'trackingNumber' => (string) $row->tracking_number,
                'status' => (string) $row->status,
                'message' => $this->shipmentNotificationMessage((string) $row->status),
            ])
            ->values()
            ->all();

        $unreadCount = $rows
            ->filter(fn (object $row): bool => $this->isUnreadShipmentStatus((string) $row->status))
            ->count();

        return [
            'items' => $items,
            'unreadCount' => $unreadCount,
        ];
    }

    private function isUnreadShipmentStatus(string $status): bool
    {
        return in_array(strtolower(trim($status)), [
            'packed',
            'shipped',
            'out_for_delivery',
            'failed',
            'returned',
        ], true);
    }

    private function shipmentNotificationMessage(string $status): string
    {
        return match (strtolower(trim($status))) {
            'packed' => 'Your package has been packed and is waiting for dispatch.',
            'shipped' => 'Your package is now shipped.',
            'out_for_delivery' => 'Your package is out for delivery today.',
            'delivered' => 'Your package was marked as delivered.',
            'failed' => 'Delivery attempt failed. Please check your order details.',
            'returned' => 'Your package is being returned.',
            default => 'Your order is being prepared for shipment.',
        };
    }
}
