import { Link } from "react-router-dom";
import GestureHelp from "../components/GestureHelp";

export default function Home() {
  return (
    <div className="page home">
      <h1>Write and draw in the air</h1>
      <p className="lead">Use your finger in front of a webcam. A mouse or touch screen works too.</p>

      <div className="choices">
        <Link to="/practice" className="choice">
          <h2>Practice writing</h2>
          <p>Letters, numbers and short words, one at a time. Trace the guide, then press Check.</p>
          <span className="choice-go">Start practice</span>
        </Link>
        <Link to="/draw" className="choice">
          <h2>Free draw</h2>
          <p>Draw anything with different colours and brush sizes. Download or save it.</p>
          <span className="choice-go">Start drawing</span>
        </Link>
      </div>

      <h3>Hand signs</h3>
      <GestureHelp />
    </div>
  );
}
