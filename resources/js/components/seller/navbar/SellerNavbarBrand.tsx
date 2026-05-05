type SellerNavbarBrandProps = {
  shopName: string;
};

export default function SellerNavbarBrand({ shopName }: SellerNavbarBrandProps) {
  return (
    <div className="seller-brand-block">
      <h1 className="storefront-logo">GSM STORE</h1>
      <span className="seller-shop-name">{shopName}</span>
    </div>
  );
}
