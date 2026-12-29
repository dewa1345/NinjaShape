/** SN-10: track up to two hands independently of the render loop. */
import { Camera } from "./camera.js";

// Camera landmarks use a top-left origin. Mirror X for selfie-style control.
export function toScreen(point, width, height) {
  const clamp = (value) => Math.max(0, Math.min(1, value));
  return { x: (1 - clamp(point.x)) * width, y: clamp(point.y) * height };
}

// Detector order can change. Prefer the same handedness and use wrist
// proximity to resolve ambiguous labels. IDs identify slots in this session.
function assignHands(hands, previous) {
  function cost(hand, id) {
    const last = previous.find((item) => item.id === id);
    const wrist = hand.landmarks[0];
    const distance = last
      ? Math.hypot(wrist.x - last.landmarks[0].x, wrist.y - last.landmarks[0].y)
      : 0.5;
    const label = last?.handedness ?? ["Left", "Right"][id];
    return distance + (hand.handedness === label ? 0 : 1);
  }
  if (!hands.length) return [];
  const score = (first) =>
    cost(hands[0], first) + (hands[1] ? cost(hands[1], 1 - first) : 0);
  const first = score(0) <= score(1) ? 0 : 1;
  return hands.map((hand, i) => ({ ...hand, id: i === 0 ? first : 1 - first }));
}

export class HandTracker {
  camera = new Camera();
  connections = [];
  hands = [];
  timestamp = null;
  worker = null;
  frameCallback = null;
  cancelInit = null;

  async start(onError = console.error) {
    this.stop();
    const worker = new Worker(
      new URL("./handTracker.worker.js", import.meta.url),
      { type: "module" },
    );
    this.worker = worker;
    const fail = (error) => {
      if (this.worker !== worker) return;
      this.stop(error);
      onError(error);
    };
    try {
      await new Promise((resolve, reject) => {
        this.cancelInit = reject;
        worker.onerror = (event) => fail(new Error(event.message));
        worker.onmessage = ({ data }) => {
          if (this.worker !== worker) return;
          if (data.type === "error") return fail(new Error(data.message));
          if (data.type === "ready") {
            this.connections = data.connections;
            this.cancelInit = null;
            resolve();
            return;
          }
          this.hands = assignHands(data.hands, this.hands);
          this.timestamp = data.timestamp;
          this.scheduleFrame(worker, fail);
        };
        const base = new URL(import.meta.env.BASE_URL, document.baseURI);
        worker.postMessage({
          type: "init",
          runtime: new URL("mediapipe-runtime", base).href,
          model: new URL("models/hand_landmarker.task", base).href,
        });
      });
      await this.camera.start(fail);
      this.scheduleFrame(worker, fail);
    } catch (error) {
      if (this.worker === worker) this.stop();
      throw error;
    }
  }

  // Only capture another frame once the previous result has arrived.
  // This skips stale camera frames if inference falls behind.
  scheduleFrame(worker, fail) {
    if (this.worker !== worker) return;
    this.frameCallback = this.camera.video.requestVideoFrameCallback(
      async (timestamp) => {
        let frame;
        try {
          frame = await createImageBitmap(this.camera.video);
          if (this.worker !== worker) {
            frame.close();
            return;
          }
          worker.postMessage({ type: "frame", frame, timestamp }, [frame]);
        } catch (error) {
          frame?.close();
          fail(error);
        }
      },
    );
  }

  stop(reason = new DOMException("Tracking stopped.", "AbortError")) {
    this.cancelInit?.(reason);
    this.cancelInit = null;
    if (this.frameCallback !== null)
      this.camera.video.cancelVideoFrameCallback(this.frameCallback);
    this.frameCallback = null;
    this.camera.stop();
    this.worker?.terminate();
    this.worker = null;
    this.hands = [];
    this.timestamp = null;
  }
}
