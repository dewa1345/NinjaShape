/**
 * This file is for #SN-13
 *
 * Tests for src/gameplay/shapes.js
 */
import { expect, test } from "vitest";
import { SPAWN_POINTS } from "../src/config.js";
import { ShapeSpawner } from "../src/gameplay/shapes.js";

const STEP = 1 / 60;

function play(spawner, seconds, onStep = () => {}) {
  for (let i = 0; i < seconds / STEP; i++) {
    spawner.update(STEP);
    onStep(spawner.shapes);
  }
}

function startedSpawner() {
  const spawner = new ShapeSpawner();
  spawner.startRound();
  return spawner;
}

test("launches shapes only while the round is running", () => {
  const spawner = new ShapeSpawner();
  play(spawner, 3);
  expect(spawner.shapes).toHaveLength(0);

  spawner.startRound();
  const seen = new Set();
  play(spawner, 30, (shapes) => shapes.forEach((shape) => seen.add(shape)));
  expect(seen.size).toBeGreaterThan(30);

  spawner.endRound();
  play(spawner, 5);
  expect(spawner.shapes).toHaveLength(0);
});

test("uses all 5 spawn points below the screen and several kinds", () => {
  const spawner = new ShapeSpawner();
  for (let i = 0; i < 300; i++) spawner.launch();
  const points = new Set(spawner.shapes.map((shape) => shape.x));
  const kinds = new Set(spawner.shapes.map((shape) => shape.kind.name));
  expect([...points].sort()).toEqual(SPAWN_POINTS);
  expect(kinds.size).toBe(4);
  expect(spawner.shapes.every((shape) => shape.y < 0 && shape.vy > 0)).toBe(
    true,
  );
});

test("a shape curves up, falls back down and is removed off screen", () => {
  for (let i = 0; i < 100; i++) {
    const spawner = startedSpawner();
    spawner.update(0);
    spawner.endRound();
    const [shape] = spawner.shapes;
    const startX = shape.x;
    let peak = 0;
    play(spawner, 5, () => (peak = Math.max(peak, shape.y)));

    expect(peak).toBeGreaterThan(0.6);
    expect(peak).toBeLessThan(0.9);
    expect(Math.abs(shape.x - startX)).toBeGreaterThan(0.05);
    expect(shape.x).toBeGreaterThan(0);
    expect(shape.x).toBeLessThan(1);
    expect(shape.y).toBeLessThanOrEqual(-shape.radius);
    expect(spawner.shapes).toHaveLength(0);
  }
});

test("a sliced shape becomes two halves that move apart and fall away", () => {
  const spawner = startedSpawner();
  spawner.update(0);
  spawner.endRound();
  play(spawner, 1);
  spawner.slice(spawner.shapes[0]);
  expect(spawner.shapes).toHaveLength(0);
  expect(spawner.pieces).toHaveLength(2);

  play(spawner, 0.5);
  const [left, right] = spawner.pieces;
  expect(right.x - left.x).toBeGreaterThan(0.05);

  play(spawner, 5);
  expect(spawner.pieces).toHaveLength(0);
});
