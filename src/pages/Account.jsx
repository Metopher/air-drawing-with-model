import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../hooks/useUser";
import { hasSupabase, supabase } from "../lib/supabase";

export default function Account() {
  const user = useUser();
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
    const { email, password, name } = form;
    const { data, error } =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
    setBusy(false);

    if (error) setMessage(error.message);
    else if (!data.session) setMessage("Check your email to confirm your account, then sign in.");
    else navigate("/");
  }

  if (!hasSupabase) return <div className="page notice"><p>Accounts need Supabase. Add your keys to the .env file.</p></div>;

  if (user) {
    return (
      <div className="page notice">
        <p>Signed in as <b>{user.email}</b></p>
        <button className="btn" onClick={() => supabase.auth.signOut()}>👋 Sign out</button>
      </div>
    );
  }

  return (
    <div className="page auth">
      <form className="card" onSubmit={submit}>
        <h1>{mode === "signin" ? "Welcome back 👋" : "Make an account ✨"}</h1>
        {mode === "signup" && <input name="name" placeholder="Your name" value={form.name} onChange={update} required />}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={update} required />
        <input name="password" type="password" placeholder="Password" minLength={6} value={form.password} onChange={update} required />
        {message && <p className="message message-info">{message}</p>}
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
