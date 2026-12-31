/**
 * This file is for #SN-18
 * Epic: E3 (slicing)
 *
 * Hand trail.
 */
import { TRAIL_TIME } from "../config.js";

const FRONT = 400; // depth that keeps the trail in front of the shapes

/** Shows where each hand's blade is and the area it has just swept through. */
export class HandTrail {
  steps = []; // newest first

  // Keeps only the steps that lead up to a hand that is still tracked, so a
  // lost hand's trail disappears and a returning hand starts a fresh one.
  update({ hands, steps }, now) {
    const connected = new Set(hands);
    this.steps = [...new Set([...steps, ...this.steps])].filter(
      ({ from, to }) => {
        if (!connected.has(to)) return false;
        connected.add(from);
        return now - to.timestamp < TRAIL_TIME;
      },
    );
  }

  // Uses the swipe detector's own positions, so the trail shows what can slice.
  draw(p, swipeDetector) {
    const now = performance.now();
    this.update(swipeDetector, now);

    const place = ({ x, y }) => [
      x * p.height - p.width / 2,
      y * p.height - p.height / 2,
    ];
    p.push();
    p.noLights();
    p.translate(0, 0, FRONT);
    p.noStroke();
    for (const { from, to } of this.steps) {
      const strength = 1 - (now - to.timestamp) / TRAIL_TIME;
      p.fill(85, 255, 225, 150 * strength);
      const corners = [from.points[0], from.points.at(-1)];
      corners.push(to.points.at(-1), to.points[0]);
      p.quad(...corners.flatMap(place));
    }
    p.translate(0, 0, 1);
    p.stroke(255);
    p.strokeWeight(8);
    for (const { points } of swipeDetector.hands)
      p.line(...place(points[0]), ...place(points.at(-1)));
    p.pop();
  }
}
