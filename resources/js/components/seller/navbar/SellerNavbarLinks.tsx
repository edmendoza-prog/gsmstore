import { Link } from "@inertiajs/react";
import { route } from "ziggy-js";

export default function SellerNavbarLinks() {
  return (
    <div className="seller-inline-links">
      <Link href={route("seller.dashboard")} className="seller-inline-link seller-inline-link-active">
        Dashboard
      </Link>
      <a href="#add-product" className="seller-inline-link">
        Add Product
      </a>
      <a href="#your-products" className="seller-inline-link">
        Your Products
      </a>
    </div>
  );
}
