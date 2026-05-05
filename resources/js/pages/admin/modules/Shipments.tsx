import { router } from "@inertiajs/react";
import { FormEvent } from "react";
import { route } from "ziggy-js";
import ModuleLayout from "./ModuleLayout";

type ShipmentItem = {
  id: number;
  orderId: number;
  buyerName: string;
  orderTotal: number;
  orderStatus: string;
  trackingNumber: string;
  status: string;
};

type ShipmentsProps = {
  shipments: ShipmentItem[];
  statusOptions: string[];
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function Shipments({ shipments, statusOptions }: ShipmentsProps) {
  const submit = (event: FormEvent<HTMLFormElement>, shipmentId: number) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    router.put(route("admin.modules.shipments.update", { shipment: shipmentId }), {
      tracking_number: formData.get("tracking_number")?.toString() ?? "",
      status: formData.get("status")?.toString() ?? "preparing",
    });
  };

  return (
    <ModuleLayout
      title="Manage Shipments"
      subtitle="Keep fulfillment progress and tracking details aligned with each order."
      activeModule="shipments"
    >
      <section className="workspace-panel workspace-panel-wide">
        <div className="workspace-panel-head"><h2>Shipments</h2></div>
        <div className="workspace-table">
          <table>
            <thead>
              <tr>
                <th>Shipment</th>
                <th>Order</th>
                <th>Buyer</th>
                <th>Total</th>
                <th>Order Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((shipment) => (
                <tr key={shipment.id}>
                  <td>#{shipment.id}</td>
                  <td>#{shipment.orderId}</td>
                  <td>{shipment.buyerName}</td>
                  <td>{currency.format(shipment.orderTotal)}</td>
                  <td>{shipment.orderStatus}</td>
                  <td>
                    <form className="workspace-row-actions" onSubmit={(event) => submit(event, shipment.id)}>
                      <input
                        name="tracking_number"
                        defaultValue={shipment.trackingNumber}
                        placeholder="Tracking number"
                      />
                      <select name="status" defaultValue={shipment.status}>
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
    </ModuleLayout>
  );
}
