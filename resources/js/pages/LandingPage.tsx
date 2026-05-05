import { useEffect, useMemo, useState } from "react";
import { Link } from "@inertiajs/react";
import Footer from "@/components/Footer";

type HeroSlide = {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
};

type FeaturedPhone = {
  brand: string;
  productName: string;
  variantName: string;
  storage: string;
  ram: string;
  price: string;
  stockStatus: string;
  imageUrl: string;
};

const slides: HeroSlide[] = [
  {
    eyebrow: "Flagship Collection",
    title: "Contemporary Smartphone Lineup",
    subtitle: "Shop premium phones with elegant design and pro-level cameras.",
    imageUrl:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1600&q=80",
  },
  {
    eyebrow: "Premium Performance",
    title: "Built For Speed And Everyday Power",
    subtitle: "Discover iPhone, Galaxy, Pixel, and more in one storefront.",
    imageUrl:
      "https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=1600&q=80",
  },
  {
    eyebrow: "Limited Offers",
    title: "Save More On Top Phone Brands",
    subtitle: "Fast shipping, secure checkout, and full order tracking.",
    imageUrl:
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1600&q=80",
  },
];

const featuredPhones: FeaturedPhone[] = [
  {
    brand: "realme",
    productName: "Realme GT 6",
    variantName: "12GB / 256GB",
    storage: "256GB",
    ram: "12GB",
    price: "₱529",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/realme/realme-gt6-1.jpg",
  },
  {
    brand: "xiaomi",
    productName: "Xiaomi 14T Pro",
    variantName: "12GB / 512GB",
    storage: "512GB",
    ram: "12GB",
    price: "₱699",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14t-pro-1.jpg",
  },
  {
    brand: "iphone",
    productName: "iPhone 16 Pro",
    variantName: "8GB / 256GB",
    storage: "256GB",
    ram: "8GB",
    price: "₱1,099",
    stockStatus: "Pre-order",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-1.jpg",
  },
  {
    brand: "rog",
    productName: "ROG Phone 9 Pro",
    variantName: "16GB / 512GB",
    storage: "512GB",
    ram: "16GB",
    price: "₱1,199",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-9-pro-1.jpg",
  },
  {
    brand: "realme",
    productName: "Realme 13 Pro+",
    variantName: "12GB / 256GB",
    storage: "256GB",
    ram: "12GB",
    price: "₱449",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/realme/realme-13-pro-plus-1.jpg",
  },
  {
    brand: "xiaomi",
    productName: "Xiaomi 14",
    variantName: "12GB / 256GB",
    storage: "256GB",
    ram: "12GB",
    price: "₱739",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14-1.jpg",
  },
  {
    brand: "iphone",
    productName: "iPhone 15",
    variantName: "6GB / 128GB",
    storage: "128GB",
    ram: "6GB",
    price: "₱829",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-1.jpg",
  },
  {
    brand: "rog",
    productName: "ROG Phone 8",
    variantName: "12GB / 256GB",
    storage: "256GB",
    ram: "12GB",
    price: "₱929",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-8-1.jpg",
  },
  {
    brand: "samsung",
    productName: "Galaxy S25 Ultra",
    variantName: "12GB / 512GB",
    storage: "512GB",
    ram: "12GB",
    price: "₱1,299",
    stockStatus: "Pre-order",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/samsung/samsung-galaxy-s25-ultra-1.jpg",
  },
  {
    brand: "google",
    productName: "Pixel 9 Pro",
    variantName: "12GB / 256GB",
    storage: "256GB",
    ram: "12GB",
    price: "₱999",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/google/google-pixel-9-pro-1.jpg",
  },
  {
    brand: "oneplus",
    productName: "OnePlus 13",
    variantName: "16GB / 512GB",
    storage: "512GB",
    ram: "16GB",
    price: "₱889",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/oneplus/oneplus-13-1.jpg",
  },
  {
    brand: "oppo",
    productName: "OPPO Find X8 Pro",
    variantName: "16GB / 512GB",
    storage: "512GB",
    ram: "16GB",
    price: "₱949",
    stockStatus: "In Stock",
    imageUrl: "https://fdn2.gsmarena.com/vv/pics/oppo/oppo-find-x8-pro-1.jpg",
  },
];

const fallbackPhoneImage =
  "https://images.unsplash.com/photo-1512499617640-c2f999098c01?auto=format&fit=crop&w=900&q=80";

