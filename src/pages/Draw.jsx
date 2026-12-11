import { useState } from "react";
import { Link } from "react-router-dom";
import AirCanvas from "../components/AirCanvas";
import GestureHelp from "../components/GestureHelp";
import { useUser } from "../hooks/useUser";
import { hasSupabase, saveDrawing } from "../lib/supabase";
import { strokesToBlob } from "../lib/strokes";

const COLORS = ["#ff6b6b", "#ff9f43", "#ffd93d", "#6bcb77", "#4d96ff", "#c77dff", "#ffffff", "#222222"];
const SIZES = [
  { name: "Thin", width: 6 },
  { name: "Medium", width: 14 },
  { name: "Thick", width: 26 },
];

export default function Draw() {
  const user = useUser();
  const [strokes, setStrokes] = useState([]);
  const [color, setColor] = useState(COLORS[4]);
  const [size, setSize] = useState(SIZES[1].width);
  const [note, setNote] = useState("");

  async function download() {
    const blob = await strokesToBlob(strokes);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "airdraw.png";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function save() {
    setNote("Saving…");
    try {
      await saveDrawing(user, await strokesToBlob(strokes));
      setNote("Saved to your gallery! 🖼️");
    } catch (err) {
      setNote(`Couldn't save: ${err.message}`);
    }
  }

  const empty = strokes.length === 0;

  return (
    <div className="page draw">
      <div className="workspace">
        <section className="panel">
          <p className="panel-label">Colour</p>
          <div className="swatches">
            {COLORS.map((c) => (
              <button
                key={c}
                className={c === color ? "swatch active" : "swatch"}
                style={{ background: c }}
                onClick={() => setColor(c)}
                aria-label={`Colour ${c}`}
              />
            ))}
          </div>

          <p className="panel-label">Brush</p>
          <div className="sizes">
            {SIZES.map((s) => (
              <button key={s.name} className={s.width === size ? "size active" : "size"} onClick={() => setSize(s.width)}>
                <span style={{ width: s.width, height: s.width, background: color }} />
                {s.name}
              </button>
            ))}
          </div>

          <div className="btn-row">
            <button className="btn" onClick={() => setStrokes(strokes.slice(0, -1))} disabled={empty}>↩️ Undo</button>
            <button className="btn" onClick={() => setStrokes([])} disabled={empty}>🧽 Clear</button>
          </div>
          <div className="btn-row">
            <button className="btn" onClick={download} disabled={empty}>⬇️ Download</button>
            {hasSupabase &&
              (user ? (
                <button className="btn btn-go" onClick={save} disabled={empty}>💾 Save</button>
              ) : (
                <Link className="btn" to="/account">🔑 Sign in to save</Link>
              ))}
          </div>
          {note && <p className="message message-info">{note}</p>}

          <GestureHelp />
        </section>

        <section className="stage">
          <AirCanvas strokes={strokes} onChange={setStrokes} color={color} size={size} />
        </section>
      </div>
    </div>
  );
}
