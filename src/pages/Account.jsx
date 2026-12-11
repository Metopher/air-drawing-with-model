import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../hooks/useUser";
import { api } from "../lib/api";

export default function Account() {
  const { user, setUser } = useUser();
  const navigate = useNavigate();
  const [mode, setMode] = useState("signin"); // or "signup"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { name, email, password } = form;
      const signedIn = mode === "signin" ? await api.signIn(email, password) : await api.signUp(name, email, password);
      setUser(signedIn);
      navigate("/");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await api.signOut();
    setUser(null);
  }

  if (user) {
    return (
      <div className="page notice">
        <p>Hi <b>{user.name}</b> 👋 You're signed in as {user.email}.</p>
        <button className="btn" onClick={signOut}>Sign out</button>
      </div>
    );
  }

  return (
    <div className="page auth">
      <form className="card" onSubmit={submit}>
        <h1>{mode === "signin" ? "Welcome back 👋" : "Make an account ✨"}</h1>
        {mode === "signup" && <input name="name" placeholder="Your name" value={form.name} onChange={update} required />}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={update} required />
        <input name="password" type="password" placeholder="Password (6 or more letters)" minLength={6} value={form.password} onChange={update} required />
        {message && <p className="message message-try">{message}</p>}
        <button className="btn btn-big btn-go" disabled={busy}>
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Sign up"}
        </button>
        <button type="button" className="link" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? "New here? Make an account" : "Already have an account? Sign in"}
        </button>
      </form>
    </div>
  );
}
