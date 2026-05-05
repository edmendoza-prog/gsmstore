import SellerNavbarActions from "@/components/seller/navbar/SellerNavbarActions";
import SellerNavbarBrand from "@/components/seller/navbar/SellerNavbarBrand";
import SellerNavbarLinks from "@/components/seller/navbar/SellerNavbarLinks";

type SellerNavbarProps = {
  shopName: string;
};

export default function SellerNavbar({ shopName }: SellerNavbarProps) {
  return (
    <header className="topbar seller-topbar">
      <nav className="storefront-nav" aria-label="Seller navigation">
        <div className="storefront-left seller-nav-left">
          <SellerNavbarBrand shopName={shopName} />
          <SellerNavbarLinks />
        </div>
        <SellerNavbarActions />
      </nav>
    </header>
  );
}
