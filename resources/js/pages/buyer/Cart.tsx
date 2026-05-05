import { Head, Link } from "@inertiajs/react";
import BuyerHeader from "@/components/BuyerHeader";

type CartItem = {
	id: number;
	variantId: number;
	productName: string;
	productSlug: string;
	brandName: string;
	variantLabel: string;
	quantity: number;
	price: number;
	lineTotal: number;
};

type CartSummary = {
	itemCount: number;
	subtotal: number;
};

type BuyerCartProps = {
	items: CartItem[];
	summary: CartSummary;
};

const currency = new Intl.NumberFormat("en-PH", {
	style: "currency",
	currency: "PHP",
	maximumFractionDigits: 0,
});

export default function BuyerCart({ items, summary }: BuyerCartProps) {
	return (
		<div className="landing-page">
			<Head title="My Cart" />
			<BuyerHeader active="cart" />

			<main className="page">
				<div className="workspace-shell">
					<section className="workspace-card">
						<header className="buyer-header">
							<div>
								<p className="dashboard-kicker">PHONIC STORE</p>
								<h1>My Cart</h1>
								<p className="dashboard-copy">Review the items you've added before checkout.</p>
							</div>
						</header>

						<section className="buyer-cart-layout" aria-label="Buyer cart content">
					<div className="buyer-cart-list">
						{items.length === 0 ? (
							<div className="buyer-empty-state">
								<h2>Your cart is empty</h2>
								<p>Browse products and add your favorite variants to start checkout.</p>
							</div>
						) : (
							<div className="buyer-cart-items">
								{items.map((item) => (
									<article key={item.id} className="buyer-cart-item">
										<div>
											<p className="buyer-product-brand">{item.brandName}</p>
											<Link href={`/buyer/products/${item.productSlug}`} className="buyer-cart-name">
												{item.productName}
											</Link>
											<p className="buyer-cart-meta">{item.variantLabel}</p>
										</div>
										<div className="buyer-cart-pricing">
											<p>{currency.format(item.price)} each</p>
											<p>Qty: {item.quantity}</p>
											<strong>{currency.format(item.lineTotal)}</strong>
										</div>
									</article>
								))}
							</div>
						)}
					</div>

					<aside className="buyer-cart-summary" aria-label="Cart summary">
						<h2>Order Summary</h2>
						<dl>
							<div>
								<dt>Items</dt>
								<dd>{summary.itemCount}</dd>
							</div>
							<div>
								<dt>Subtotal</dt>
								<dd>{currency.format(summary.subtotal)}</dd>
							</div>
						</dl>
						<Link
							href="/buyer/cart/checkout"
							method="post"
							as="button"
							className="btn btn-primary"
							disabled={items.length === 0}
						>
							Checkout
						</Link>
					</aside>
						</section>
					</section>
				</div>
			</main>
		</div>
	);
}
