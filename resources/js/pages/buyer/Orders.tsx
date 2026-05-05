import { Head, Link, router } from "@inertiajs/react";
import BuyerHeader from "@/components/BuyerHeader";
import { useMemo, useState } from "react";

type OrderItem = {
	productName: string;
	productSlug: string;
	brandName: string;
	shopName?: string;
	variantLabel: string;
	imageUrl?: string;
	quantity: number;
	price: number;
	lineTotal: number;
};

type BuyerOrder = {
	id: number;
	totalAmount: number;
	orderStatus: string;
	createdAt: string;
	canCancel: boolean;
	paymentMethod: string | null;
	paymentStatus: string | null;
	paidAt: string | null;
	trackingNumber: string | null;
	shipmentStatus: string | null;
	items: OrderItem[];
};

type OrdersSummary = {
	orderCount: number;
	pendingCount: number;
	completedCount: number;
};

type BuyerOrdersProps = {
	status?: string | null;
	orders: BuyerOrder[];
	summary: OrdersSummary;
};

type OrderTab = "all" | "to-pay" | "to-ship" | "to-receive" | "to-review";

const currency = new Intl.NumberFormat("en-PH", {
	style: "currency",
	currency: "PHP",
	maximumFractionDigits: 0,
});

const FALLBACK_ORDER_IMAGE = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=320&q=80";

function formatDate(value: string): string {
	return new Intl.DateTimeFormat("en-PH", {
		month: "short",
		day: "numeric",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit",
	}).format(new Date(value));
}

function normalize(text: string): string {
	return text.trim().toLowerCase();
}

function matchesTab(order: BuyerOrder, tab: OrderTab): boolean {
	if (tab === "all") {
		return true;
	}

	if (normalize(order.orderStatus) === "cancelled") {
		return false;
	}

	const paymentStatus = normalize(order.paymentStatus ?? "pending");
	const shipmentStatus = normalize(order.shipmentStatus ?? "preparing");
	const orderStatus = normalize(order.orderStatus);

	if (tab === "to-pay") {
		return paymentStatus !== "paid";
	}

	if (tab === "to-ship") {
		return ["pending", "processing", "confirmed", "packed", "preparing", "prepared"].includes(orderStatus)
			|| ["pending", "preparing", "prepared"].includes(shipmentStatus);
	}

	if (tab === "to-receive") {
		return ["shipped", "out_for_delivery", "in_transit"].includes(shipmentStatus);
	}

	return ["completed", "received"].includes(orderStatus)
		|| ["delivered", "received"].includes(shipmentStatus);
}

function getTopStatus(order: BuyerOrder): string {
	const orderStatus = normalize(order.orderStatus);
	const shipmentStatus = normalize(order.shipmentStatus ?? "");
	const paymentStatus = normalize(order.paymentStatus ?? "pending");

	if (orderStatus === "cancelled") {
		return "Cancelled";
	}

	if (["completed", "received"].includes(orderStatus) || ["delivered", "received"].includes(shipmentStatus)) {
		return "Received";
	}

	if (["shipped", "out_for_delivery", "in_transit"].includes(shipmentStatus)) {
		return "To receive";
	}

	if (paymentStatus !== "paid") {
		return "To pay";
	}

	return "To ship";
}

