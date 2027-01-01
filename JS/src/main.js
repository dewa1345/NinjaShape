/**
 * Entry point + game loop.
 *
 * No SN ticket assigned.
 */
import p5 from "p5";
import { TestingMode } from "./debug/testingMode.js";
import { drawShape, ShapeSpawner } from "./gameplay/shapes.js";
import { HandTrail } from "./slicing/handTrail.js";
import { SwipeDetector } from "./slicing/swipeDetector.js";
import { CameraPreview } from "./tracking/cameraPreview.js";
import { HandTracker } from "./tracking/handTracker.js";

const spawner = new ShapeSpawner();
const tracker = new HandTracker();
const preview = new CameraPreview(tracker);
const swipeDetector = new SwipeDetector();
const handTrail = new HandTrail();
const testingMode = new TestingMode();
document.body.append(preview.element, testingMode.element);

new p5((p) => {
  p.setup = () => {
    p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL);
    p.ortho(); // Perspective would stretch shapes near the screen edges.
    spawner.startRound();
    tracker.start().catch((error) => {
      if (error.name !== "AbortError") console.error(error);
    });
  };

  p.draw = () => {
    // Cap the step so shapes do not jump after the tab was in the background.
    spawner.update(Math.min(p.deltaTime / 1000, 0.1));

    const aspect = p.width / p.height;
    const sliced = swipeDetector.update(
      tracker.hands,
      tracker.timestamp,
      spawner.shapes,
      aspect,
    );
    for (const { shape, cutAngle, cutOffset } of sliced)
      spawner.slice(shape, cutAngle, aspect, cutOffset);

    p.clear();
    p.ambientLight(130);
    p.directionalLight(200, 200, 200, 0.4, 0.6, -1);
    for (const shape of [...spawner.shapes, ...spawner.pieces])
      drawShape(p, shape);
    handTrail.draw(p, swipeDetector);
    preview.draw();

    for (const { crossedAt } of sliced)
      testingMode.recordSlice(performance.now() - crossedAt);
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    p.ortho();
  };
});

// Release the webcam when leaving, and start fresh if the browser restores us.
window.addEventListener("pagehide", () => tracker.stop());
window.addEventListener("pageshow", (event) => {
  if (event.persisted) window.location.reload();
});
