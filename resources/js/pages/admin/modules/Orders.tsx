import { router } from "@inertiajs/react";
import { FormEvent } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";

type OrderLine = {
  id: number;
  productName: string;
  quantity: number;
  price: number;
};

type OrderItem = {
  id: number;
  buyerName: string;
  totalAmount: number;
  orderStatus: string;
  createdAt: string | null;
  lineCount: number;
  items: OrderLine[];
};

type OrdersProps = {
  orders: OrderItem[];
  statusOptions: string[];
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function Orders({ orders, statusOptions }: OrdersProps) {
  const submit = (event: FormEvent<HTMLFormElement>, orderId: number) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    router.put(route("admin.modules.orders.update", { order: orderId }), {
      order_status: formData.get("order_status")?.toString() ?? "pending",
    });
  };

  return (
    <ModuleLayout
      title="Manage Orders"
      subtitle="Track every order lifecycle and move statuses through fulfillment."
      activeModule="orders"
    >
      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head"><h2>Orders</h2></div>
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Buyer</th>
                <th>Lines</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.buyerName}</td>
                  <td>{order.lineCount}</td>
                  <td>{currency.format(order.totalAmount)}</td>
                  <td>{order.orderStatus}</td>
                  <td>
                    <form className="workspace-row-actions" onSubmit={(event) => submit(event, order.id)}>
                      <select name="order_status" defaultValue={order.orderStatus}>
                        {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                      <button className="btn btn-ghost">Save</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head"><h2>Order Items Preview</h2></div>
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {orders.flatMap((order) =>
                order.items.map((item) => (
                  <tr key={`${order.id}-${item.id}`}>
                    <td>#{order.id}</td>
                    <td>{item.productName}</td>
                    <td>{item.quantity}</td>
                    <td>{currency.format(item.price)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </ModuleLayout>
  );
}
