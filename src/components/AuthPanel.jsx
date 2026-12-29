import { useState } from "react";
import { api } from "../api";

export default function AuthPanel({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const session = await api(isRegister ? "/register" : "/login", {
        method: "POST",
        body: form,
      });
      onLogin(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-panel" onSubmit={submit}>
      <h2>{isRegister ? "Rejestracja" : "Logowanie"}</h2>

      {isRegister && (
        <input name="name" placeholder="Imię i nazwisko" value={form.name} onChange={change} required />
      )}
      <input name="email" type="email" placeholder="E-mail" value={form.email} onChange={change} required />
      <input
        name="password"
        type="password"
        placeholder="Hasło (min. 8 znaków)"
        value={form.password}
        onChange={change}
        required
      />

      {error && <p className="auth-error">{error}</p>}

      <button type="submit" className="btn btn-primary" disabled={busy}>
        {isRegister ? "Zarejestruj się" : "Zaloguj się"}
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
          setIsRegister(!isRegister);
          setError("");
        }}
      >
        {isRegister ? "Mam już konto" : "Nie mam konta"}
      </button>
    </form>
  );
}
