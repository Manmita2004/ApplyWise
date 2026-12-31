import AuthForm from "../components/AuthForm.jsx";

export default function AuthPage({ mode }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">APPLYWISE</p>
        <h2>{mode === "register" ? "Create your account" : "Welcome back"}</h2>
        <AuthForm mode={mode} />
      </section>
    </main>
  );
}
