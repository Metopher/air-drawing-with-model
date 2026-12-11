// MediaPipe hand landmark indices.
const WRIST = 0;
const FINGERS = {
  index: { tip: 8, pip: 6 },
  middle: { tip: 12, pip: 10 },
  ring: { tip: 16, pip: 14 },
  pinky: { tip: 20, pip: 18 },
};

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// A finger is extended when its tip is clearly farther from the wrist than its
// middle joint. Unlike comparing y values, this still works when the hand is tilted.
function isExtended(lm, finger) {
  const { tip, pip } = FINGERS[finger];
  return dist(lm[tip], lm[WRIST]) > dist(lm[pip], lm[WRIST]) * 1.15;
}

/** Returns "draw" (index up), "erase" (index + middle up) or "idle". */
export function classifyGesture(lm) {
  const index = isExtended(lm, "index");
  const middle = isExtended(lm, "middle");
  const othersDown = !isExtended(lm, "ring") && !isExtended(lm, "pinky");
  if (index && othersDown) return middle ? "erase" : "draw";
  return "idle";
}

/**
 * Only switch gesture after it has been seen for `frames` frames in a row,
 * so a shaky hand does not flicker between drawing and pausing.
 */
export function createGestureStabilizer(frames = 3) {
  let current = "idle";
  let candidate = "idle";
  let count = 0;
  return (next) => {
    if (next === current) {
      count = 0;
      return current;
    }
    if (next === candidate) count += 1;
    else {
      candidate = next;
      count = 1;
    }
    if (count >= frames) {
      current = next;
      count = 0;
    }
    return current;
  };
}
