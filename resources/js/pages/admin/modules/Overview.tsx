import ModuleLayout from "./ModuleLayout";

type OverviewProps = {
  stats: {
    products: number;
    brands: number;
    categories: number;
    variants: number;
    totalStock: number;
    orders: number;
    payments: number;
    shipments: number;
    reviews: number;
  };
  recentOrders: Array<{
    id: number;
    buyer: string;
    status: string;
    total: number;
    createdAt: string | null;
  }>;
  recentProducts: Array<{
    id: number;
    name: string;
    brand: string;
    category: string;
    status: string;
    basePrice: number;
  }>;
  lowStockVariants: Array<{
    id: number;
    productName: string;
    label: string;
    stock: number;
  }>;
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function Overview({ stats, recentOrders, recentProducts, lowStockVariants }: OverviewProps) {
  return (
    <ModuleLayout
      title="Dashboard Overview"
      subtitle="Monitor every module in one place, then jump directly into detailed management screens."
      activeModule="overview"
    >
      <section className="workspace-stat-grid" aria-label="Admin metrics">
        <article className="workspace-stat-tile"><span>Products</span><strong>{stats.products}</strong></article>
        <article className="workspace-stat-tile"><span>Brands</span><strong>{stats.brands}</strong></article>
        <article className="workspace-stat-tile"><span>Categories</span><strong>{stats.categories}</strong></article>
        <article className="workspace-stat-tile"><span>Variants</span><strong>{stats.variants}</strong></article>
        <article className="workspace-stat-tile"><span>Total Stock</span><strong>{stats.totalStock}</strong></article>
        <article className="workspace-stat-tile"><span>Orders</span><strong>{stats.orders}</strong></article>
        <article className="workspace-stat-tile"><span>Payments</span><strong>{stats.payments}</strong></article>
        <article className="workspace-stat-tile"><span>Shipments</span><strong>{stats.shipments}</strong></article>
        <article className="workspace-stat-tile"><span>Reviews</span><strong>{stats.reviews}</strong></article>
      </section>

      <section className="workspace-grid">
        <article className="workspace-panel">
          <div className="workspace-panel-head"><h2>Recent Orders</h2></div>
          <div className="workspace-table">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Buyer</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.buyer}</td>
                    <td>{order.status}</td>
                    <td>{currency.format(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="workspace-panel">
          <div className="workspace-panel-head"><h2>Low Stock Alerts</h2></div>
          <div className="workspace-table">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Variant</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStockVariants.length === 0 && (
                  <tr><td colSpan={3}>No low-stock variants.</td></tr>
                )}
                {lowStockVariants.map((variant) => (
                  <tr key={variant.id}>
                    <td>{variant.productName}</td>
                    <td>{variant.label}</td>
                    <td>{variant.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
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
                <th>Status</th>
                <th>Base Price</th>
              </tr>
            </thead>
            <tbody>
              {recentProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.brand}</td>
                  <td>{product.category}</td>
                  <td>{product.status}</td>
                  <td>{currency.format(product.basePrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </ModuleLayout>
  );
}
