import { useEffect, useEffectEvent, useState } from "react";
import { createHands } from "../lib/mediapipe";

/**
 * Starts the webcam, shows it (mirrored) on `canvasRef`, and sends every
 * frame to MediaPipe. `onHand` is called with the 21 hand landmarks, or
 * null when no hand is visible.
 *
 * Everything is stopped when the page closes: the camera light turns off
 * and the frame loop ends.
 *
 * Returns the camera status: "loading", "ready", "denied" or "error".
 */
export function useHandTracking(videoRef, canvasRef, onHand) {
  const [status, setStatus] = useState("loading");
  const handleHand = useEffectEvent(onHand);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let stopped = false;
    let stream = null;
    let hands = null;
    let frameId = null;
    let busy = false; // true while MediaPipe is still working on a frame

    async function start() {
      try {
        hands = await createHands();
        hands.onResults((results) => handleHand(results.multiHandLandmarks?.[0] ?? null));

        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 800, height: 600, facingMode: "user" },
        });
        if (stopped) return stop();

        video.srcObject = stream;
        await video.play();
        setStatus("ready");
        loop();
      } catch (err) {
        if (!stopped) setStatus(err.name === "NotAllowedError" ? "denied" : "error");
      }
    }

    function loop() {
      if (stopped) return;

      // Draw the camera mirrored, like looking in a mirror.
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
      ctx.restore();

      // Skip frames while MediaPipe is busy, so lag never builds up.
      if (!busy) {
        busy = true;
        hands.send({ image: video }).finally(() => (busy = false));
      }
      frameId = requestAnimationFrame(loop);
    }

    function stop() {
      stopped = true;
      cancelAnimationFrame(frameId);
      stream?.getTracks().forEach((track) => track.stop());
      hands?.close().catch(() => {});
    }

    start();
    return stop;
  }, [videoRef, canvasRef]);

  return status;
}
