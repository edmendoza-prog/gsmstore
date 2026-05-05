import { Head, Link } from "@inertiajs/react";
import { route } from "ziggy-js";
import { useMemo, useState } from "react";

type PosProduct = {
  id: number;
  name: string;
  price: number;
  stock: number;
};

type PosProps = {
  products: PosProduct[];
};

type CartLine = {
  productId: number;
  name: string;
  price: number;
  quantity: number;
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function PosPage({ products }: PosProps) {
  const [cart, setCart] = useState<CartLine[]>([]);

  const addToCart = (product: PosProduct) => {
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id);

      if (existing) {
        return current.map((line) =>
          line.productId === product.id
            ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
            : line
        );
      }

      return [
        ...current,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: Math.min(1, product.stock),
        },
      ];
    });
  };

  const updateQuantity = (productId: number, quantity: number) => {
    setCart((current) =>
      current
        .map((line) => (line.productId === productId ? { ...line, quantity: Math.max(0, quantity) } : line))
        .filter((line) => line.quantity > 0)
    );
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.price * line.quantity, 0),
    [cart]
  );
  const serviceFee = subtotal > 0 ? Math.round(subtotal * 0.01) : 0;
  const total = subtotal + serviceFee;

  return (
    <div className="workspace-shell">
      <Head title="POS" />

      <main className="workspace-card admin-module-card">
        <header className="workspace-header">
          <div>
            <p className="dashboard-kicker">SELLER / ADMIN WORKSPACE</p>
            <h1>Point of Sale</h1>
            <p className="dashboard-copy">Build a quick in-store order from your active catalog.</p>
          </div>

          <div className="dashboard-actions">
            <Link href={route("admin.dashboard")} className="btn btn-ghost">Back to Dashboard</Link>
            <Link href="/logout" method="post" as="button" className="btn btn-primary">Logout</Link>
          </div>
        </header>

        <section className="workspace-grid">
          <article className="workspace-panel">
            <div className="workspace-panel-head"><h2>Available Products</h2></div>
            <div className="workspace-table">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{currency.format(product.price)}</td>
                      <td>{product.stock}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => addToCart(product)}
                          disabled={product.stock <= 0}
                        >
                          Add
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="workspace-panel">
            <div className="workspace-panel-head"><h2>Current Ticket</h2></div>
            <div className="workspace-table">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.length === 0 && (
                    <tr>
                      <td colSpan={4}>No items yet.</td>
                    </tr>
                  )}
                  {cart.map((line) => (
                    <tr key={line.productId}>
                      <td>{line.name}</td>
                      <td>
                        <input
                          type="number"
                          min={0}
                          value={line.quantity}
                          onChange={(event) => updateQuantity(line.productId, Number(event.target.value))}
                        />
                      </td>
                      <td>{currency.format(line.price)}</td>
                      <td>{currency.format(line.price * line.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="workspace-stat-grid" style={{ marginTop: "1rem" }}>
              <article className="workspace-stat-tile"><span>Subtotal</span><strong>{currency.format(subtotal)}</strong></article>
              <article className="workspace-stat-tile"><span>Service Fee</span><strong>{currency.format(serviceFee)}</strong></article>
              <article className="workspace-stat-tile"><span>Total</span><strong>{currency.format(total)}</strong></article>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
