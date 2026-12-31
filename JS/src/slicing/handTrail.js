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
  steps = [];

  // Uses the swipe detector's own positions, so the trail shows what can slice.
  draw(p, swipeDetector) {
    const now = performance.now();
    const isRecent = ({ to }) => now - to.timestamp < TRAIL_TIME;
    this.steps = [...new Set([...this.steps, ...swipeDetector.pairs])].filter(
      isRecent,
    );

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
    for (const { to } of swipeDetector.pairs.filter(isRecent))
      p.line(...place(to.points[0]), ...place(to.points.at(-1)));
    p.pop();
  }
}
