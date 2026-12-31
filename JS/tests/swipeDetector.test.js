/**
 * This file is for #SN-11
 *
 * Tests for src/slicing/swipeDetector.js
 */
import { expect, test } from "vitest";
import { SwipeDetector } from "../src/slicing/swipeDetector.js";

const FRAME = 33; // milliseconds between camera frames
const shapeAt = (x, y) => ({ x, y, radius: 0.09 });

// Screen positions from 0 to 1, with y going down. The camera image is mirrored.
const hand = (id, x, y, fingers = { x, y }) => ({
  id,
  position: { x: 1 - x, y },
  landmarks: { 12: { x: 1 - fingers.x, y: fingers.y } },
});

// Feeds one list of hands per camera frame and collects the sliced shapes.
function play(frames, shapes) {
  const detector = new SwipeDetector();
  return new Set(
    frames.flatMap((hands, i) =>
      detector
        .update(hands, i * FRAME, shapes, 16 / 9)
        .map(({ shape }) => shape),
    ),
  );
}

test("a swipe slices the shape it crosses and no other", () => {
  const crossed = shapeAt(0.5, 0.5);
  const missed = shapeAt(0.5, 0.9);
  const frames = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map((x) => [hand(0, x, 0.5)]);
  expect([...play(frames, [crossed, missed])]).toEqual([crossed]);
});

test("a swipe still counts when tracking drops out over the shape", () => {
  const shape = shapeAt(0.5, 0.5);
  const frames = [[hand(0, 0.2, 0.5)], [], [], [hand(0, 0.8, 0.5)]];
  expect(play(frames, [shape]).size).toBe(1);
});

test("a swipe still counts when the tracker mistakes left for right", () => {
  const shape = shapeAt(0.5, 0.5);
  const frames = [0.2, 0.4, 0.6, 0.8].map((x, i) => [hand(i % 2, x, 0.5)]);
  expect(play(frames, [shape]).size).toBe(1);
});

test("the fingers can slice while the palm stays in place", () => {
  const shape = shapeAt(0.5, 0.6); // shapes measure height from the bottom
  const frames = [0.3, 0.45, 0.6, 0.7].map((x) => [
    hand(0, 0.5, 0.8, { x, y: 0.4 }),
  ]);
  expect(play(frames, [shape]).size).toBe(1);
});

test("the whole blade between the palm and the fingertip can slice", () => {
  const shape = shapeAt(0.5, 0.5);
  const frames = [0.3, 0.45, 0.6, 0.7].map((x) => [
    hand(0, x, 0.9, { x, y: 0.1 }),
  ]);
  expect(play(frames, [shape]).size).toBe(1);
});

test("horizontal, vertical and diagonal swipes all slice", () => {
  const steps = [0.2, 0.4, 0.6, 0.8];
  const directions = [
    (step) => [step, 0.5],
    (step) => [0.5, step],
    (step) => [step, step],
    (step) => [step, 1 - step],
  ];
  for (const direction of directions) {
    const frames = steps.map((step) => [hand(0, ...direction(step))]);
    expect(play(frames, [shapeAt(0.5, 0.5)]).size).toBe(1);
  }
});

test("reports when the hand crossed the shape", () => {
  const detector = new SwipeDetector();
  const shape = shapeAt(0.5, 0.5);
  detector.update([hand(0, 0.2, 0.5)], 1000, [shape], 16 / 9);
  const hits = detector.update([hand(0, 0.8, 0.5)], 1200, [shape], 16 / 9);
  expect(hits).toHaveLength(1);
  expect(hits[0].crossedAt).toBeCloseTo(1100);
});

test("a hand that is still or drifting slowly does not slice", () => {
  const shape = shapeAt(0.5, 0.5);
  const shaking = Array.from({ length: 60 }, (_, i) => [
    hand(0, 0.5 + (i % 2) * 0.005, 0.5),
  ]);
  const drifting = Array.from({ length: 60 }, (_, i) => [
    hand(0, 0.4 + i * 0.003, 0.5),
  ]);
  expect(play(shaking, [shape]).size).toBe(0);
  expect(play(drifting, [shape]).size).toBe(0);
});

test("both hands can slice different shapes at the same time", () => {
  const shapes = [shapeAt(0.25, 0.7), shapeAt(0.75, 0.3)];
  const frames = [0, 0.1, 0.2, 0.3].map((moved) => [
    hand(0, 0.1 + moved, 0.3),
    hand(1, 0.9 - moved, 0.7),
  ]);
  expect(play(frames, shapes).size).toBe(2);
});

test("still hands do not slice when the tracker swaps their ids", () => {
  const frames = [
    [hand(0, 0.2, 0.5), hand(1, 0.8, 0.5)],
    [hand(1, 0.2, 0.5), hand(0, 0.8, 0.5)],
  ];
  expect(play(frames, [shapeAt(0.5, 0.5)]).size).toBe(0);
});

test("two hands swiping the same way are not mixed up", () => {
  const detector = new SwipeDetector();
  detector.update([hand(0, 0.2, 0.4), hand(1, 0.35, 0.7)], 0, [], 16 / 9);
  detector.update([hand(0, 0.45, 0.4), hand(1, 0.6, 0.7)], FRAME, [], 16 / 9);
  expect(detector.pairs).toHaveLength(2);
  for (const { from, to } of detector.pairs)
    expect(to.points[0].y).toBeCloseTo(from.points[0].y);
});
