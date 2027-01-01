/**
 * This file is for #SN-12
 * Epic: E3 (slicing)
 *
 * Slicing shapes.
 */
import { SPLIT_SPEED } from "../config.js";

// Rotate the swipe by 90 degrees to push the halves apart. Shape positions
// measure y upwards in screen heights, while SPLIT_SPEED uses screen widths.
export function sliceShape(shape, cutAngle, aspect, offset = 0) {
  const nx = -Math.sin(cutAngle);
  const ny = Math.cos(cutAngle);
  const [low, high] = projectedBounds(shape, nx, ny);
  // Keep at least 12% of the projected span on each side of a grazing cut.
  const margin = (high - low) * 0.12;
  const cutOffset = Math.max(low + margin, Math.min(high - margin, offset));
  return [-1, 1].map((side) => ({
    ...shape,
    cutAngle,
    cutOffset,
    side,
    vx: shape.vx + side * nx * SPLIT_SPEED,
    vy: shape.vy - side * ny * SPLIT_SPEED * aspect,
    spin: 0,
  }));
}

// Measure the rotated model along the cut normal in screen heights.
// Undo drawShape's rotations on the normal instead of rotating every vertex.
function projectedBounds({ kind, angle, radius }, nx, ny) {
  const turn = angle * 0.7;
  const x = nx * Math.cos(turn) + ny * Math.sin(angle) * Math.sin(turn);
  const y = ny * Math.cos(angle);
  const z = nx * Math.sin(turn) - ny * Math.sin(angle) * Math.cos(turn);
  const square = Math.abs(x) + Math.abs(z);
  if (kind?.name === "pyramid") {
    const tip = -0.9 * y;
    const base = 0.6 * y;
    return [
      radius * Math.min(tip, base - 0.65 * square),
      radius * Math.max(tip, base + 0.65 * square),
    ];
  }
  let extent = 0.8; // sphere
  if (kind?.name === "cube") extent = 0.6 * (square + Math.abs(y));
  if (kind?.name === "cylinder")
    extent = 0.55 * Math.hypot(x, z) + 0.75 * Math.abs(y);
  return [-radius * extent, radius * extent];
}
