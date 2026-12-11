import { Link } from "react-router-dom";
import GestureHelp from "../components/GestureHelp";

export default function Home() {
  return (
    <div className="page home">
      <h1>
        Draw in the <span className="wiggle">air</span> ✨
      </h1>
      <p className="lead">Use your finger and a webcam. No pen, no paper.</p>

      <div className="choices">
        <Link to="/practice" className="choice choice-practice">
          <span className="choice-icon">✏️</span>
          <h2>Practice writing</h2>
          <p>Write letters, numbers and short words one at a time. Trace the guide, then press Check.</p>
          <span className="choice-go">Start practice →</span>
        </Link>
        <Link to="/draw" className="choice choice-draw">
          <span className="choice-icon">🎨</span>
          <h2>Free draw</h2>
          <p>Draw anything you like with bright colours. Save it or download it.</p>
          <span className="choice-go">Start drawing →</span>
        </Link>
      </div>

      <h3 className="how-title">How to use your hand</h3>
      <GestureHelp />
      <p className="hint">No camera? You can also draw with a mouse or by touching the screen.</p>
    </div>
  );
}
