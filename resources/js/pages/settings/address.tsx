import { Head, Link, router } from "@inertiajs/react";
import { FormEvent, useMemo, useState } from "react";
import BuyerHeader from "@/components/BuyerHeader";

type ProfileData = {
  full_name: string;
  email: string;
  phone_number: string;
};

type AddressData = {
  full_name: string;
  phone_number: string;
  province: string;
  city: string;
  barangay: string;
  street_address: string;
  postal_code: string;
};

type AddressBookEntry = {
  id: number;
  recipientName: string;
  phoneNumber: string;
  addressLine: string;
  postalCode: string;
  isDefault: boolean;
};

type AddressPageProps = {
  status?: string | null;
  profile: ProfileData;
  address: AddressData;
  addressBook: AddressBookEntry[];
};

type AddressErrors = Partial<Record<keyof AddressData, string>>;

export default function SettingsAddress({ status, profile, address, addressBook }: AddressPageProps) {
  const [fullName, setFullName] = useState(address.full_name || profile.full_name || "");
  const [phoneNumber, setPhoneNumber] = useState(address.phone_number || profile.phone_number || "");
  const [province, setProvince] = useState(address.province || "");
  const [city, setCity] = useState(address.city || "");
  const [barangay, setBarangay] = useState(address.barangay || "");
  const [streetAddress, setStreetAddress] = useState(address.street_address || "");
  const [postalCode, setPostalCode] = useState(address.postal_code || "");
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<AddressErrors>({});

  const displayInitials = useMemo(() => {
    return profile.full_name
      .split(" ")
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";
  }, [profile.full_name]);

  const addressLine = [streetAddress, barangay, city, province].filter(Boolean).join(", ");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProcessing(true);
    setErrors({});

    const formData = new FormData();
    formData.append("_method", "patch");
    formData.append("full_name", fullName);
    formData.append("phone_number", phoneNumber);
    formData.append("province", province);
    formData.append("city", city);
    formData.append("barangay", barangay);
    formData.append("street_address", streetAddress);
    formData.append("postal_code", postalCode);

    router.post("/settings/address", formData, {
      forceFormData: true,
      preserveScroll: true,
      onFinish: () => setProcessing(false),
      onError: (validationErrors) => setErrors(validationErrors as AddressErrors),
    });
  };

  return (
    <div className="landing-page">
      <Head title="Address Book" />
      <BuyerHeader active="address" ariaLabel="Account navigation" />

      <main className="page account-page">
        <div className="workspace-shell account-shell">
          <aside className="account-sidebar">
            <div className="account-sidebar-card">
              <div className="account-avatar" aria-hidden="true">
                {displayInitials}
              </div>
              <div>
                <p className="dashboard-kicker">ACCOUNT</p>
                <h2>{profile.full_name || "My profile"}</h2>
                <p className="account-sidebar-subtitle">{profile.email}</p>
              </div>
            </div>

            <nav className="account-sidebar-nav" aria-label="Account sections">
              <Link href="/settings/profile" className="account-sidebar-link">
                My Profile
              </Link>
              <Link href="/settings/address" className="account-sidebar-link active">
                Address Book
              </Link>
              <Link href="/settings/password" className="account-sidebar-link">
                Change Password
              </Link>
              <Link href="/buyer/orders" className="account-sidebar-link">
                My Orders
              </Link>
            </nav>
          </aside>

          <section className="workspace-card profile-shell account-content">
            <header className="buyer-header account-header">
              <div>
                <p className="dashboard-kicker">ADDRESS BOOK</p>
                <h1>Shipping Address</h1>
                <p className="dashboard-copy">Manage the delivery location used at checkout.</p>
              </div>
            </header>

            {status ? <p className="detail-action-message">{status}</p> : null}

            <section className="profile-summary-grid" aria-label="Address summary">
              <article className="profile-summary-card">
                <span>Recipient</span>
                <strong>{fullName || "Not set"}</strong>
              </article>
              <article className="profile-summary-card">
                <span>Phone Number</span>
                <strong>{phoneNumber || "Not set"}</strong>
              </article>
              <article className="profile-summary-card profile-summary-wide">
                <span>Address</span>
                <strong>{addressLine || "No address saved yet."}</strong>
              </article>
            </section>

            <article className="profile-card profile-card-soft">
              <div className="profile-card-head profile-card-head-row">
                <div>
                  <h2>Address Book</h2>
                  <p>Manage your delivery destination and shipping contact.</p>
                </div>
                <button type="button" className="btn btn-ghost profile-inline-action" disabled>
                  + Add New Address
                </button>
              </div>

              <div className="address-book-table-wrap">
                <table className="address-book-table">
                  <thead>
                    <tr>
                      <th>Full Name</th>
                      <th>Address</th>
                      <th>Postcode</th>
                      <th>Phone Number</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {addressBook.length > 0 ? (
                      addressBook.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.recipientName}</strong>
                            {item.isDefault ? <span className="address-badge">Default</span> : null}
                          </td>
                          <td>{item.addressLine}</td>
                          <td>{item.postalCode || "-"}</td>
                          <td>{item.phoneNumber || "-"}</td>
                          <td>
                            <button type="button" className="address-link" disabled>
                              EDIT
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="address-empty-state">
                          No saved address yet. Fill in the address form below and save it.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </article>

            <form className="profile-form-grid" onSubmit={submit} encType="multipart/form-data">
              <article className="profile-card profile-card-soft">
                <div className="profile-card-head">
                  <h2>Edit Address</h2>
                  <p>Use a FormData submit so the address update matches the account edit flow.</p>
                </div>

                <div className="profile-form-grid-inner address-grid">
                  <label>
                    <span>Recipient full name</span>
                    <input type="text" value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
                    {errors.full_name ? <small>{errors.full_name}</small> : null}
                  </label>

                  <label>
                    <span>Recipient phone number</span>
                    <input type="text" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} autoComplete="tel" />
                    {errors.phone_number ? <small>{errors.phone_number}</small> : null}
                  </label>

                  <label>
                    <span>Province</span>
                    <input type="text" value={province} onChange={(event) => setProvince(event.target.value)} />
                    {errors.province ? <small>{errors.province}</small> : null}
                  </label>

                  <label>
                    <span>City</span>
                    <input type="text" value={city} onChange={(event) => setCity(event.target.value)} />
                    {errors.city ? <small>{errors.city}</small> : null}
                  </label>

                  <label>
                    <span>Barangay</span>
                    <input type="text" value={barangay} onChange={(event) => setBarangay(event.target.value)} />
                    {errors.barangay ? <small>{errors.barangay}</small> : null}
                  </label>

                  <label>
                    <span>Street address</span>
                    <input type="text" value={streetAddress} onChange={(event) => setStreetAddress(event.target.value)} />
                    {errors.street_address ? <small>{errors.street_address}</small> : null}
                  </label>

                  <label>
                    <span>Postal code</span>
                    <input type="text" value={postalCode} onChange={(event) => setPostalCode(event.target.value)} />
                    {errors.postal_code ? <small>{errors.postal_code}</small> : null}
                  </label>
                </div>
              </article>

              <div className="profile-actions profile-actions-row">
                <Link href="/settings/profile" className="btn btn-ghost">
                  Go to My Profile
                </Link>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  Save Address
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
