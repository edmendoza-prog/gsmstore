import { Head, Link, useForm } from "@inertiajs/react";
import { route } from "ziggy-js";

type OptionItem = {
  id: number;
  name: string;
};

type ProductItem = {
  id: number;
  name: string;
  status: string;
  basePrice: number;
  brandName: string;
  categoryName: string;
  sellerName?: string;
};

type AdminDashboardProps = {
  role: string;
  brands: OptionItem[];
  categories: OptionItem[];
  sellers: Array<OptionItem & { shopName: string }>;
  recentProducts: ProductItem[];
  stats: {
    productCount: number;
    brandCount: number;
    categoryCount: number;
    sellerCount: number;
  };
};

type BrandForm = {
  brand_name: string;
};

type CategoryForm = {
  category_name: string;
};

type ProductForm = {
  seller_id: string;
  brand_id: string;
  category_id: string;
  product_name: string;
  description: string;
  base_price: string;
  status: string;
  variant_ram: string;
  variant_storage: string;
  variant_color: string;
  variant_price: string;
  stock_quantity: string;
  image_urls: string;
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function AdminDashboard({ brands, categories, sellers, recentProducts, stats }: AdminDashboardProps) {
  const brandForm = useForm<BrandForm>({ brand_name: "" });
  const categoryForm = useForm<CategoryForm>({ category_name: "" });
  const productForm = useForm<ProductForm>({
    seller_id: sellers[0]?.id ? String(sellers[0].id) : "",
    brand_id: brands[0]?.id ? String(brands[0].id) : "",
    category_id: categories[0]?.id ? String(categories[0].id) : "",
    product_name: "",
    description: "",
    base_price: "",
    status: "active",
    variant_ram: "",
    variant_storage: "",
    variant_color: "",
    variant_price: "",
    stock_quantity: "0",
    image_urls: "",
  });

  return (
    <div className="workspace-shell">
      <Head title="Seller/Admin Dashboard" />

      <main className="workspace-card">
        <header className="workspace-header">
          <div>
            <p className="dashboard-kicker">SELLER / ADMIN WORKSPACE</p>
            <h1>Seller/Admin Dashboard</h1>
            <p className="dashboard-copy">Create brands, categories, products, and run POS from one control panel.</p>
          </div>

          <div className="dashboard-actions">
            <Link href={route("admin.pos")} className="btn btn-ghost">Open POS</Link>
            <Link href="/" className="btn btn-ghost">Back to Landing</Link>
            <Link href="/logout" method="post" as="button" className="btn btn-primary">Logout</Link>
          </div>
        </header>

        <section className="workspace-stat-grid" aria-label="Admin dashboard stats">
          <article className="workspace-stat-tile"><span>Products</span><strong>{stats.productCount}</strong></article>
          <article className="workspace-stat-tile"><span>Brands</span><strong>{stats.brandCount}</strong></article>
          <article className="workspace-stat-tile"><span>Categories</span><strong>{stats.categoryCount}</strong></article>
          <article className="workspace-stat-tile"><span>Sellers</span><strong>{stats.sellerCount}</strong></article>
        </section>

        <section className="workspace-grid">
          <article className="workspace-panel">
            <div className="workspace-panel-head"><h2>Add Brand</h2></div>
            <form
              className="workspace-form"
              onSubmit={(event) => {
                event.preventDefault();
                brandForm.post(route("admin.dashboard.brands.store"), { onSuccess: () => brandForm.reset() });
              }}
            >
              <label>
                <span>Brand name</span>
                <input value={brandForm.data.brand_name} onChange={(event) => brandForm.setData("brand_name", event.target.value)} />
                {brandForm.errors.brand_name && <small>{brandForm.errors.brand_name}</small>}
              </label>
              <button className="btn btn-primary" disabled={brandForm.processing}>Create Brand</button>
            </form>
          </article>

          <article className="workspace-panel">
            <div className="workspace-panel-head"><h2>Add Category</h2></div>
            <form
              className="workspace-form"
              onSubmit={(event) => {
                event.preventDefault();
                categoryForm.post(route("admin.dashboard.categories.store"), { onSuccess: () => categoryForm.reset() });
              }}
            >
              <label>
                <span>Category name</span>
                <input value={categoryForm.data.category_name} onChange={(event) => categoryForm.setData("category_name", event.target.value)} />
                {categoryForm.errors.category_name && <small>{categoryForm.errors.category_name}</small>}
              </label>
              <button className="btn btn-primary" disabled={categoryForm.processing}>Create Category</button>
            </form>
          </article>
        </section>

        <section className="workspace-panel workspace-panel-wide">
          <div className="workspace-panel-head"><h2>Add Product</h2></div>
          <form
            className="workspace-form workspace-form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              productForm.post(route("admin.dashboard.products.store"), {
                onSuccess: () =>
                  productForm.reset(
                    "product_name",
                    "description",
                    "base_price",
                    "variant_ram",
                    "variant_storage",
                    "variant_color",
                    "variant_price",
                    "stock_quantity",
                    "image_urls"
                  ),
              });
            }}
          >
            <label>
              <span>Seller</span>
              <select value={productForm.data.seller_id} onChange={(event) => productForm.setData("seller_id", event.target.value)}>
                {sellers.map((seller) => <option key={seller.id} value={seller.id}>{seller.shopName}</option>)}
              </select>
              {productForm.errors.seller_id && <small>{productForm.errors.seller_id}</small>}
            </label>
            <label>
              <span>Brand</span>
              <select value={productForm.data.brand_id} onChange={(event) => productForm.setData("brand_id", event.target.value)}>
                {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
              </select>
              {productForm.errors.brand_id && <small>{productForm.errors.brand_id}</small>}
            </label>
            <label>
              <span>Category</span>
              <select value={productForm.data.category_id} onChange={(event) => productForm.setData("category_id", event.target.value)}>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              {productForm.errors.category_id && <small>{productForm.errors.category_id}</small>}
            </label>
            <label>
              <span>Product name</span>
              <input value={productForm.data.product_name} onChange={(event) => productForm.setData("product_name", event.target.value)} />
              {productForm.errors.product_name && <small>{productForm.errors.product_name}</small>}
            </label>
            <label>
              <span>Base price</span>
              <input type="number" step="0.01" value={productForm.data.base_price} onChange={(event) => productForm.setData("base_price", event.target.value)} />
              {productForm.errors.base_price && <small>{productForm.errors.base_price}</small>}
            </label>
            <label>
              <span>Status</span>
              <select value={productForm.data.status} onChange={(event) => productForm.setData("status", event.target.value)}>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
              {productForm.errors.status && <small>{productForm.errors.status}</small>}
            </label>
            <label>
              <span>Variant price</span>
              <input type="number" step="0.01" value={productForm.data.variant_price} onChange={(event) => productForm.setData("variant_price", event.target.value)} />
              {productForm.errors.variant_price && <small>{productForm.errors.variant_price}</small>}
            </label>
            <label>
              <span>Stock quantity</span>
              <input type="number" min="0" value={productForm.data.stock_quantity} onChange={(event) => productForm.setData("stock_quantity", event.target.value)} />
              {productForm.errors.stock_quantity && <small>{productForm.errors.stock_quantity}</small>}
            </label>
            <label>
              <span>RAM</span>
              <input value={productForm.data.variant_ram} onChange={(event) => productForm.setData("variant_ram", event.target.value)} placeholder="12 GB" />
              {productForm.errors.variant_ram && <small>{productForm.errors.variant_ram}</small>}
            </label>
            <label>
              <span>Storage</span>
              <input value={productForm.data.variant_storage} onChange={(event) => productForm.setData("variant_storage", event.target.value)} placeholder="256 GB" />
              {productForm.errors.variant_storage && <small>{productForm.errors.variant_storage}</small>}
            </label>
            <label>
              <span>Color</span>
              <input value={productForm.data.variant_color} onChange={(event) => productForm.setData("variant_color", event.target.value)} placeholder="Titan Gray" />
              {productForm.errors.variant_color && <small>{productForm.errors.variant_color}</small>}
            </label>
            <label className="workspace-form-full">
              <span>Description</span>
              <textarea rows={4} value={productForm.data.description} onChange={(event) => productForm.setData("description", event.target.value)} />
              {productForm.errors.description && <small>{productForm.errors.description}</small>}
            </label>
            <label className="workspace-form-full">
              <span>Image URLs</span>
              <textarea
                rows={3}
                value={productForm.data.image_urls}
                onChange={(event) => productForm.setData("image_urls", event.target.value)}
                placeholder="One URL per line or comma separated"
              />
              {productForm.errors.image_urls && <small>{productForm.errors.image_urls}</small>}
            </label>
            <div className="workspace-form-full">
              <button className="btn btn-primary" disabled={productForm.processing}>Create Product</button>
            </div>
          </form>
        </section>

        <section className="workspace-panel workspace-panel-wide">
          <div className="workspace-panel-head"><h2>Recent Products</h2></div>
          <div className="workspace-table">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Seller</th>
                  <th>Status</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {recentProducts.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.brandName}</td>
                    <td>{product.categoryName}</td>
                    <td>{product.sellerName ?? "-"}</td>
                    <td>{product.status}</td>
                    <td>{currency.format(product.basePrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