function formatPaymentMethod(method: string | null): string {
	const value = normalize(method ?? "cash_on_delivery");

	if (value === "gcash") {
		return "GCash";
	}

	return value
		.split("_")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

export default function BuyerOrders({ status, orders, summary }: BuyerOrdersProps) {
	const [activeTab, setActiveTab] = useState<OrderTab>("all");
	const [searchTerm, setSearchTerm] = useState("");
	const [cancelingOrderId, setCancelingOrderId] = useState<number | null>(null);
	const [confirmCancelOrderId, setConfirmCancelOrderId] = useState<number | null>(null);

	const normalizedSearch = normalize(searchTerm);

	const tabCounts = useMemo(() => {
		return {
			all: orders.length,
			"to-pay": orders.filter((order) => matchesTab(order, "to-pay")).length,
			"to-ship": orders.filter((order) => matchesTab(order, "to-ship")).length,
			"to-receive": orders.filter((order) => matchesTab(order, "to-receive")).length,
			"to-review": orders.filter((order) => matchesTab(order, "to-review")).length,
		};
	}, [orders]);

	const visibleOrders = useMemo(() => {
		return orders.filter((order) => {
			if (!matchesTab(order, activeTab)) {
				return false;
			}

			if (normalizedSearch === "") {
				return true;
			}

			const itemPool = order.items
				.map((item) => `${item.productName} ${item.shopName ?? ""} ${item.brandName}`)
				.join(" ")
				.toLowerCase();

			return (`${order.id}`.includes(normalizedSearch) || itemPool.includes(normalizedSearch));
		});
	}, [activeTab, normalizedSearch, orders]);

	const tabs: Array<{ key: OrderTab; label: string; count: number }> = [
		{ key: "all", label: "All", count: tabCounts.all },
		{ key: "to-pay", label: "To pay", count: tabCounts["to-pay"] },
		{ key: "to-ship", label: "To ship", count: tabCounts["to-ship"] },
		{ key: "to-receive", label: "To receive", count: tabCounts["to-receive"] },
		{ key: "to-review", label: "To review", count: tabCounts["to-review"] },
	];

	const requestCancelOrder = (orderId: number): void => {
		setConfirmCancelOrderId(orderId);
	};

	const dismissCancelToast = (): void => {
		setConfirmCancelOrderId(null);
	};

	const confirmCancelOrder = (): void => {
		if (confirmCancelOrderId === null) {
			return;
		}

		const orderId = confirmCancelOrderId;
		setCancelingOrderId(orderId);
		setConfirmCancelOrderId(null);

		router.post(`/buyer/orders/${orderId}/cancel`, {}, {
			preserveScroll: true,
			onFinish: () => setCancelingOrderId((current) => (current === orderId ? null : current)),
			onError: () => setCancelingOrderId(null),
		});
	};

	return (
		<div className="landing-page">
			<Head title="My Orders" />
			<BuyerHeader active="orders" />

			{confirmCancelOrderId !== null ? (
				<div className="app-notifications" role="alert" aria-live="assertive">
					<div className="app-notification app-notification-info">
						<div className="buyer-cancel-toast-copy">
							<p>Cancel order #{confirmCancelOrderId}?</p>
							<small>This action cannot be undone.</small>
						</div>
						<div className="buyer-cancel-toast-actions">
							<button type="button" className="btn btn-ghost" onClick={dismissCancelToast}>
								Keep order
							</button>
							<button type="button" className="btn btn-danger" onClick={confirmCancelOrder}>
								Yes, cancel
							</button>
						</div>
					</div>
				</div>
			) : null}

			<main className="page">
				<div className="workspace-shell">
					<section className="workspace-card buyer-orders-shell">
						<header className="buyer-header buyer-orders-head">
							<h1>My Orders</h1>
						</header>

						{status ? <p className="detail-action-message">{status}</p> : null}

						<nav className="buyer-orders-tabs" aria-label="Order status tabs">
							{tabs.map((tab) => (
								<button
									key={tab.key}
									type="button"
									onClick={() => setActiveTab(tab.key)}
									className={`buyer-orders-tab ${activeTab === tab.key ? "is-active" : ""}`}
								>
									{tab.label}
									<span>{tab.count}</span>
								</button>
							))}
						</nav>

						<div className="buyer-orders-search-wrap">
							<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
								<circle cx="11" cy="11" r="7" />
								<path d="M20 20l-4.2-4.2" />
							</svg>
							<input
								type="search"
								value={searchTerm}
								onChange={(event) => setSearchTerm(event.target.value)}
								placeholder="Search by seller name, order ID or product name"
							/>
						</div>

						<p className="buyer-orders-summary-line">
							Showing {visibleOrders.length} of {summary.orderCount} order{summary.orderCount === 1 ? "" : "s"}
						</p>

						{visibleOrders.length === 0 ? (
							<section className="buyer-empty-state">
								<h2>No orders found</h2>
								<p>Try another tab or search term, or place an order to get started.</p>
							</section>
						) : (
							<section className="buyer-orders-list" aria-label="Buyer orders list">
								{visibleOrders.map((order) => (
									<article key={order.id} className="buyer-order-card buyer-market-order">
										<header className="buyer-market-head">
											<div className="buyer-market-store">
												<span className="buyer-store-icon" aria-hidden="true">
													Shop
												</span>
												<strong>{order.items[0]?.shopName ?? order.items[0]?.brandName ?? "Seller"}</strong>
												<small>Order #{order.id} | {formatDate(order.createdAt)}</small>
											</div>
											<span className={`buyer-market-badge ${normalize(order.orderStatus) === "cancelled" ? "is-cancelled" : ""}`}>
												{getTopStatus(order)}
											</span>
										</header>

										<div className="buyer-order-items buyer-market-items">
											{order.items.map((item, index) => (
												<div key={`${order.id}-${index}-${item.productSlug}`} className="buyer-order-item buyer-market-item">
													<div className="buyer-market-image">
														<img src={item.imageUrl ?? FALLBACK_ORDER_IMAGE} alt={item.productName} loading="lazy" />
													</div>
													<div className="buyer-market-main">
														<Link href={`/buyer/products/${item.productSlug}`} className="buyer-order-name">
															{item.productName}
														</Link>
														<p className="buyer-cart-meta">{item.variantLabel}</p>
														<span className="buyer-market-return">Free Returns</span>
													</div>
													<p className="buyer-market-price">{currency.format(item.price)}</p>
													<p className="buyer-market-qty">Qty: {item.quantity}</p>
												</div>
											))}
										</div>

										<footer className="buyer-market-footer">
											<p>
												Total: <strong>{currency.format(order.totalAmount)}</strong>
											</p>
											<p>Payment: {formatPaymentMethod(order.paymentMethod)}</p>
											{order.canCancel ? (
												<button
													type="button"
													className="btn btn-danger buyer-order-cancel"
													onClick={() => requestCancelOrder(order.id)}
													disabled={cancelingOrderId === order.id}
												>
													{cancelingOrderId === order.id ? "Cancelling..." : "Cancel order"}
												</button>
											) : null}
										</footer>
									</article>
								))}
							</section>
						)}
					</section>
				</div>
			</main>
		</div>
	);
}