/** SN-10: local development scene. */
import p5 from "p5";
import { HandTracker, toScreen } from "../src/tracking/handTracker.js";

const tracker = new HandTracker();
const stage = document.querySelector("#stage");
const video = tracker.camera.video;
video.setAttribute("aria-label", "Mirrored camera preview");
stage.prepend(video);
const help = document.querySelector("#help");
const dialog = document.querySelector("dialog");

help.onclick = () => dialog.showModal();

function drawHand(p, hand, width, height) {
  const glow = hand.id === 0 ? "#00edc6" : "#ff832b";
  const core = hand.id === 0 ? "#d6fff8" : "#fff1d6";
  const points = hand.landmarks.map((point) => toScreen(point, width, height));

  function drawLines(weight, color) {
    p.strokeWeight(weight);
    p.stroke(color);
    p.beginShape(p.LINES);
    for (const { start, end } of tracker.connections) {
      p.vertex(points[start].x, points[start].y);
      p.vertex(points[end].x, points[end].y);
    }
    p.endShape();
  }

  function drawPoints(size, color) {
    p.strokeWeight(size);
    p.stroke(color);
    p.beginShape(p.POINTS);
    for (const point of points) p.vertex(point.x, point.y);
    p.endShape();
  }

  // Layer translucent strokes from the outer glow to the bright center.
  p.push();
  p.noFill();
  drawLines(15, glow + "20");
  drawLines(9, glow + "50");
  drawLines(5, glow);
  drawLines(2, core);
  drawPoints(9, "#061429");
  drawPoints(6, core);
  p.pop();
}

const resize = new ResizeObserver(() => {
  sketch.resizeCanvas(stage.clientWidth, stage.clientHeight);
});
const sketch = new p5((p) => {
  p.setup = () => {
    p.createCanvas(stage.clientWidth, stage.clientHeight, p.WEBGL).parent(
      stage,
    );
    p.pixelDensity(1);
    resize.observe(stage);
    tracker.start().catch((error) => {
      if (error.name !== "AbortError") console.error(error);
    });
  };
  p.draw = () => {
    p.clear();
    if (!tracker.hands.length || !video.videoWidth || !video.videoHeight)
      return;

    // Match object-fit: cover, centered on the WEBGL origin.
    const scale = Math.max(
      p.width / video.videoWidth,
      p.height / video.videoHeight,
    );
    const width = video.videoWidth * scale;
    const height = video.videoHeight * scale;
    p.translate(-width / 2, -height / 2);
    for (const hand of tracker.hands) drawHand(p, hand, width, height);
  };
});
function dispose() {
  resize.disconnect();
  tracker.stop();
  video.remove();
  sketch.remove();
  window.removeEventListener("pagehide", dispose);
}
window.addEventListener("pagehide", dispose);
// A cached setup page has already released its camera and removed the sketch.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) window.location.reload();
});
if (import.meta.hot) import.meta.hot.dispose(dispose);
