import { router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";
import FloatingFormEdit from "./FloatingFormEdit";

type Option = {
  id: number;
  name: string;
};

type ProductItem = {
  id: number;
  sellerId: number;
  brandId: number;
  categoryId: number;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  status: string;
  sellerName: string;
  brandName: string;
  categoryName: string;
  stock: number;
};

type ProductsProps = {
  products: ProductItem[];
  brands: Option[];
  categories: Option[];
  sellers: Option[];
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function Products({ products, brands, categories, sellers }: ProductsProps) {
  const { errors: pageErrors } = usePage<{ errors: Record<string, string> }>().props;
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  const handleEdit = (product: ProductItem) => {
    setEditingProduct(product);
    setEditingId(product.id);
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditingProduct(null);
  };

  if (editingId && editingProduct) {
    const isNewProduct = editingId === -1;

    return (
      <FloatingFormEdit
        title="Manage Products"
        subtitle="Create and maintain product records, pricing baseline, and visibility status."
        activeModule="products"
        backLink={route("admin.modules.products.index")}
        formTitle={isNewProduct ? "Add Product" : `Edit: ${editingProduct.name}`}
        isEditing={!isNewProduct}
        formFields={[
          {
            name: "seller_id",
            label: "Seller",
            type: "select",
            required: true,
            value: editingProduct.sellerId,
            options: sellers,
          },
          {
            name: "brand_id",
            label: "Brand",
            type: "select",
            required: true,
            value: editingProduct.brandId,
            options: brands,
          },
          {
            name: "category_id",
            label: "Category",
            type: "select",
            required: true,
            value: editingProduct.categoryId,
            options: categories,
          },
          {
            name: "product_name",
            label: "Product Name",
            type: "text",
            required: true,
            value: editingProduct.name,
          },
          {
            name: "slug",
            label: "Slug (optional)",
            type: "text",
            value: editingProduct.slug,
          },
          {
            name: "base_price",
            label: "Base Price",
            type: "number",
            required: true,
            value: editingProduct.basePrice,
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            required: true,
            value: editingProduct.status,
            options: [
              { id: "draft", name: "Draft" },
              { id: "active", name: "Active" },
              { id: "archived", name: "Archived" },
            ],
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            required: true,
            rows: 4,
            value: editingProduct.description,
          },
          {
            name: "image_urls",
            label: "Image URLs (optional)",
            type: "textarea",
            rows: 3,
            placeholder: "One URL per line or comma separated",
            value: "",
          },
        ]}
        submitUrl={isNewProduct ? route("admin.modules.products.store") : route("admin.modules.products.update", { product: editingId })}
        submitText={isNewProduct ? "Create Product" : "Save Product"}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <ModuleLayout
      title="Manage Products"
      subtitle="Create and maintain product records, pricing baseline, and visibility status."
      activeModule="products"
    >
      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head">
          <h2>Products</h2>
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={() => {
              // Create a new product state for adding
              // For now, we'll just show a simple add form
              setEditingProduct({
                id: 0,
                sellerId: sellers[0]?.id ?? 0,
                brandId: brands[0]?.id ?? 0,
                categoryId: categories[0]?.id ?? 0,
                name: "",
                slug: "",
                description: "",
                basePrice: 0,
                status: "draft",
                sellerName: sellers[0]?.name ?? "",
                brandName: brands[0]?.name ?? "",
                categoryName: categories[0]?.name ?? "",
                stock: 0,
              });
              setEditingId(-1); // Use -1 to indicate new product
            }}
          >
            Add Product
          </button>
        </div>
        {pageErrors.product ? <p className="detail-action-message">{pageErrors.product}</p> : null}
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Brand</th>
                <th>Category</th>
                <th>Seller</th>
                <th>Status</th>
                <th>Stock</th>
                <th>Base Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.brandName}</td>
                  <td>{product.categoryName}</td>
                  <td>{product.sellerName}</td>
                  <td>{product.status}</td>
                  <td>{product.stock}</td>
                  <td>{currency.format(product.basePrice)}</td>
                  <td>
                    <div className="workspace-row-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => handleEdit(product)}>Edit</button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => router.delete(route("admin.modules.products.destroy", { product: product.id }), { preserveScroll: true })}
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
    </ModuleLayout>
  );
}