const visibleFeaturedPhones = featuredPhones.slice(0, 6);

export default function LandingPage() {
  const [index, setIndex] = useState(0);

  const current = useMemo(() => slides[index], [index]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const next = () => setIndex((prev) => (prev + 1) % slides.length);
  const prev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="landing-page">
      <header className="topbar">
        <nav className="storefront-nav" aria-label="Storefront navigation">
          <div className="storefront-left">
            <Link href="/" className="storefront-logo-link">
              <span className="storefront-logo">Phonic STORE</span>
            </Link>

            <div className="landing-links" aria-label="Primary links">
              <a href="#hero">Home</a>
              <a href="#featured">Shop</a>
            </div>
          </div>

          <div className="storefront-right">
            <Link href="/login" className="btn btn-ghost">
              Log In
            </Link>
            <Link href="/register" className="btn btn-primary">
              Sign Up
            </Link>
          </div>
        </nav>
      </header>

      <main className="page">
        <section id="hero" className="hero hero-slider">
          <div className="hero-media" style={{ backgroundImage: `url(${current.imageUrl})` }} />
          <div className="hero-overlay" />

          <div className="hero-content">
            <p className="eyebrow">{current.eyebrow}</p>
            <h1>{current.title}</h1>
            <p>{current.subtitle}</p>

            <div className="hero-actions">
              <Link href="/login" className="btn btn-ghost">
                Explore Deals
              </Link>
            </div>

            <div className="hero-trust" id="why-us" aria-label="Store highlights">
              <span>Free 48h shipping</span>
              <span>1-year warranty</span>
              <span>Secure checkout</span>
            </div>

            <div className="hero-indicators" aria-label="Hero slide indicators">
              {slides.map((_, i) => (
                <button
                  key={i}
                  className={`hero-dot ${i === index ? "active" : ""}`}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="hero-kpis" aria-label="Storefront quick stats">
            <div>
              <strong>12k+</strong>
              <span>Orders fulfilled</span>
            </div>
            <div>
              <strong>4.8/5</strong>
              <span>Customer rating</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>After-sales support</span>
            </div>
          </div>

          <button className="hero-arrow hero-prev" onClick={prev} aria-label="Previous slide">
            ‹
          </button>
          <button className="hero-arrow hero-next" onClick={next} aria-label="Next slide">
            ›
          </button>
        </section>

        <section id="featured" className="featured-phones" aria-label="Featured phone products">
          <div className="featured-header">
            <p className="eyebrow featured-eyebrow">Product Catalog</p>
            <h2>Six Standout Phones Worth Your Attention</h2>
            <p>
              Handpicked picks with sharp pricing, premium specs, and ready-to-shop variants from
              realme, Xiaomi, iPhone, ROG Phone, Samsung, Google, OnePlus, and OPPO.
            </p>
            <div className="featured-pills" aria-label="Popular segments">
              <span>Mid-Range</span>
              <span>Flagship</span>
              <span>Gaming</span>
              <span>Camera</span>
            </div>
          </div>

          <div className="phones-grid">
            {visibleFeaturedPhones.map((phone) => (
              <article key={`${phone.productName}-${phone.variantName}`} className="phone-card">
                <div className="phone-image-wrap">
                  <img
                    src={phone.imageUrl}
                    alt={phone.productName}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = fallbackPhoneImage;
                    }}
                  />
                </div>

                <div className="phone-copy">
                  <div className="phone-topline">
                    <span className="brand-chip">{phone.brand}</span>
                    <span className={`stock-badge ${phone.stockStatus === "In Stock" ? "in" : "pre"}`}>
                      {phone.stockStatus}
                    </span>
                  </div>

                  <h3 className="product-title">{phone.productName}</h3>
                  <p className="variant-name">{phone.variantName}</p>

                  <div className="spec-grid" aria-label={`${phone.productName} specs`}>
                    <div>
                      <span>Storage</span>
                      <strong>{phone.storage}</strong>
                    </div>
                    <div>
                      <span>RAM</span>
                      <strong>{phone.ram}</strong>
                    </div>
                  </div>

                  <div className="phone-footer-row">
                    <div className="price-wrap">
                      <p className="price">{phone.price}</p>
                    </div>
                  </div>

                  <button type="button" className="card-cta">
                    View Deal
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}