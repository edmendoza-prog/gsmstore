import { router } from "@inertiajs/react";
import { FormEvent } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";

type StockVariant = {
  id: number;
  productName: string;
  variantLabel: string;
  stockQuantity: number;
};

type StockProps = {
  variants: StockVariant[];
};

export default function Stock({ variants }: StockProps) {
  const submit = (event: FormEvent<HTMLFormElement>, id: number) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const stockQuantity = formData.get("stock_quantity")?.toString() ?? "0";

    router.put(route("admin.modules.stock.update", { variant: id }), {
      stock_quantity: stockQuantity,
    });
  };

  return (
    <ModuleLayout
      title="Manage Stock Quantity"
      subtitle="Adjust inventory quickly for each variant to keep availability accurate."
      activeModule="stock"
    >
      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head"><h2>Variant Inventory</h2></div>
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant</th>
                <th>Current Stock</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <tr key={variant.id}>
                  <td>{variant.productName}</td>
                  <td>{variant.variantLabel}</td>
                  <td>{variant.stockQuantity}</td>
                  <td>
                    <form className="workspace-row-actions" onSubmit={(event) => submit(event, variant.id)}>
                      <input name="stock_quantity" type="number" min="0" defaultValue={variant.stockQuantity} />
                      <button className="btn btn-ghost">Save</button>
                    </form>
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
