import { Link } from "@inertiajs/react";

export default function SellerNavbarActions() {
  return (
    <div className="storefront-right seller-nav-actions">
      <Link href="/" className="btn btn-ghost">
        Back to Landing
      </Link>
      <Link href="/logout" method="post" as="button" className="btn btn-primary">
        Logout
      </Link>
    </div>
  );
}
