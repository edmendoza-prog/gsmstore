import { router } from "@inertiajs/react";
import { FormEvent } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";

type PaymentItem = {
  id: number;
  orderId: number;
  buyerName: string;
  orderTotal: number;
  orderStatus: string;
  method: string;
  status: string;
  paidAt: string | null;
};

type PaymentsProps = {
  payments: PaymentItem[];
  methodOptions: string[];
  statusOptions: string[];
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function Payments({ payments, methodOptions, statusOptions }: PaymentsProps) {
  const submit = (event: FormEvent<HTMLFormElement>, paymentId: number) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    router.put(route("admin.modules.payments.update", { payment: paymentId }), {
      method: formData.get("method")?.toString() ?? "cash",
      status: formData.get("status")?.toString() ?? "pending",
      paid_at: formData.get("paid_at")?.toString() || null,
    });
  };

  return (
    <ModuleLayout
      title="Manage Payments"
      subtitle="Update payment methods and status to keep order settlement accurate."
      activeModule="payments"
    >
      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head"><h2>Payments</h2></div>
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Payment</th>
                <th>Order</th>
                <th>Buyer</th>
                <th>Total</th>
                <th>Order Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>#{payment.id}</td>
                  <td>#{payment.orderId}</td>
                  <td>{payment.buyerName}</td>
                  <td>{currency.format(payment.orderTotal)}</td>
                  <td>{payment.orderStatus}</td>
                  <td>
                    <form className="workspace-row-actions" onSubmit={(event) => submit(event, payment.id)}>
                      <select name="method" defaultValue={payment.method}>
                        {methodOptions.map((method) => <option key={method} value={method}>{method}</option>)}
                      </select>
                      <select name="status" defaultValue={payment.status}>
                        {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                      <input name="paid_at" type="datetime-local" defaultValue={payment.paidAt ?? ""} />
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
