import * as tf from "@tensorflow/tfjs";

// The 47 classes of EMNIST Balanced, in the order the model outputs them.
// Lowercase letters that look like their capital (c, o, s, ...) were merged
// into the capital by the dataset, so only 11 lowercase letters remain.
const CLASSES = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabdefghnqrt";

let modelPromise = null;

/** Load the trained model once and reuse it. */
export function loadModel() {
  if (!modelPromise) modelPromise = tf.loadLayersModel("/model/model.json");
  return modelPromise;
}

/**
 * Turn the drawing into the 28x28 image the model was trained on.
 * EMNIST characters are white on black and fit inside a 20x20 box in the
 * middle of the 28x28 image, so we redraw the strokes the same way.
 * Redrawing the stroke points (instead of shrinking the big canvas) keeps
 * the line thickness the same no matter how big the user drew.
 */
function toModelImage(strokes) {
  const points = strokes.flatMap((s) => s.points);
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const width = Math.max(...xs) - minX;
  const height = Math.max(...ys) - minY;

  const scale = 20 / Math.max(width, height, 1);
  const offsetX = (28 - width * scale) / 2;
  const offsetY = (28 - height * scale) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = 28;
  canvas.height = 28;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, 28, 28);
  ctx.strokeStyle = "white";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const stroke of strokes) {
    ctx.beginPath();
    stroke.points.forEach((p, i) => {
      const x = offsetX + (p.x - minX) * scale;
      const y = offsetY + (p.y - minY) * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  return canvas;
}

/**
 * Guess which character was drawn.
 *
 * `kind` is "letter" or "number". Some shapes look the same to the model
 * (O and 0, I and 1, S and 5, Z and 2, B and 8). We always know what the
 * user was asked to write, so we only let the model choose between
 * characters of that kind. That removes the look-alike mix-ups.
 *
 * Returns the best guesses, most likely first: [{ char, confidence }].
 */
export async function recognize(strokes, kind) {
  const model = await loadModel();
  const image = toModelImage(strokes);

  const input = tf.tidy(() => tf.browser.fromPixels(image, 1).toFloat().div(255).expandDims(0));
  const output = model.predict(input);
  const scores = Array.from(await output.data());
  input.dispose();
  output.dispose();

  // Add the uppercase and lowercase scores together ("a" counts as "A").
  const totals = {};
  CLASSES.split("").forEach((char, i) => {
    const key = char.toUpperCase();
    totals[key] = (totals[key] || 0) + scores[i];
  });

  const allowed = kind === "number" ? /[0-9]/ : /[A-Z]/;
  return Object.entries(totals)
    .filter(([char]) => allowed.test(char))
    .map(([char, confidence]) => ({ char, confidence }))
    .sort((a, b) => b.confidence - a.confidence);
}

// Letters that are the same shape inside the dataset. EMNIST files lowercase
// "l" (a straight line) under "L", so a correct "I" is often guessed as "L".
const LOOK_ALIKES = { I: ["L"] };

/**
 * Be encouraging: count it as right if the target is the top guess,
 * a known look-alike of it, or the second guess with at least 25% confidence.
 */
export function isCorrect(guesses, target) {
  const [first, second] = guesses;
  if (first.char === target) return true;
  if (LOOK_ALIKES[target]?.includes(first.char)) return true;
  return second?.char === target && second.confidence >= 0.25;
}
