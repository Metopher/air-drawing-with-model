import { NavLink } from "react-router-dom";
import { useUser } from "../hooks/useUser";
import { hasSupabase } from "../lib/supabase";

export default function Navbar() {
  const user = useUser();

  return (
    <nav className="navbar">
      <NavLink to="/" className="logo">
        <span className="logo-mark">☝️</span> AirDraw
      </NavLink>
      <div className="nav-links">
        <NavLink to="/practice">✏️ Practice</NavLink>
        <NavLink to="/draw">🎨 Draw</NavLink>
        {hasSupabase && <NavLink to="/gallery">🖼️ Gallery</NavLink>}
        {hasSupabase && <NavLink to="/account">{user ? "🙂 Me" : "🔑 Sign in"}</NavLink>}
      </div>
    </nav>
  );
}
