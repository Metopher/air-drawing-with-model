import { useEffect, useState } from "react";
import AirCanvas from "../components/AirCanvas";
import Confetti from "../components/Confetti";
import GestureHelp from "../components/GestureHelp";
import { isCorrect, loadModel, recognize } from "../lib/recognize";

// What the user can practise. `kind` tells the recogniser whether to expect
// letters or numbers (this is what stops O and 0 being mixed up).
const LEVELS = {
  letters: { name: "Letters", kind: "letter", items: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("") },
  numbers: { name: "Numbers", kind: "number", items: "0123456789".split("") },
  words: { name: "Words", kind: "letter", items: ["CAT", "DOG", "SUN", "HAT", "BUS", "PIG", "FOX", "CUP"] },
};

const START_MESSAGE = { tone: "info", text: "Write the letter, then press Check." };

export default function Practice() {
  const [levelKey, setLevelKey] = useState("letters");
  const [itemIndex, setItemIndex] = useState(0); // which letter / number / word
  const [letterIndex, setLetterIndex] = useState(0); // which letter inside a word
  const [strokes, setStrokes] = useState([]);
  const [message, setMessage] = useState(START_MESSAGE);
  const [misses, setMisses] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [checking, setChecking] = useState(false);
  const [finished, setFinished] = useState(false);
  const [celebrations, setCelebrations] = useState(0);
  const [stars, setStars] = useState(() => Number(localStorage.getItem("airdraw-stars") || 0));
  const [modelReady, setModelReady] = useState(false);

  const level = LEVELS[levelKey];
  const item = level.items[itemIndex];
  const target = item[letterIndex];

  // Start downloading the model as soon as the page opens.
  useEffect(() => {
    loadModel().then(() => setModelReady(true));
  }, []);

  function startItem(newLevelKey, newItemIndex) {
    setLevelKey(newLevelKey);
    setItemIndex(newItemIndex);
    setLetterIndex(0);
    setStrokes([]);
    setMisses(0);
    setFinished(false);
    setMessage(START_MESSAGE);
  }

  function next() {
    startItem(levelKey, (itemIndex + 1) % level.items.length);
  }

  function addStar() {
    const total = stars + 1;
    setStars(total);
    localStorage.setItem("airdraw-stars", String(total));
    setCelebrations((n) => n + 1);
  }

  async function check() {
    if (strokes.length === 0) {
      setMessage({ tone: "info", text: `Draw ${target} first, then press Check.` });
      return;
    }

    setChecking(true);
    const guesses = await recognize(strokes, level.kind);
    setChecking(false);

    if (isCorrect(guesses, target)) {
      addStar();
      setStrokes([]);
      setMisses(0);
      if (letterIndex + 1 < item.length) {
        setLetterIndex(letterIndex + 1);
        setMessage({ tone: "good", text: `Yes, that's ${target}! Now write ${item[letterIndex + 1]}.` });
      } else {
        setFinished(true);
        setMessage({ tone: "good", text: item.length > 1 ? `You wrote ${item}! 🎉` : `Great job, that's ${target}! 🎉` });
      }
    } else {
      // After two tries, switch the tracing guide on to help.
      const tries = misses + 1;
      setMisses(tries);
      if (tries >= 2) setShowGuide(true);
      setMessage({ tone: "try", text: `Nice try! It looked like ${guesses[0].char}. Let's try ${target} again.` });
    }
  }

  return (
    <div className="page practice">
      <div className="toolbar">
        <div className="tabs">
          {Object.entries(LEVELS).map(([key, l]) => (
            <button key={key} className={key === levelKey ? "tab active" : "tab"} onClick={() => startItem(key, 0)}>
              {l.name}
            </button>
          ))}
        </div>
        <div className="stars" title="Stars you have earned">⭐ {stars}</div>
      </div>

      <div className="workspace">
        <section className="panel">
          <p className="panel-label">Write this</p>
          <div className="target">
            {item.split("").map((char, i) => (
              <span key={i} className={i < letterIndex || finished ? "done" : i === letterIndex ? "current" : ""}>
                {char}
              </span>
            ))}
          </div>

          <p className={`message message-${message.tone}`}>{message.text}</p>

          <div className="buttons">
            {finished ? (
              <button className="btn btn-big btn-go pulse" onClick={next}>Next ➜</button>
            ) : (
              <button className="btn btn-big btn-go" onClick={check} disabled={checking || !modelReady}>
                {!modelReady ? "Getting ready…" : checking ? "Checking…" : "✔ Check"}
              </button>
            )}
            <div className="btn-row">
              <button className="btn" onClick={() => setStrokes([])}>🧽 Clear</button>
              <button className="btn" onClick={next}>Skip ⏭</button>
            </div>
            <label className="switch">
              <input type="checkbox" checked={showGuide} onChange={(e) => setShowGuide(e.target.checked)} />
              <span>Show tracing guide</span>
            </label>
          </div>

          <GestureHelp />
        </section>

        <section className="stage">
          <AirCanvas strokes={strokes} onChange={setStrokes} color="#ffd93d" size={16} guide={showGuide && !finished ? target : null} />
          {celebrations > 0 && <Confetti key={celebrations} />}
        </section>
      </div>
    </div>
  );
}
