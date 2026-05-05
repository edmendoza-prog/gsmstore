import { Head, Link, useForm } from "@inertiajs/react";
import { FormEvent, useMemo, useState } from "react";
import BuyerHeader from "@/components/BuyerHeader";

type CheckoutItem = {
  productName: string;
  brandName: string;
  productSlug: string;
  variantLabel: string;
  imageUrl: string;
  quantity: number;
  stock: number;
  unitPrice: number;
  subTotal: number;
  shippingFee: number;
  voucherDiscount: number;
  total: number;
};

type ContactInfo = {
  fullName: string;
  phoneNumber: string;
  address: string;
};

type PaymentMethod = {
  value: string;
  label: string;
  description: string;
};

type CheckoutProps = {
  checkout: CheckoutItem;
  contact: ContactInfo;
  paymentMethods: PaymentMethod[];
  status?: string | null;
};

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export default function Checkout({ checkout, contact, paymentMethods, status }: CheckoutProps) {
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState("");
  const [voucherHint, setVoucherHint] = useState("");

  const { data, setData, post, processing, errors } = useForm<{
    payment_method: string;
    voucher_code: string;
  }>({
    payment_method: paymentMethods[0]?.value ?? "cash_on_delivery",
    voucher_code: "",
  });

  const voucherPreview = useMemo(() => {
    return appliedVoucher.toUpperCase() === "LESS5" ? 5 : 0;
  }, [appliedVoucher]);

  const computedTotal = useMemo(() => {
    return Math.max(0, checkout.subTotal + checkout.shippingFee - voucherPreview);
  }, [checkout.shippingFee, checkout.subTotal, voucherPreview]);

  const applyVoucher = () => {
    const code = voucherInput.trim().toUpperCase();
    setAppliedVoucher(code);
    setData("voucher_code", code);

    if (code === "") {
      setVoucherHint("Voucher removed.");
      return;
    }

    setVoucherHint(code === "LESS5" ? "Voucher applied: -P5" : "Voucher code is not available.");
  };

  const placeOrder = (event: FormEvent) => {
    event.preventDefault();

    post("/buyer/checkout/place-order", {
      preserveScroll: true,
    });
  };

  return (
    <div className="landing-page">
      <Head title="Checkout" />
      <BuyerHeader active="checkout" />

      <main className="page">
        <div className="workspace-shell">
          <section className="workspace-card buyer-checkout-shell">
            <header className="buyer-header">
              <div>
                <p className="dashboard-kicker">FINAL STEP</p>
                <h1>Review and Place Your Order</h1>
                <p className="dashboard-copy">Confirm your shipping details and payment option before placing the order.</p>
              </div>

              <div className="dashboard-actions">
                <Link href={`/buyer/products/${checkout.productSlug}`} className="btn btn-ghost">Back to Product</Link>
              </div>
            </header>

            {status ? <p className="detail-action-message">{status}</p> : null}

            <form className="buyer-checkout-grid" onSubmit={placeOrder}>
              <section className="buyer-checkout-main">
                <article className="buyer-checkout-card">
                  <div className="buyer-checkout-card-head">
                    <h2>Shipping Address</h2>
                  </div>
                  <p className="buyer-checkout-contact-row">
                    <strong>{contact.fullName || "Buyer"}</strong>
                    <span>{contact.phoneNumber || "No phone number"}</span>
                  </p>
                  <p className="buyer-checkout-address">{contact.address || "No address set yet. Update your profile address before placing an order."}</p>
                </article>

                <article className="buyer-checkout-card">
                  <div className="buyer-checkout-card-head">
                    <h2>Order Item</h2>
                    <span className="buyer-stock-pill in">{checkout.stock} in stock</span>
                  </div>

                  <div className="buyer-checkout-product-row">
                    <img src={checkout.imageUrl} alt={checkout.productName} />
                    <div>
                      <p className="buyer-product-brand">{checkout.brandName}</p>
                      <h3>{checkout.productName}</h3>
                      <p className="buyer-cart-meta">{checkout.variantLabel}</p>
                    </div>
                    <div className="buyer-checkout-prices">
                      <span>{currency.format(checkout.unitPrice)}</span>
                      <strong>Qty: {checkout.quantity}</strong>
                    </div>
                  </div>
                </article>

                <article className="buyer-checkout-card">
                  <div className="buyer-checkout-card-head">
                    <h2>Delivery Option</h2>
                  </div>
                  <label className="buyer-delivery-choice">
                    <input type="radio" checked readOnly />
                    <span>
                      <strong>Standard Delivery</strong>
                      <small>Estimated 3-5 business days</small>
                    </span>
                    <strong>{currency.format(checkout.shippingFee)}</strong>
                  </label>
                </article>
              </section>

              <aside className="buyer-checkout-side">
                <article className="buyer-checkout-card">
                  <h2>Select payment method</h2>
                  <div className="buyer-payment-list">
                    {paymentMethods.map((method) => (
                      <label key={method.value} className={`buyer-payment-option ${data.payment_method === method.value ? "active" : ""}`}>
                        <input
                          type="radio"
                          name="payment_method"
                          value={method.value}
                          checked={data.payment_method === method.value}
                          onChange={(event) => setData("payment_method", event.target.value)}
                        />
                        <span>
                          <strong>{method.label}</strong>
                          <small>{method.description}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                  {errors.payment_method ? <p className="detail-action-message">{errors.payment_method}</p> : null}
                </article>

                <article className="buyer-checkout-card">
                  <h2>Voucher</h2>
                  <div className="buyer-voucher-row">
                    <input
                      type="text"
                      value={voucherInput}
                      onChange={(event) => setVoucherInput(event.target.value)}
                      placeholder="Enter voucher code"
                    />
                    <button type="button" className="btn btn-ghost" onClick={applyVoucher}>Apply</button>
                  </div>
                  {voucherHint ? <p className="buyer-voucher-hint">{voucherHint}</p> : null}
                </article>

                <article className="buyer-checkout-card">
                  <h2>Order Detail</h2>
                  <dl className="buyer-checkout-summary">
                    <div>
                      <dt>Subtotal</dt>
                      <dd>{currency.format(checkout.subTotal)}</dd>
                    </div>
                    <div>
                      <dt>Shipping Fee</dt>
                      <dd>{currency.format(checkout.shippingFee)}</dd>
                    </div>
                    <div>
                      <dt>Voucher</dt>
                      <dd>-{currency.format(voucherPreview)}</dd>
                    </div>
                    <div className="total">
                      <dt>Total</dt>
                      <dd>{currency.format(computedTotal)}</dd>
                    </div>
                  </dl>

                  {errors.voucher_code ? <p className="detail-action-message">{errors.voucher_code}</p> : null}

                  <button type="submit" className="btn detail-buy-btn buyer-place-btn" disabled={processing || checkout.stock <= 0}>
                    Place Order Now
                  </button>
                </article>
              </aside>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
