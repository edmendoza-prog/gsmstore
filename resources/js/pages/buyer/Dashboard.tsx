import { Head, Link } from "@inertiajs/react";
import Footer from "@/components/Footer";
import BuyerHeader from "@/components/BuyerHeader";

type ProductItem = {
	id: number;
	slug: string;
	productName: string;
	brandName: string;
	categoryName: string;
	description: string;
	status: string;
	minPrice: number;
	maxPrice: number;
	variantCount: number;
	stock: number;
	imageUrl: string;
};

type BuyerDashboardProps = {
	products: ProductItem[];
	stats: {
		productCount: number;
		inStockCount: number;
	};
	filters: {
		q: string;
	};
};

const currency = new Intl.NumberFormat("en-PH", {
	style: "currency",
	currency: "PHP",
	maximumFractionDigits: 0,
});

export default function BuyerDashboard({ products, stats, filters }: BuyerDashboardProps) {
	const featuredProducts = products.slice(0, 18);
	const spotlightBrands = Array.from(new Set(products.map((product) => product.brandName))).slice(0, 4);
	const spotlightCategories = Array.from(new Set(products.map((product) => product.categoryName))).slice(0, 4);

	return (
		<div className="landing-page">
			<Head title="Phonic Dashboard" />
			<BuyerHeader active="dashboard" searchQuery={filters.q} />

			<main className="page">
				<div className="workspace-shell">
					<section className="workspace-card buyer-market-card">
						<header className="buyer-market-header">
							<div className="buyer-market-copy">
								<p className="dashboard-kicker">PHONIC STORE</p>
								<h1>Just for you</h1>
								<p className="dashboard-copy">
									Browse a fast-moving product feed with compact cards, quick status cues, and a layout tuned
									for scanning instead of reading.
								</p>
							</div>

							<div className="buyer-market-summary" aria-label="Buyer dashboard stats">
								<article>
									<span>Products</span>
									<strong>{stats.productCount}</strong>
								</article>
								<article>
									<span>Available</span>
									<strong>{stats.inStockCount}</strong>
								</article>
							</div>
						</header>

						<section className="buyer-market-rail" aria-label="Marketplace highlights">
							<div className="buyer-market-banner">
								<p className="buyer-market-label">Marketplace picks</p>
								<h2>Browse products with a cleaner, denser feed</h2>
								<p>
									Use the search bar above, then open any card for the full product view.
								</p>
							</div>

							<div className="buyer-market-side">
								<div>
									<span>Brands in view</span>
									<strong>{spotlightBrands.length}</strong>
								</div>
								<div>
									<span>Categories in view</span>
									<strong>{spotlightCategories.length}</strong>
								</div>
								<div>
									<span>Search</span>
									<strong>{filters.q.trim().length > 0 ? filters.q.trim() : "All items"}</strong>
								</div>
							</div>
						</section>

						{spotlightBrands.length > 0 && (
							<section className="buyer-quick-pills" aria-label="Popular brands and categories">
								{spotlightBrands.map((brand) => (
									<span key={brand} className="buyer-quick-pill">
										{brand}
									</span>
								))}
								{spotlightCategories.map((category) => (
									<span key={category} className="buyer-quick-pill buyer-quick-pill-muted">
										{category}
									</span>
								))}
							</section>
						)}

						{featuredProducts.length > 0 ? (
							<section className="buyer-feed-grid" aria-label="Available products">
								{featuredProducts.map((product) => {
									const priceLabel =
										product.minPrice === product.maxPrice
											? currency.format(product.minPrice)
											: `${currency.format(product.minPrice)} - ${currency.format(product.maxPrice)}`;

									return (
										<Link
											key={product.id}
											href={`/buyer/products/${product.slug}`}
											className="buyer-feed-card"
										>
											<div className="buyer-feed-image-wrap">
												<span className={`buyer-stock-pill ${product.stock > 0 ? "in" : "out"}`}>
													{product.stock > 0 ? "In Stock" : "Sold Out"}
												</span>
												<img
													src={product.imageUrl}
													alt={product.productName}
													loading="lazy"
													onError={(event) => {
														event.currentTarget.onerror = null;
														event.currentTarget.src = "https://images.unsplash.com/photo-1512499617640-c2f999098c01?auto=format&fit=crop&w=900&q=80";
													}}
												/>
											</div>

											<div className="buyer-feed-copy">
												<div className="buyer-feed-topline">
													<span className="buyer-feed-brand">{product.brandName}</span>
													<span className="buyer-feed-category">{product.categoryName}</span>
												</div>

												<h2>{product.productName}</h2>
												<p>{product.description}</p>

												<div className="buyer-feed-price-row">
													<strong>{priceLabel}</strong>
													<span>{product.variantCount} variations</span>
												</div>

												<div className="buyer-feed-meta">
													<span>{product.stock} available</span>
													<span>Open details</span>
												</div>
											</div>
										</Link>
									);
								})}
							</section>
						) : (
							<section className="buyer-empty-state">
								<h2>No products are available yet</h2>
								<p>Once products are seeded or created, they will appear here for buyers to browse.</p>
							</section>
						)}
					</section>
				</div>
			</main>

			<Footer />
		</div>
	);
}
