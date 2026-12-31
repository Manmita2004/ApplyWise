import { useState } from "react";
import { Link } from "react-router-dom";
import { login, register } from "../api/auth.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [details, setDetails] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setDetails({});
    setSubmitting(true);

    try {
      const data = isRegister
        ? await register(form)
        : await login({ email: form.email, password: form.password });
      setUser(data.user);
    } catch (requestError) {
      setError(requestError.message);
      setDetails(requestError.details || {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {isRegister && (
        <label className="field">
          <span>Name</span>
          <input
            name="name"
            value={form.name}
            onChange={updateField}
            autoComplete="name"
            maxLength={80}
            required
            disabled={submitting}
          />
          {details.name && <small className="field-error">{details.name}</small>}
        </label>
      )}
      <label className="field">
        <span>Email</span>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={updateField}
          autoComplete="email"
          required
          disabled={submitting}
        />
        {details.email && <small className="field-error">{details.email}</small>}
      </label>
      <label className="field">
        <span>Password</span>
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={updateField}
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={isRegister ? 8 : undefined}
          maxLength={72}
          required
          disabled={submitting}
        />
        {details.password && <small className="field-error">{details.password}</small>}
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button" type="submit" disabled={submitting}>
        {submitting
          ? "Please wait…"
          : isRegister
            ? "Create account"
            : "Sign in"}
      </button>
      <p className="auth-switch">
        {isRegister ? "Already have an account?" : "New to ApplyWise?"}{" "}
        <Link to={isRegister ? "/login" : "/register"}>
          {isRegister ? "Sign in" : "Create account"}
        </Link>
      </p>
    </form>
  );
}
