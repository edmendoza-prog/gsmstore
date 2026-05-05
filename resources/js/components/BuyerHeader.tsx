import { Link, router, usePage } from "@inertiajs/react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { route } from "ziggy-js";

type BuyerHeaderProps = {
  active?: "dashboard" | "orders" | "cart" | "checkout" | "profile" | "address" | null;
  ariaLabel?: string;
  searchQuery?: string;
};

type ShipmentNotificationItem = {
  shipmentId: number;
  orderId: number;
  trackingNumber: string;
  status: string;
  message: string;
};

type BuyerHeaderPageProps = {
  buyerShipmentNotifications?: {
    items: ShipmentNotificationItem[];
    unreadCount: number;
  };
};

export default function BuyerHeader({ active = null, ariaLabel = "Buyer storefront navigation", searchQuery = "" }: BuyerHeaderProps) {
  const { props } = usePage<BuyerHeaderPageProps>();
  const [search, setSearch] = useState(searchQuery);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationRootRef = useRef<HTMLDivElement | null>(null);

  const shipmentNotifications = props.buyerShipmentNotifications ?? { items: [], unreadCount: 0 };

  const navLinkClass = (name: NonNullable<BuyerHeaderProps["active"]>) =>
    active === name ? "buyer-header-link buyer-nav-active" : "buyer-header-link";

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (notificationRootRef.current === null) {
        return;
      }

      const target = event.target;

      if (target instanceof Node && !notificationRootRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const onSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = search.trim();

    router.get(route("buyer.dashboard"), trimmed.length > 0 ? { q: trimmed } : {}, {
      preserveState: false,
      replace: true,
    });
  };

  return (
    <header className="topbar">
      <nav className="storefront-nav" aria-label={ariaLabel}>
        <div className="storefront-left">
          <h1 className="storefront-logo">Phonic STORE</h1>
          <Link href="/buyer/dashboard" className={navLinkClass("dashboard")}>
            Shop
          </Link>
          <Link href="/buyer/orders" className={navLinkClass("orders")}>
            Orders
          </Link>
        </div>

        <div className="storefront-center">
          <form className="buyer-header-search" onSubmit={onSearchSubmit} role="search" aria-label="Search products">
            <input
              type="search"
              name="q"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search phones, brands, categories"
            />
            <button type="submit">Search</button>
          </form>
        </div>

        <div className="storefront-right">
          <div className="buyer-notification-shell" ref={notificationRootRef}>
            <button
              type="button"
              className="icon-action"
              aria-label={`Shipment notifications (${shipmentNotifications.unreadCount} unread)`}
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((current) => !current)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M9 18h6" />
                <path d="M5 18h14l-1.4-1.7a2.2 2.2 0 0 1-.5-1.4V11a5.1 5.1 0 0 0-10.2 0v3.9a2.2 2.2 0 0 1-.5 1.4L5 18Z" />
                <path d="M10.8 20a1.7 1.7 0 0 0 2.4 0" />
              </svg>
              {shipmentNotifications.unreadCount > 0 && (
                <span className="icon-action-badge" aria-hidden="true">
                  {shipmentNotifications.unreadCount > 9 ? "9+" : shipmentNotifications.unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="buyer-notification-popover" role="dialog" aria-label="Shipment notifications">
                <div className="buyer-notification-header">
                  <strong>Shipment Updates</strong>
                  <span>{shipmentNotifications.unreadCount} unread</span>
                </div>

                {shipmentNotifications.items.length === 0 ? (
                  <p className="buyer-notification-empty">No shipment updates yet.</p>
                ) : (
                  <ul className="buyer-notification-list">
                    {shipmentNotifications.items.map((item) => (
                      <li key={item.shipmentId}>
                        <Link
                          href="/buyer/orders"
                          className="buyer-notification-link"
                          onClick={() => setNotificationsOpen(false)}
                        >
                          <div className="buyer-notification-meta">
                            <strong>Order #{item.orderId}</strong>
                            <span>{item.status.replaceAll("_", " ")}</span>
                          </div>
                          <p>{item.message}</p>
                          <small>Tracking #{item.trackingNumber}</small>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <Link href="/buyer/cart" className="icon-action" aria-label="Cart">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 7H7" />
              <circle cx="10" cy="19" r="1.6" />
              <circle cx="17" cy="19" r="1.6" />
            </svg>
          </Link>
          <Link href="/settings/profile" className="icon-action" aria-label="My account">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="12" cy="8" r="3.6" />
              <path d="M4 20a8 8 0 0 1 16 0" />
            </svg>
          </Link>
          <Link href="/logout" method="post" as="button" className="btn btn-primary">
            Logout
          </Link>
        </div>
      </nav>
    </header>
  );
}