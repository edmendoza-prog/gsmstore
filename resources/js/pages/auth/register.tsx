import { FormEventHandler } from "react";
import { Head, Link, useForm } from "@inertiajs/react";

export default function Register() {
  const { data, setData, post, processing, errors, reset } = useForm({
    full_name: "",
    phone_number: "",
    email: "",
    role: "buyer",
    password: "",
    password_confirmation: "",
  });

  const submit: FormEventHandler = (event) => {
    event.preventDefault();

    post("/register", {
      onFinish: () => reset("password", "password_confirmation"),
    });
  };

  return (
    <div className="auth-shell">
      <Head title="Register" />

      <main className="auth-card">
        <div>
          <p className="auth-eyebrow">Phonic STORE</p>
          <h1>Create an account</h1>
          <p className="auth-copy">Choose Buyer or Seller/Admin and we will route you automatically.</p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <label>
            <span>Full name</span>
            <input
              type="text"
              value={data.full_name}
              onChange={(event) => setData("full_name", event.target.value)}
              autoComplete="name"
            />
            {errors.full_name && <small>{errors.full_name}</small>}
          </label>

          <label>
            <span>Phone number</span>
            <input
              type="text"
              value={data.phone_number}
              onChange={(event) => setData("phone_number", event.target.value)}
              autoComplete="tel"
            />
            {errors.phone_number && <small>{errors.phone_number}</small>}
          </label>

          <label>
            <span>Email</span>
            <input
              type="email"
              value={data.email}
              onChange={(event) => setData("email", event.target.value)}
              autoComplete="username"
            />
            {errors.email && <small>{errors.email}</small>}
          </label>

          <label>
            <span>Role</span>
            <select value={data.role} onChange={(event) => setData("role", event.target.value)}>
              <option value="buyer">Buyer</option>
              <option value="seller">Seller / Admin</option>
            </select>
            {errors.role && <small>{errors.role}</small>}
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              value={data.password}
              onChange={(event) => setData("password", event.target.value)}
              autoComplete="new-password"
            />
            {errors.password && <small>{errors.password}</small>}
          </label>

          <label>
            <span>Confirm password</span>
            <input
              type="password"
              value={data.password_confirmation}
              onChange={(event) => setData("password_confirmation", event.target.value)}
              autoComplete="new-password"
            />
            {errors.password_confirmation && <small>{errors.password_confirmation}</small>}
          </label>

          <button type="submit" className="btn btn-primary" disabled={processing}>
            Register
          </button>
        </form>

        <div className="auth-links">
          <Link href="/login">Already have an account?</Link>
        </div>
      </main>
    </div>
  );
}