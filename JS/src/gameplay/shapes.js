/**
 * This file is for #SN-13
 * Epic: E4 (gameplay)
 *
 * Shapes.
 */
import {
  GRAVITY,
  PEAK_HEIGHT,
  SHAPE_RADIUS,
  SIDEWAYS_DRIFT,
  SPAWN_INTERVAL,
  SPAWN_POINTS,
} from "../config.js";
import { sliceShape } from "../slicing/sliceShape.js";

// Red and pentagons are reserved for the bomb (SN-14).
export const SHAPE_KINDS = [
  { name: "cube", color: "#25c8ff" },
  { name: "sphere", color: "#ffd23f" },
  { name: "pyramid", color: "#5dee7a" },
  { name: "cylinder", color: "#b57bff" },
];

/**
 * Launches shapes while a round is running and moves them along their arcs.
 * A shape's x runs from 0 (left) to 1 (right), and y from 0 (bottom) to 1 (top).
 */
export class ShapeSpawner {
  shapes = [];
  pieces = []; // halves of sliced shapes, which cannot be sliced again
  running = false;
  untilNextLaunch = 0;
  lastPoint = null;
  lastKind = null;

  constructor(random = Math.random) {
    this.random = random;
  }

  startRound() {
    this.shapes = [];
    this.pieces = [];
    this.untilNextLaunch = 0;
    this.running = true;
  }

  // Shapes already in the air finish their fall.
  endRound() {
    this.running = false;
  }

  update(seconds) {
    for (const shape of [...this.shapes, ...this.pieces]) {
      shape.x += shape.vx * seconds;
      shape.y += shape.vy * seconds - (GRAVITY * seconds ** 2) / 2;
      shape.vy -= GRAVITY * seconds;
      shape.angle += shape.spin * seconds;
    }
    const inPlay = (shape) => shape.vy > 0 || shape.y > -shape.radius;
    this.shapes = this.shapes.filter(inPlay);
    this.pieces = this.pieces.filter(inPlay);

    if (!this.running) return;
    this.untilNextLaunch -= seconds;
    if (this.untilNextLaunch <= 0) {
      this.launch();
      this.untilNextLaunch += SPAWN_INTERVAL;
    }
  }

  launch() {
    const x = (this.lastPoint = this.pickOther(SPAWN_POINTS, this.lastPoint));
    const kind = (this.lastKind = this.pickOther(SHAPE_KINDS, this.lastKind));
    const y = -SHAPE_RADIUS;
    const vy = Math.sqrt(2 * GRAVITY * (this.between(PEAK_HEIGHT) - y));
    const flightTime = (2 * vy) / GRAVITY;

    // Drift sideways, turning back toward the middle if it would leave the screen.
    let drift = this.between(SIDEWAYS_DRIFT) * (this.random() < 0.5 ? -1 : 1);
    if (x + drift < 0.05 || x + drift > 0.95) drift = -drift;

    this.shapes.push({
      kind,
      x,
      y,
      vx: drift / flightTime,
      vy,
      radius: SHAPE_RADIUS,
      angle: this.between({ min: 0, max: Math.PI * 2 }),
      spin: this.between({ min: 1, max: 2.5 }),
    });
  }

  // Keep the original vertical split for callers without a swipe.
  slice(shape, cutAngle = -Math.PI / 2, aspect = 1, cutOffset = 0) {
    this.shapes = this.shapes.filter((other) => other !== shape);
    this.pieces.push(...sliceShape(shape, cutAngle, aspect, cutOffset));
  }

  between({ min, max }) {
    return min + this.random() * (max - min);
  }

  pickOther(options, previous) {
    const choices = options.filter((option) => option !== previous);
    return choices[Math.floor(this.random() * choices.length)];
  }
}

/** Draws one shape, or half of a sliced one, on a p5 WEBGL canvas, whose origin is the center. */
export function drawShape(p, shape) {
  const radius = shape.radius * p.height;
  p.push();
  p.translate((shape.x - 0.5) * p.width, (0.5 - shape.y) * p.height);
  // Rotate only the clipping mask so the model keeps its pose at impact.
  if (shape.side)
    p.clip(() => {
      const size = radius * 1.2;
      p.push();
      p.rotateZ(shape.cutAngle);
      const edge = shape.cutOffset * p.height;
      const top = shape.side < 0 ? -size : edge;
      const bottom = shape.side < 0 ? edge : size;
      p.rect(-size, top, size * 2, bottom - top);
      p.pop();
    });
  p.rotateX(shape.angle);
  p.rotateY(shape.angle * 0.7);
  p.noStroke();
  p.fill(shape.kind.color);
  if (shape.kind.name === "cube") p.box(radius * 1.2);
  if (shape.kind.name === "sphere") p.sphere(radius * 0.8);
  if (shape.kind.name === "pyramid") drawPyramid(p, radius);
  if (shape.kind.name === "cylinder") p.cylinder(radius * 0.55, radius * 1.5);
  p.pop();
}

// p5's cone shades its sides smoothly, so build flat faces for crisp edges.
function drawPyramid(p, radius) {
  const base = radius * 0.65;
  const bottom = radius * 0.6;
  const top = -radius * 0.9;
  const slope = bottom - top;
  const corners = [
    [-base, -base],
    [base, -base],
    [base, base],
    [-base, base],
  ];
  p.beginShape(p.TRIANGLES);
  corners.forEach(([x, z], i) => {
    const [nextX, nextZ] = corners[(i + 1) % 4];
    const outX = (x + nextX) / 2;
    const outZ = (z + nextZ) / 2;
    p.normal((outX / base) * slope, -base, (outZ / base) * slope);
    p.vertex(0, top, 0);
    p.vertex(x, bottom, z);
    p.vertex(nextX, bottom, nextZ);
    p.normal(0, 1, 0);
    p.vertex(0, bottom, 0);
    p.vertex(x, bottom, z);
    p.vertex(nextX, bottom, nextZ);
  });
  p.endShape();
}
