import SellerNavbar from "@/components/seller/navbar/SellerNavbar";
import { Head, router, useForm } from "@inertiajs/react";
import { route } from "ziggy-js";
import { useState } from "react";

type OptionItem = {
  id: number;
  name: string;
};

type SellerProductItem = {
  id: number;
  brandId: number;
  categoryId: number;
  name: string;
  description: string;
  status: string;
  basePrice: number;
  brandName: string;
  categoryName: string;
  variantRam: string | null;
  variantStorage: string | null;
  variantColor: string | null;
  variantPrice: number;
  stockQuantity: number;
  imageUrls: string[];
};

type SellerDashboardProps = {
  role: string;
  shop: {
    name: string;
    rating: number;
  };
  brands: OptionItem[];
  categories: OptionItem[];
  products: SellerProductItem[];
  stats: {
    productCount: number;
    activeCount: number;
  };
};

type ProductForm = {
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

export default function SellerDashboard({ shop, brands, categories, products, stats }: SellerDashboardProps) {
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  const productForm = useForm<ProductForm>({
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

  const editForm = useForm<ProductForm>({
    brand_id: "",
    category_id: "",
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

  const startEditing = (product: SellerProductItem) => {
    setEditingProductId(product.id);
    editForm.setData({
      brand_id: String(product.brandId),
      category_id: String(product.categoryId),
      product_name: product.name,
      description: product.description,
      base_price: String(product.basePrice),
      status: product.status,
      variant_ram: product.variantRam ?? "",
      variant_storage: product.variantStorage ?? "",
      variant_color: product.variantColor ?? "",
      variant_price: String(product.variantPrice),
      stock_quantity: String(product.stockQuantity),
      image_urls: product.imageUrls.join("\n"),
    });
    editForm.clearErrors();
  };

  const cancelEditing = () => {
    setEditingProductId(null);
    editForm.reset();
    editForm.clearErrors();
  };

  return (
    <div className="workspace-shell">
      <Head title="Seller Dashboard" />

      <SellerNavbar shopName={shop.name} />

      <main className="workspace-card">
        <header className="workspace-header">
          <div>
            <p className="dashboard-kicker">SELLER WORKSPACE</p>
            <h1>Seller Dashboard</h1>
            <p className="dashboard-copy">Add products for {shop.name} and keep your inventory ready for buyers.</p>
          </div>
        </header>

        <section className="workspace-stat-grid" aria-label="Seller dashboard stats">
          <article className="workspace-stat-tile"><span>Products</span><strong>{stats.productCount}</strong></article>
          <article className="workspace-stat-tile"><span>Active</span><strong>{stats.activeCount}</strong></article>
          <article className="workspace-stat-tile"><span>Rating</span><strong>{shop.rating.toFixed(1)}</strong></article>
        </section>

        <section id="add-product" className="workspace-panel workspace-panel-wide">
          <div className="workspace-panel-head"><h2>Add Product</h2></div>
          <form
            className="workspace-form workspace-form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              productForm.post(route("seller.dashboard.products.store"), {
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

        {editingProductId !== null && (
          <section className="workspace-panel workspace-panel-wide">
            <div className="workspace-panel-head"><h2>Edit Product</h2></div>
            <form
              className="workspace-form workspace-form-grid"
              onSubmit={(event) => {
                event.preventDefault();

                if (editingProductId === null) {
                  return;
                }

                editForm.put(route("seller.dashboard.products.update", editingProductId), {
                  onSuccess: () => {
                    cancelEditing();
                  },
                });
              }}
            >
              <label>
                <span>Brand</span>
                <select value={editForm.data.brand_id} onChange={(event) => editForm.setData("brand_id", event.target.value)}>
                  {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                </select>
                {editForm.errors.brand_id && <small>{editForm.errors.brand_id}</small>}
              </label>
              <label>
                <span>Category</span>
                <select value={editForm.data.category_id} onChange={(event) => editForm.setData("category_id", event.target.value)}>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
                {editForm.errors.category_id && <small>{editForm.errors.category_id}</small>}
              </label>
              <label>
                <span>Product name</span>
                <input value={editForm.data.product_name} onChange={(event) => editForm.setData("product_name", event.target.value)} />
                {editForm.errors.product_name && <small>{editForm.errors.product_name}</small>}
              </label>
              <label>
                <span>Base price</span>
                <input type="number" step="0.01" value={editForm.data.base_price} onChange={(event) => editForm.setData("base_price", event.target.value)} />
                {editForm.errors.base_price && <small>{editForm.errors.base_price}</small>}
              </label>
              <label>
                <span>Status</span>
                <select value={editForm.data.status} onChange={(event) => editForm.setData("status", event.target.value)}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
                {editForm.errors.status && <small>{editForm.errors.status}</small>}
              </label>
              <label>
                <span>Variant price</span>
                <input type="number" step="0.01" value={editForm.data.variant_price} onChange={(event) => editForm.setData("variant_price", event.target.value)} />
                {editForm.errors.variant_price && <small>{editForm.errors.variant_price}</small>}
              </label>
              <label>
                <span>Stock quantity</span>
                <input type="number" min="0" value={editForm.data.stock_quantity} onChange={(event) => editForm.setData("stock_quantity", event.target.value)} />
                {editForm.errors.stock_quantity && <small>{editForm.errors.stock_quantity}</small>}
              </label>
              <label>
                <span>RAM</span>
                <input value={editForm.data.variant_ram} onChange={(event) => editForm.setData("variant_ram", event.target.value)} placeholder="12 GB" />
                {editForm.errors.variant_ram && <small>{editForm.errors.variant_ram}</small>}
              </label>
              <label>
                <span>Storage</span>
                <input value={editForm.data.variant_storage} onChange={(event) => editForm.setData("variant_storage", event.target.value)} placeholder="256 GB" />
                {editForm.errors.variant_storage && <small>{editForm.errors.variant_storage}</small>}
              </label>
              <label>
                <span>Color</span>
                <input value={editForm.data.variant_color} onChange={(event) => editForm.setData("variant_color", event.target.value)} placeholder="Titan Gray" />
                {editForm.errors.variant_color && <small>{editForm.errors.variant_color}</small>}
              </label>
              <label className="workspace-form-full">
                <span>Description</span>
                <textarea rows={4} value={editForm.data.description} onChange={(event) => editForm.setData("description", event.target.value)} />
                {editForm.errors.description && <small>{editForm.errors.description}</small>}
              </label>
              <label className="workspace-form-full">
                <span>Image URLs</span>
                <textarea
                  rows={3}
                  value={editForm.data.image_urls}
                  onChange={(event) => editForm.setData("image_urls", event.target.value)}
                  placeholder="One URL per line or comma separated"
                />
                {editForm.errors.image_urls && <small>{editForm.errors.image_urls}</small>}
              </label>
              <div className="workspace-form-full workspace-form-actions">
                <button className="btn btn-primary" disabled={editForm.processing}>Save Changes</button>
                <button type="button" className="btn btn-ghost" onClick={cancelEditing}>Cancel</button>
              </div>
            </form>
          </section>
        )}

        <section id="your-products" className="workspace-panel workspace-panel-wide">
          <div className="workspace-panel-head"><h2>Your Products</h2></div>
          <div className="workspace-table">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.brandName}</td>
                    <td>{product.categoryName}</td>
                    <td>{product.status}</td>
                    <td>{currency.format(product.basePrice)}</td>
                    <td>
                      <div className="workspace-row-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => startEditing(product)}>Edit</button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => {
                            if (!window.confirm(`Delete ${product.name}?`)) {
                              return;
                            }

                            if (editingProductId === product.id) {
                              cancelEditing();
                            }

                            router.delete(route("seller.dashboard.products.destroy", product.id));
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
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
