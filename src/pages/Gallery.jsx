import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useUser } from "../hooks/useUser";
import { deleteDrawing, hasSupabase, listDrawings } from "../lib/supabase";

export default function Gallery() {
  const user = useUser();
  const [drawings, setDrawings] = useState(null); // null while loading
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) listDrawings(user).then(setDrawings).catch((err) => setError(err.message));
  }, [user]);

  async function remove(drawing) {
    if (!confirm("Delete this drawing?")) return;
    try {
      await deleteDrawing(drawing);
      setDrawings(drawings.filter((d) => d.id !== drawing.id));
    } catch (err) {
      setError(err.message);
    }
  }

  if (!hasSupabase) return <Notice text="The gallery needs Supabase. Add your keys to the .env file." />;
  if (!user) return <Notice text="Sign in to see your saved drawings." link={{ to: "/account", label: "🔑 Sign in" }} />;

  return (
    <div className="page">
      <h1>🖼️ My drawings</h1>
      {error && <p className="message message-try">{error}</p>}
      {drawings === null && <p className="loading">Loading…</p>}
      {drawings?.length === 0 && <Notice text="Nothing saved yet." link={{ to: "/draw", label: "🎨 Start drawing" }} />}
      <div className="gallery">
        {drawings?.map((d) => (
          <figure key={d.id} className="gallery-item">
            <img src={d.image_url} alt={d.title} />
            <figcaption>
              {new Date(d.created_at).toLocaleDateString()}
              <button className="btn btn-small" onClick={() => remove(d)}>🗑️</button>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function Notice({ text, link }) {
  return (
    <div className="page notice">
      <p>{text}</p>
      {link && <Link className="btn btn-go" to={link.to}>{link.label}</Link>}
    </div>
  );
}
