import { router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";
import FloatingFormEdit from "./FloatingFormEdit";

type ProductOption = { id: number; name: string };

type VariantItem = {
  id: number;
  productId: number;
  productName: string;
  ram: string | null;
  storage: string | null;
  color: string | null;
  price: number;
  stockQuantity: number;
  label: string;
};

type VariantsProps = {
  products: ProductOption[];
  variants: VariantItem[];
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function Variants({ products, variants }: VariantsProps) {
  const { errors: pageErrors } = usePage<{ errors: Record<string, string> }>().props;
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingVariant, setEditingVariant] = useState<VariantItem | null>(null);

  const startEdit = (variant: VariantItem) => {
    setEditingVariant(variant);
    setEditingId(variant.id);
  };

  const startCreate = () => {
    setEditingVariant({
      id: 0,
      productId: products[0]?.id ?? 0,
      productName: products[0]?.name ?? "",
      ram: "",
      storage: "",
      color: "",
      price: 0,
      stockQuantity: 0,
      label: "",
    });
    setEditingId(-1);
  };

  const closeFloatingForm = () => {
    setEditingId(null);
    setEditingVariant(null);
  };

  if (editingId && editingVariant) {
    const isNewVariant = editingId === -1;

    return (
      <FloatingFormEdit
        title="Manage Product Variants"
        subtitle="Add variant combinations and tune per-variant pricing and stock."
        activeModule="variants"
        backLink={route("admin.modules.variants.index")}
        formTitle={isNewVariant ? "Add Variant" : `Edit Variant: ${editingVariant.label || editingVariant.productName}`}
        isEditing={!isNewVariant}
        formFields={[
          {
            name: "product_id",
            label: "Product",
            type: "select",
            required: true,
            value: editingVariant.productId,
            options: products,
          },
          {
            name: "ram",
            label: "RAM",
            type: "text",
            placeholder: "12 GB",
            value: editingVariant.ram ?? "",
          },
          {
            name: "storage",
            label: "Storage",
            type: "text",
            placeholder: "256 GB",
            value: editingVariant.storage ?? "",
          },
          {
            name: "color",
            label: "Color",
            type: "text",
            placeholder: "Titan Gray",
            value: editingVariant.color ?? "",
          },
          {
            name: "price",
            label: "Price",
            type: "number",
            required: true,
            value: editingVariant.price,
          },
          {
            name: "stock_quantity",
            label: "Stock Quantity",
            type: "number",
            required: true,
            value: editingVariant.stockQuantity,
          },
        ]}
        submitUrl={
          isNewVariant
            ? route("admin.modules.variants.store")
            : route("admin.modules.variants.update", { variant: editingId })
        }
        submitText={isNewVariant ? "Create Variant" : "Save Variant"}
        onCancel={closeFloatingForm}
      />
    );
  }

  return (
    <ModuleLayout
      title="Manage Product Variants"
      subtitle="Add variant combinations and tune per-variant pricing and stock."
      activeModule="variants"
    >
      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head">
          <h2>Variants</h2>
          <button type="button" className="btn btn-primary" onClick={startCreate}>Add Variant</button>
        </div>
        {pageErrors.variant ? <p className="detail-action-message">{pageErrors.variant}</p> : null}
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <tr key={variant.id}>
                  <td>{variant.productName}</td>
                  <td>{variant.label}</td>
                  <td>{currency.format(variant.price)}</td>
                  <td>{variant.stockQuantity}</td>
                  <td>
                    <div className="workspace-row-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => startEdit(variant)}>Edit</button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => router.delete(route("admin.modules.variants.destroy", { variant: variant.id }), { preserveScroll: true })}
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
