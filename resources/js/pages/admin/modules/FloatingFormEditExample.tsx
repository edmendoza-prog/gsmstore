import { useState } from "react";
import { route } from "ziggy-js";
import FloatingFormEdit from "./FloatingFormEdit";

/**
 * Example: Product Edit with Floating Form
 * 
 * This demonstrates how to use the FloatingFormEdit component
 * in your admin modules. The form appears as a floating modal
 * overlay while keeping the main list visible behind it.
 */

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

type ProductsFloatingEditProps = {
  products: ProductItem[];
  brands: { id: number; name: string }[];
  categories: { id: number; name: string }[];
  sellers: { id: number; name: string }[];
};

export default function ProductsFloatingEdit({
  products,
  brands,
  categories,
  sellers,
}: ProductsFloatingEditProps) {
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleEdit = (product: ProductItem) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  if (showForm && editingProduct) {
    return (
      <FloatingFormEdit
        title="Manage Products"
        subtitle="Create and maintain product records, pricing baseline, and visibility status."
        activeModule="products"
        formTitle={`Edit: ${editingProduct.name}`}
        isEditing={true}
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
        ]}
        submitUrl={route("admin.modules.products.update", {
          product: editingProduct.id,
        })}
        submitText="Save Product"
        onCancel={handleCancel}
      />
    );
  }

  return (
    <div className="workspace-panel workspace-panel-wide">
      <div className="workspace-panel-head">
        <h2>Products</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Add Product
        </button>
      </div>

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
                <td>
                  <span className={`status-badge status-${product.status}`}>
                    {product.status}
                  </span>
                </td>
                <td>{product.stock}</td>
                <td>₱{product.basePrice.toLocaleString()}</td>
                <td>
                  <div className="workspace-row-actions">
                    <button
                      className="btn btn-ghost"
                      onClick={() => handleEdit(product)}
                    >
                      Edit
                    </button>
                    <button className="btn btn-ghost btn-danger">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
