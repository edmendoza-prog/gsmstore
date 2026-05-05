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

type ProfilePageProps = {
  mustVerifyEmail: boolean;
  status?: string | null;
  profile: ProfileData;
};

type ProfileFormData = {
  full_name: string;
  email: string;
  phone_number: string;
};
type ProfileErrors = Partial<Record<"full_name" | "email" | "phone_number", string>>;

export default function SettingsProfile({ status, profile }: ProfilePageProps) {
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [email, setEmail] = useState(profile.email ?? "");
  const [phoneNumber, setPhoneNumber] = useState(profile.phone_number ?? "");
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});

  const displayInitials = useMemo(() => {
    return fullName
      .split(" ")
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";
  }, [fullName]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProcessing(true);
    setErrors({});

    const formData = new FormData();
    formData.append("_method", "patch");
    formData.append("full_name", fullName);
    formData.append("email", email);
    formData.append("phone_number", phoneNumber);

    router.post("/settings/profile", formData, {
      forceFormData: true,
      preserveScroll: true,
      onFinish: () => setProcessing(false),
      onError: (validationErrors) => setErrors(validationErrors as ProfileErrors),
    });
  };

  return (
    <div className="landing-page">
      <Head title="My Profile" />
      <BuyerHeader active="profile" ariaLabel="Account navigation" />

      <main className="page account-page">
        <div className="workspace-shell account-shell">
          <aside className="account-sidebar">
            <div className="account-sidebar-card">
              <div className="account-avatar" aria-hidden="true">
                {displayInitials}
              </div>
              <div>
                <p className="dashboard-kicker">ACCOUNT</p>
                <h2>{fullName || "My profile"}</h2>
                <p className="account-sidebar-subtitle">{email}</p>
              </div>
            </div>

            <nav className="account-sidebar-nav" aria-label="Profile sections">
              <Link href="/settings/profile" className="account-sidebar-link active">
                My Profile
              </Link>
              <Link href="/settings/address" className="account-sidebar-link">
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
                <p className="dashboard-kicker">MY PROFILE</p>
                <h1>Profile Overview</h1>
                <p className="dashboard-copy">Update your account details and keep your delivery address ready for checkout.</p>
              </div>
            </header>

            {status ? <p className="detail-action-message">{status}</p> : null}

            <section className="profile-summary-grid" aria-label="Profile summary">
              <article className="profile-summary-card">
                <span>Full Name</span>
                <strong>{fullName || "Not set"}</strong>
              </article>
              <article className="profile-summary-card">
                <span>Email Address</span>
                <strong>{email || "Not set"}</strong>
              </article>
              <article className="profile-summary-card">
                <span>Mobile</span>
                <strong>{phoneNumber || "Not set"}</strong>
              </article>
            </section>

            <form className="profile-form-grid" onSubmit={submit} encType="multipart/form-data">
              <article className="profile-card profile-card-soft">
                <div className="profile-card-head">
                  <h2>Edit Profile</h2>
                  <p>Use a FormData submit so the account update behaves like a real edit form.</p>
                </div>

                <div className="profile-form-grid-inner">
                  <label>
                    <span>Full name</span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      autoComplete="name"
                    />
                    {errors.full_name ? <small>{errors.full_name}</small> : null}
                  </label>

                  <label>
                    <span>Email</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                    />
                    {errors.email ? <small>{errors.email}</small> : null}
                  </label>

                  <label>
                    <span>Phone number</span>
                    <input
                      type="text"
                      value={phoneNumber}
                      onChange={(event) => setPhoneNumber(event.target.value)}
                      autoComplete="tel"
                    />
                    {errors.phone_number ? <small>{errors.phone_number}</small> : null}
                  </label>
                </div>
              </article>

              <div className="profile-actions profile-actions-row">
                <Link href="/settings/address" className="btn btn-ghost">
                  Go to Address Book
                </Link>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  Save Profile
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
