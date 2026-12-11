import { NavLink } from "react-router-dom";
import { useUser } from "../hooks/useUser";

export default function Navbar() {
  const { user } = useUser();

  return (
    <nav className="navbar">
      <NavLink to="/" className="logo">
        <span className="logo-mark">☝️</span> AirDraw
      </NavLink>
      <div className="nav-links">
        <NavLink to="/practice">✏️ Practice</NavLink>
        <NavLink to="/draw">🎨 Draw</NavLink>
        <NavLink to="/gallery">🖼️ Gallery</NavLink>
        <NavLink to="/account">{user ? `🙂 ${user.name}` : "🔑 Sign in"}</NavLink>
      </div>
    </nav>
  );
}
