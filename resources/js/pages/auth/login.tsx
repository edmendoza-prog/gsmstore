import { FormEventHandler } from "react";
import { Head, Link, useForm } from "@inertiajs/react";

type LoginProps = {
  canResetPassword: boolean;
  status?: string;
};

type LoginFormData = {
  email: string;
  password: string;
  role: string;
  remember: boolean;
};

export default function Login({ canResetPassword, status }: LoginProps) {
  const { data, setData, post, processing, errors, reset } = useForm<LoginFormData>({
    email: "",
    password: "",
    role: "buyer",
    remember: false,
  });

  const submit: FormEventHandler = (event) => {
    event.preventDefault();

    post("/login", {
      onFinish: () => reset("password"),
    });
  };

  return (
    <div className="auth-shell">
      <Head title="Log in" />

      <main className="auth-card">
        <div>
          <p className="auth-eyebrow">Phonic STORE</p>
          <h1>Welcome back</h1>
          <p className="auth-copy">Sign in to reach your Buyer or Seller/Admin dashboard.</p>
        </div>

        {status && <div className="auth-status">{status}</div>}

        <form className="auth-form" onSubmit={submit}>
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
            <span>Password</span>
            <input
              type="password"
              value={data.password}
              onChange={(event) => setData("password", event.target.value)}
              autoComplete="current-password"
            />
            {errors.password && <small>{errors.password}</small>}
          </label>

          <label>
            <span>Role</span>
            <select value={data.role} onChange={(event) => setData("role", event.target.value)}>
              <option value="buyer">Buyer</option>
              <option value="seller">Seller / Admin</option>
            </select>
            {errors.role && <small>{errors.role}</small>}
          </label>

          <label className="auth-check">
            <input
              type="checkbox"
              checked={data.remember}
              onChange={(event) => setData("remember", event.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <button type="submit" className="btn btn-primary" disabled={processing}>
            Log in
          </button>
        </form>

        <div className="auth-links">
          <Link href="/register">Create an account</Link>
          {canResetPassword && <Link href="/forgot-password">Forgot your password?</Link>}
        </div>
      </main>
    </div>
  );
}