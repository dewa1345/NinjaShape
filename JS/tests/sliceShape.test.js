/** SN-12: directional slicing from hand movement to flying pieces. */
import { expect, test } from "vitest";
import { ShapeSpawner } from "../src/gameplay/shapes.js";
import { SwipeDetector } from "../src/slicing/swipeDetector.js";

const aspect = 16 / 9;

// Use screen heights for both axes and mirror the camera's x coordinate.
function hand(x, y) {
  const position = { x: 1 - x / aspect, y };
  return { position, landmarks: { 12: position } };
}

test.each([
  ["horizontal", 0.2, 0],
  ["vertical", 0, -0.2],
  ["diagonal down", 0.2, 0.2],
  ["diagonal up", -0.2, 0.1],
])("%s swipe splits perpendicular to the cut", (_, dx, dy) => {
  const detector = new SwipeDetector();
  const spawner = new ShapeSpawner();
  const shape = { x: 0.5, y: 0.5, vx: 0.03, vy: 0.2, radius: 0.09, angle: 1 };
  spawner.shapes = [shape];
  detector.update([hand(aspect / 2 - dx, 0.5 - dy)], 0, [shape], aspect);
  const [hit] = detector.update([hand(aspect / 2, 0.5)], 33, [shape], aspect);
  spawner.slice(hit.shape, hit.cutAngle, aspect);

  expect(spawner.pieces.map((piece) => piece.side)).toEqual([-1, 1]);
  for (const piece of spawner.pieces) {
    expect(piece.cutAngle).toBeCloseTo(Math.atan2(dy, dx));
    // Measure the extra velocity in screen space relative to the original arc.
    const vx = (piece.vx - shape.vx) * aspect;
    const vy = shape.vy - piece.vy;
    expect(dx * vx + dy * vy).toBeCloseTo(0);
    expect(Math.sign(dx * vy - dy * vx)).toBe(piece.side);
  }
});

test("each hand gives its own direction to the shape it hits", () => {
  const detector = new SwipeDetector();
  const shapes = [0.25, 0.75].map((x) => ({ x, y: 0.5, radius: 0.09 }));
  const left = aspect / 4;
  const right = 3 * left;
  detector.update([hand(left - 0.2, 0.5), hand(right, 0.3)], 0, shapes, aspect);
  const hits = detector.update(
    [hand(left, 0.5), hand(right, 0.5)],
    33,
    shapes,
    aspect,
  );
  expect(hits.map((hit) => hit.cutAngle)).toEqual([0, Math.PI / 2]);
});

test("a swipe above the center cuts above the center", () => {
  const detector = new SwipeDetector();
  const shape = { x: 0.5, y: 0.5, radius: 0.09 };
  detector.update([hand(aspect / 2 - 0.2, 0.47)], 0, [shape], aspect);
  const [hit] = detector.update([hand(aspect / 2, 0.47)], 33, [shape], aspect);
  expect(hit.cutOffset).toBeCloseTo(-0.03, 6);
});

test("a noisy last frame has less influence on a horizontal cut", () => {
  const detector = new SwipeDetector();
  const shape = { x: 0.5, y: 0.5, radius: 0.09 };
  detector.update([hand(aspect / 2 - 0.2, 0.5)], 0, [], aspect);
  detector.update([hand(aspect / 2 - 0.1, 0.52)], 33, [], aspect);
  const [hit] = detector.update([hand(aspect / 2, 0.5)], 66, [shape], aspect);
  expect(Math.abs(hit.cutAngle)).toBeLessThan(Math.atan2(0.02, 0.1));
});

test("a grazing swipe leaves two visible pieces on an asymmetric pyramid", () => {
  const spawner = new ShapeSpawner();
  const shape = {
    kind: { name: "pyramid" },
    angle: 0,
    radius: 0.1,
    vx: 0,
    vy: 0,
  };
  spawner.shapes = [shape];
  spawner.slice(shape, 0, aspect, 0.12);
  // The pyramid spans -0.09 to 0.06. Leave 12% of that span below the cut.
  for (const piece of spawner.pieces)
    expect(piece.cutOffset).toBeCloseTo(0.06 - 0.15 * 0.12, 6);
});
