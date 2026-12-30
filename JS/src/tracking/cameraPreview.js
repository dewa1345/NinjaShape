/**
 * This file is for #SN-19
 * Epic: E2 (tracking)
 *
 * Camera preview.
 */
import { toScreen } from "./handTracker.js";

const HAND_COLORS = ["#00edc6", "#ff832b"]; // same as the camera setup page

/** Small mirrored webcam window with the tracked hands drawn on top. */
export class CameraPreview {
  element = document.createElement("div");
  canvas = document.createElement("canvas");

  constructor(tracker) {
    this.tracker = tracker;
    this.element.className = "camera-preview";
    this.element.hidden = true;
    tracker.camera.video.setAttribute("aria-label", "Mirrored camera preview");
    this.element.append(tracker.camera.video, this.canvas);
  }

  // Call once per frame. The window is only visible while the camera is on.
  draw() {
    const { videoWidth: width, videoHeight: height } =
      this.tracker.camera.video;
    this.element.hidden = !width;
    if (!width) return;

    // Setting the size also clears the previous frame.
    this.canvas.width = width;
    this.canvas.height = height;
    const context = this.canvas.getContext("2d");
    context.lineWidth = width / 100;
    context.lineCap = "round";
    for (const hand of this.tracker.hands) {
      const points = hand.landmarks.map((p) => toScreen(p, width, height));
      context.strokeStyle = HAND_COLORS[hand.id];
      context.beginPath();
      for (const { start, end } of this.tracker.connections) {
        context.moveTo(points[start].x, points[start].y);
        context.lineTo(points[end].x, points[end].y);
      }
      context.stroke();
    }
  }
}
