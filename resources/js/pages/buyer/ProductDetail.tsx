import { Head, Link, useForm } from "@inertiajs/react";
import BuyerHeader from "@/components/BuyerHeader";
import { useMemo, useState } from "react";

type ProductVariant = {
	id: number;
	label: string;
	price: number;
	stock: number;
	color: string | null;
	ram: string | null;
	storage: string | null;
};

type ProductDetailItem = {
	id: number;
	slug: string;
	productName: string;
	brandName: string;
	categoryName: string;
	description: string;
	status: string;
	minPrice: number;
	maxPrice: number;
	stock: number;
	images: string[];
	variants: ProductVariant[];
};

type RelatedProduct = {
	id: number;
	slug: string;
	productName: string;
	brandName: string;
	price: number;
	imageUrl: string;
};

type ProductDetailProps = {
	product: ProductDetailItem;
	relatedProducts: RelatedProduct[];
};

const currency = new Intl.NumberFormat("en-PH", {
	style: "currency",
	currency: "PHP",
	maximumFractionDigits: 0,
});

function fallback(value: string | null): string {
	if (!value || value.trim() === "") {
		return "Not specified";
	}

	return value;
}

export default function ProductDetail({ product, relatedProducts }: ProductDetailProps) {
	const [activeImageIndex, setActiveImageIndex] = useState(0);
	const [activeVariantId, setActiveVariantId] = useState<number>(product.variants[0]?.id ?? 0);
	const [quantity, setQuantity] = useState(1);
	const [actionStatus, setActionStatus] = useState<string>("");
	const { post, processing, errors, clearErrors, setData } = useForm<{
		variant_id: number;
		quantity: number;
	}>({
		variant_id: product.variants[0]?.id ?? 0,
		quantity: 1,
	});

	const activeVariant = useMemo(() => {
		return product.variants.find((variant) => variant.id === activeVariantId) ?? product.variants[0];
	}, [activeVariantId, product.variants]);

	const mainImage = product.images[activeImageIndex] ?? product.images[0] ?? "";
	const currentPrice = activeVariant?.price ?? product.minPrice;
	const currentStock = activeVariant?.stock ?? product.stock;

	const decreaseQty = () => {
		setQuantity((value) => {
			const nextValue = Math.max(1, value - 1);
			setData("quantity", nextValue);
			clearErrors();
			setActionStatus("");

			return nextValue;
		});
	};

	const increaseQty = () => {
		setQuantity((value) => {
			const nextValue = Math.min(Math.max(currentStock, 1), value + 1);
			setData("quantity", nextValue);
			clearErrors();
			setActionStatus("");

			return nextValue;
		});
	};

	const addToCart = () => {
		clearErrors();
		setActionStatus("");
		post("/buyer/cart-items", {
			preserveScroll: true,
			onSuccess: () => {
				setActionStatus("Item added to cart.");
			},
		});
	};

	const buyNow = () => {
		clearErrors();
		setActionStatus("");
		post("/buyer/orders/buy-now", {
			preserveScroll: true,
		});
	};

	return (
		<div className="landing-page">
			<Head title={`${product.productName} | Buyer Product`} />
			<BuyerHeader />

			<main className="page">
				<div className="workspace-shell">
					<section className="workspace-card">
						<header className="buyer-detail-topbar">
					<nav className="buyer-breadcrumbs" aria-label="Product breadcrumbs">
						<Link href="/buyer/dashboard">Buyer Dashboard</Link>
						<span>/</span>
						<span>{product.categoryName}</span>
						<span>/</span>
						<span>{product.productName}</span>
					</nav>

					<div className="dashboard-actions">
						<Link href="/buyer/dashboard" className="btn btn-ghost">
							Back to Products
						</Link>
					</div>
						</header>

						<section className="buyer-detail-layout" aria-label="Product detail content">
					<div className="detail-gallery">
						<div className="detail-main-image">
							<img
								src={mainImage}
								alt={product.productName}
								onError={(event) => {
									event.currentTarget.onerror = null;
									event.currentTarget.src =
										"https://images.unsplash.com/photo-1512499617640-c2f999098c01?auto=format&fit=crop&w=900&q=80";
								}}
							/>
						</div>

						<div className="detail-thumb-row">
							{product.images.map((image, index) => {
								const isActive = index === activeImageIndex;

								return (
									<button
										type="button"
										key={`${product.id}-${image}-${index}`}
										className={`detail-thumb ${isActive ? "active" : ""}`}
										onClick={() => setActiveImageIndex(index)}
									>
										<img src={image} alt={`${product.productName} preview ${index + 1}`} />
									</button>
								);
							})}
						</div>
					</div>

					<div className="detail-info">
						<p className="detail-brand">Brand: {product.brandName}</p>
						<h1>{product.productName}</h1>

						<div className="detail-price-box">
							<strong className="detail-current-price">{currency.format(currentPrice)}</strong>
						</div>

						<div className="detail-info-rows" aria-label="Required product details">
							<div>
								<p>Brand</p>
								<p>{product.brandName}</p>
							</div>
							<div>
								<p>Category</p>
								<p>{product.categoryName}</p>
							</div>
							<div>
								<p>Product Name</p>
								<p>{product.productName}</p>
							</div>
							<div>
								<p>Description</p>
								<p>{product.description || "No description provided."}</p>
							</div>
							<div>
								<p>Price</p>
								<p>{currency.format(currentPrice)}</p>
							</div>
							<div>
								<p>Ram</p>
								<p>{fallback(activeVariant?.ram ?? null)}</p>
							</div>
							<div>
								<p>Storage</p>
								<p>{fallback(activeVariant?.storage ?? null)}</p>
							</div>
							<div>
								<p>Color</p>
								<p>{fallback(activeVariant?.color ?? null)}</p>
							</div>
							<div>
								<p>Stock</p>
								<p>{currentStock}</p>
							</div>
						</div>

						<section className="detail-variant-block" aria-label="Choose variant">
							<p>Variation</p>
							<div className="detail-variant-grid">
								{product.variants.map((variant) => (
									<button
										type="button"
										key={variant.id}
										className={`detail-variant-btn ${
											variant.id === activeVariantId ? "active" : ""
										}`}
										onClick={() => {
											setActiveVariantId(variant.id);
											setQuantity(1);
											setData("variant_id", variant.id);
											setData("quantity", 1);
											clearErrors();
											setActionStatus("");
										}}
									>
										{variant.label}
									</button>
								))}
							</div>
						</section>

						<div className="detail-quantity-row">
							<p>Quantity</p>
							<div className="detail-qty-control" aria-label="Quantity selector">
								<button type="button" onClick={decreaseQty} aria-label="Decrease quantity">
									-
								</button>
								<span>{quantity}</span>
								<button
									type="button"
									onClick={increaseQty}
									aria-label="Increase quantity"
								>
									+
								</button>
							</div>
							<span className={`detail-stock-status ${currentStock > 0 ? "in" : "out"}`}>
								{currentStock > 0 ? "IN STOCK" : "OUT OF STOCK"}
							</span>
						</div>

						<div className="detail-action-row">
							<button
								type="button"
								className="btn btn-ghost detail-cart-btn"
								onClick={addToCart}
								disabled={currentStock <= 0 || processing}
							>
								Add To Cart
							</button>
							<button
								type="button"
								className="btn detail-buy-btn"
								onClick={buyNow}
								disabled={currentStock <= 0 || processing}
							>
								Buy Now
							</button>
						</div>

						{errors.quantity ? <p className="detail-action-message">{errors.quantity}</p> : null}
						{errors.variant_id ? <p className="detail-action-message">{errors.variant_id}</p> : null}
						{actionStatus ? <p className="detail-action-message">{actionStatus}</p> : null}

						<p className="detail-action-message">{product.status}</p>
					</div>
						</section>

						<section className="detail-related" aria-label="Related products">
					<h2>Related Products</h2>
					<div className="detail-related-grid">
						{relatedProducts.map((relatedProduct) => (
							<Link
								key={relatedProduct.id}
								href={`/buyer/products/${relatedProduct.slug}`}
								className="detail-related-card"
							>
								<img
									src={relatedProduct.imageUrl}
									alt={relatedProduct.productName}
									onError={(event) => {
										event.currentTarget.onerror = null;
										event.currentTarget.src =
											"https://images.unsplash.com/photo-1512499617640-c2f999098c01?auto=format&fit=crop&w=900&q=80";
									}}
								/>
								<p>{relatedProduct.brandName}</p>
								<h3>{relatedProduct.productName}</h3>
								<strong>{currency.format(relatedProduct.price)}</strong>
							</Link>
						))}
					</div>
						</section>
					</section>
				</div>
			</main>
		</div>
	);
}
