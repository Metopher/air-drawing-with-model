// MediaPipe Hands is loaded from the CDN only when a drawing page opens,
// so the home page stays light.
const VERSION = "0.4.1675469240";
const BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/hands@${VERSION}`;

let loading = null;

function loadScript() {
  if (window.Hands) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${BASE}/hands.js`;
      script.crossOrigin = "anonymous";
      script.onload = resolve;
      script.onerror = () => {
        loading = null;
        reject(new Error("Could not load hand tracking. Check your internet connection."));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

export async function createHands() {
  await loadScript();
  const hands = new window.Hands({ locateFile: (file) => `${BASE}/${file}` });
  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.6,
  });
  return hands;
}
