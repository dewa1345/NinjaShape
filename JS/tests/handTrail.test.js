/**
 * This file is for #SN-18
 *
 * Tests for src/slicing/handTrail.js
 */
import { expect, test } from "vitest";
import { TRAIL_TIME } from "../src/config.js";
import { HandTrail } from "../src/slicing/handTrail.js";
import { SwipeDetector } from "../src/slicing/swipeDetector.js";

const FRAME = 33; // milliseconds between camera frames

// Screen positions from 0 to 1. The camera image is mirrored.
const hand = (x, y = 0.5) => ({
  position: { x: 1 - x, y },
  landmarks: { 12: { x: 1 - x, y: y - 0.1 } },
});

// Feeds one list of hands per camera frame. Returns the trail's steps after
// each frame as [from, to] positions across the screen, newest first.
function play(frames) {
  const detector = new SwipeDetector();
  const trail = new HandTrail();
  return frames.map((hands, i) => {
    detector.update(hands, i * FRAME, [], 1);
    trail.update(detector, i * FRAME);
    return trail.steps.map(({ from, to }) =>
      [from, to].map(({ points }) => Number(points[0].x.toFixed(2))),
    );
  });
}

test("the trail follows the path of a moving hand", () => {
  const frames = play([[hand(0.2)], [hand(0.3)], [hand(0.4)]]);
  expect(frames.at(-1)).toEqual([
    [0.3, 0.4],
    [0.2, 0.3],
  ]);
});

test("a lost hand's trail disappears and does not jump when it returns", () => {
  const frames = play([
    [hand(0.2)],
    [hand(0.3)],
    [],
    [hand(0.8)],
    [hand(0.85)],
  ]);
  expect(frames).toEqual([[], [[0.2, 0.3]], [], [], [[0.8, 0.85]]]);
});

test("losing one hand keeps the other hand's trail", () => {
  const frames = play([
    [hand(0.1, 0.3), hand(0.9, 0.8)],
    [hand(0.2, 0.3), hand(0.8, 0.8)],
    [hand(0.3, 0.3)],
  ]);
  expect(frames[1]).toHaveLength(2);
  expect(frames[2]).toEqual([
    [0.2, 0.3],
    [0.1, 0.2],
  ]);
});

test("the trail fades out after the hand stops", () => {
  const detector = new SwipeDetector();
  const trail = new HandTrail();
  detector.update([hand(0.2)], 0, [], 1);
  detector.update([hand(0.4)], FRAME, [], 1);
  trail.update(detector, FRAME);
  expect(trail.steps).toHaveLength(1);
  trail.update(detector, FRAME + TRAIL_TIME);
  expect(trail.steps).toHaveLength(0);
});
