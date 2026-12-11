// A small burst of coloured pieces for celebrating a correct answer.
// Each piece gets a random direction and colour; the animation is in index.css.
const COLORS = ["#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff", "#c77dff"];

const pieces = Array.from({ length: 28 }, (_, i) => ({
  dx: Math.cos((i / 28) * Math.PI * 2) * (120 + (i % 4) * 40),
  dy: Math.sin((i / 28) * Math.PI * 2) * (120 + (i % 3) * 40),
  color: COLORS[i % COLORS.length],
}));

export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span key={i} style={{ "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, background: p.color }} />
      ))}
    </div>
  );
}
