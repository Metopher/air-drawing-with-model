// A drawing is a list of strokes: { color, width, points: [{ x, y }] }.
// Keeping the points (not just pixels) makes undo, erasing and letter
// recognition simple.

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export function drawStrokes(ctx, strokes) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const stroke of strokes) {
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.beginPath();
    stroke.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    if (stroke.points.length === 1) ctx.lineTo(stroke.points[0].x + 0.1, stroke.points[0].y); // a single dot
    ctx.stroke();
  }
}

/** Remove every point within `radius` of `point`, splitting strokes where needed. */
export function eraseAt(strokes, point, radius) {
  const result = [];
  for (const stroke of strokes) {
    let piece = [];
    for (const p of stroke.points) {
      if (Math.hypot(p.x - point.x, p.y - point.y) < radius) {
        if (piece.length) result.push({ ...stroke, points: piece });
        piece = [];
      } else {
        piece.push(p);
      }
    }
    if (piece.length) result.push({ ...stroke, points: piece });
  }
  return result;
}

/** The drawing as a PNG on a white background, for saving and downloading. */
export function strokesToBlob(strokes) {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawStrokes(ctx, strokes);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
