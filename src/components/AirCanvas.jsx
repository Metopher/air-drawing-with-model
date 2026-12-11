import { useEffect, useRef, useState } from "react";
import { useHandTracking } from "../hooks/useHandTracking";
import { classifyGesture, createGestureStabilizer } from "../lib/gestures";
import { CANVAS_HEIGHT, CANVAS_WIDTH, drawStrokes, eraseAt } from "../lib/strokes";

const SMOOTHING = 0.45; // 0 = frozen, 1 = no smoothing. Lower is steadier.
const ERASER_RADIUS = 35;

/**
 * The drawing area used by both Practice and Free Draw.
 * Two canvases sit on top of each other: the camera underneath, the ink on top.
 * You can draw with a raised index finger, or with a mouse / touch screen.
 */
export default function AirCanvas({ strokes, onChange, color = "#2563eb", size = 12, guide = null }) {
  const videoRef = useRef(null);
  const cameraRef = useRef(null);
  const inkRef = useRef(null);
  const penDown = useRef(false); // is the current stroke still going?
  const lastPoint = useRef(null); // for smoothing the fingertip position
  const [cursor, setCursor] = useState(null);
  const [stabilize] = useState(() => createGestureStabilizer());

  function addPoint(point) {
    const startNewStroke = !penDown.current;
    penDown.current = true;
    onChange((prev) => {
      if (startNewStroke || prev.length === 0) {
        return [...prev, { color, width: size, points: [point] }];
      }
      const last = prev[prev.length - 1];
      return [...prev.slice(0, -1), { ...last, points: [...last.points, point] }];
    });
  }

  function liftPen() {
    penDown.current = false;
  }

  // Called by the hand tracker for every camera frame.
  function handleHand(landmarks) {
    if (!landmarks) {
      liftPen();
      lastPoint.current = null;
      setCursor(null);
      return;
    }

    const mode = stabilize(classifyGesture(landmarks));

    // Landmark 8 is the index fingertip. x is flipped because the camera is mirrored.
    const tip = landmarks[8];
    const raw = { x: (1 - tip.x) * CANVAS_WIDTH, y: tip.y * CANVAS_HEIGHT };

    // Move only part of the way towards the new position: this smooths out shaky hands.
    const prev = lastPoint.current;
    const point = prev
      ? { x: prev.x + (raw.x - prev.x) * SMOOTHING, y: prev.y + (raw.y - prev.y) * SMOOTHING }
      : raw;
    lastPoint.current = point;
    setCursor({ ...point, mode });

    if (mode === "draw") {
      addPoint(point);
    } else {
      liftPen();
      if (mode === "erase") onChange((prev) => eraseAt(prev, point, ERASER_RADIUS));
    }
  }

  const status = useHandTracking(videoRef, cameraRef, handleHand);

  // Mouse and touch drawing, for when there is no camera (or for a helper).
  function pointerPosition(event) {
    const rect = inkRef.current.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }
  function onPointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    liftPen();
    addPoint(pointerPosition(event));
  }
  function onPointerMove(event) {
    if (penDown.current && event.buttons) addPoint(pointerPosition(event));
  }

  // Redraw the ink layer whenever the strokes change.
  useEffect(() => {
    const ctx = inkRef.current.getContext("2d");
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (guide) {
      // A faint letter to trace over.
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.font = "600 440px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(guide, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
    }
    drawStrokes(ctx, strokes);
  }, [strokes, guide]);

  return (
    <div className="air-canvas">
      <video ref={videoRef} muted playsInline hidden />
      <canvas ref={cameraRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} />
      <canvas
        ref={inkRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={liftPen}
      />

      {cursor && (
        <div
          className={`cursor cursor-${cursor.mode}`}
          style={{
            left: `${(cursor.x / CANVAS_WIDTH) * 100}%`,
            top: `${(cursor.y / CANVAS_HEIGHT) * 100}%`,
            borderColor: cursor.mode === "draw" ? color : undefined,
          }}
        />
      )}

      {status !== "ready" && (
        <div className="camera-message">
          {status === "loading" && <p>📷 Starting the camera…</p>}
          {status === "denied" && <p>📷 The camera is blocked. You can still draw with your mouse or finger on the screen.</p>}
          {status === "error" && <p>📷 Camera or hand tracking didn't start. You can still draw with your mouse or finger.</p>}
        </div>
      )}
    </div>
  );
}
