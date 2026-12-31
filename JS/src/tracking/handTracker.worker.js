/** SN-10: run synchronous MediaPipe inference outside the p5 draw loop. */
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

let landmarker;

// The wrist and four finger bases stay together when the fingers curl.
function palmCenter(landmarks) {
  const center = { x: 0, y: 0, z: 0 };
  const palm = [0, 5, 9, 13, 17];
  for (const index of palm) {
    center.x += landmarks[index].x / palm.length;
    center.y += landmarks[index].y / palm.length;
    center.z += landmarks[index].z / palm.length;
  }
  return center;
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === "init") {
      const files = await FilesetResolver.forVisionTasks(data.runtime, true);
      landmarker = await HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: data.model, delegate: "GPU" },
        runningMode: "VIDEO",
        numHands: 2,
        canvas: new OffscreenCanvas(1, 1),
      });
      self.postMessage({
        type: "ready",
        connections: HandLandmarker.HAND_CONNECTIONS,
      });
      return;
    }
    const { landmarks, handedness } = landmarker.detectForVideo(
      data.frame,
      data.timestamp,
    );
    const hands = landmarks.map((points, i) => ({
      landmarks: points,
      handedness: handedness[i][0].categoryName,
      position: palmCenter(points),
    }));
    self.postMessage({ type: "result", hands, timestamp: data.timestamp });
  } catch (error) {
    self.postMessage({ type: "error", message: error.message });
  } finally {
    data.frame?.close();
  }
};
