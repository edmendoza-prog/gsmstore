import { Head, Link } from "@inertiajs/react";
import { PropsWithChildren } from "react";
import { route } from "ziggy-js";

type AdminModuleKey =
  | "overview"
  | "brands"
  | "categories"
  | "products"
  | "variants"
  | "stock"
  | "orders"
  | "payments"
  | "shipments"
  | "reviews";

type ModuleLayoutProps = PropsWithChildren<{
  title: string;
  subtitle: string;
  activeModule: AdminModuleKey;
}>;

const modules: Array<{ key: AdminModuleKey; label: string; routeName: string }> = [
  { key: "overview", label: "Overview", routeName: "admin.modules.overview" },
  { key: "brands", label: "Manage Brands", routeName: "admin.modules.brands.index" },
  { key: "categories", label: "Manage Categories", routeName: "admin.modules.categories.index" },
  { key: "products", label: "Manage Products", routeName: "admin.modules.products.index" },
  { key: "variants", label: "Manage Product Variants", routeName: "admin.modules.variants.index" },
  { key: "stock", label: "Manage Stock Quantity", routeName: "admin.modules.stock.index" },
  { key: "orders", label: "Manage Orders", routeName: "admin.modules.orders.index" },
  { key: "payments", label: "Manage Payments", routeName: "admin.modules.payments.index" },
  { key: "shipments", label: "Manage Shipments", routeName: "admin.modules.shipments.index" },
  { key: "reviews", label: "Manage Customer Reviews", routeName: "admin.modules.reviews.index" },
];

export default function ModuleLayout({ title, subtitle, activeModule, children }: ModuleLayoutProps) {
  return (
    <div className="workspace-shell">
      <Head title={title} />

      <main className="workspace-card admin-module-card admin-module-shell">
        <aside className="admin-module-sidebar">
          <div>
            <p className="dashboard-kicker">ADMIN COMMAND CENTER</p>
            <h2 className="admin-module-sidebar-title">Navigation</h2>
          </div>

          <nav className="admin-module-nav" aria-label="Admin modules">
            {modules.map((module) => (
              <Link
                key={module.key}
                href={route(module.routeName)}
                className={`admin-module-link ${activeModule === module.key ? "active" : ""}`}
              >
                {module.label}
              </Link>
            ))}
          </nav>

          <div className="admin-module-sidebar-actions">
            <Link href={route("admin.pos")} className="btn btn-ghost">Open POS</Link>
            <Link href="/" className="btn btn-ghost">Landing</Link>
            <Link href="/logout" method="post" as="button" className="btn btn-primary">Logout</Link>
          </div>
        </aside>

        <section className="admin-module-main">
          <header className="workspace-header">
            <div>
              <h1>{title}</h1>
              <p className="dashboard-copy">{subtitle}</p>
            </div>
          </header>

          {children}
        </section>
      </main>
    </div>
  );
}
