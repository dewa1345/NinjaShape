/**
 * This file is for #SN-11
 * Epic: E3 (slicing)
 *
 * Swipe detection.
 */
import { HAND_REACH, MAX_TRACKING_GAP, MIN_SWIPE_SPEED } from "../config.js";
import { toScreen } from "../tracking/handTracker.js";

const MIDDLE_FINGERTIP = 12; // MediaPipe landmark index
const BLADE_STEPS = [0, 0.25, 0.5, 0.75, 1]; // from the palm to the fingertip

/** Finds the shapes that a fast-moving hand has just passed through. */
export class SwipeDetector {
  lastTimestamp = null;
  lastSeen = []; // where and when each hand was last tracked
  // For the hand trail (SN-18):
  hands = []; // the hands in the latest camera result
  steps = []; // how they moved since the result just before it

  // Distances are in screen heights, so `aspect` is the screen width / height.
  // Each hit includes the crossing time in ms and the screen angle in radians.
  update(hands, timestamp, shapes, aspect) {
    // The game draws more often than the camera delivers new hand positions.
    if (timestamp === this.lastTimestamp) return [];
    const previousTimestamp = this.lastTimestamp;
    this.lastTimestamp = timestamp;

    // A blurry swipe can lose the hand for a moment, so allow a short gap.
    const previous = this.lastSeen.filter(
      (hand) => timestamp - hand.timestamp <= MAX_TRACKING_GAP,
    );
    const current = hands.map((hand) => ({
      timestamp,
      points: bladePoints(hand, aspect),
    }));
    const pairs = pairNearest(previous, current);
    const followed = new Set(pairs.map(({ from }) => from));
    this.lastSeen = [
      ...current,
      ...previous.filter((hand) => !followed.has(hand)),
    ];

    this.hands = current;
    // A swipe may bridge a short tracking gap, but the trail must not.
    this.steps = pairs.filter(
      ({ from }) => from.timestamp === previousTimestamp,
    );

    const swipes = pairs.flatMap(({ from, to }) => {
      const duration = to.timestamp - from.timestamp;
      // Smooth only the cut path. Keep the raw blade for hit timing and trails.
      const previousPath = from.timestamp === previousTimestamp && from.path;
      const path = previousPath || from.points;
      const travel = distance(from.points[0], to.points[0]);
      const weight = 1 - Math.exp(-duration / (travel > 0.012 ? 19 : 38));
      to.path = to.points.map((point, i) => ({
        x: path[i].x + weight * (point.x - path[i].x),
        y: path[i].y + weight * (point.y - path[i].y),
      }));
      return from.points
        .map((start, i) => ({
          start,
          end: to.points[i],
          pathStart: path[i],
          pathEnd: to.path[i],
          from,
          duration,
        }))
        .filter(
          ({ start, end }) =>
            distance(start, end) >= (MIN_SWIPE_SPEED * duration) / 1000,
        );
    });

    return shapes.flatMap((shape) => {
      const center = { x: shape.x * aspect, y: 1 - shape.y };
      let hit;
      let nearest = shape.radius + HAND_REACH;
      for (const swipe of swipes) {
        const { start, end, from, duration, pathStart, pathEnd } = swipe;
        const t = closestMoment(center, start, end);
        const hand = {
          x: start.x + t * (end.x - start.x),
          y: start.y + t * (end.y - start.y),
        };
        const gap = distance(center, hand);
        if (gap > nearest) continue;
        nearest = gap;
        const cutAngle = Math.atan2(
          pathEnd.y - pathStart.y,
          pathEnd.x - pathStart.x,
        );
        // Signed perpendicular distance from the shape center to the swipe.
        const cutOffset =
          (pathStart.y - center.y) * Math.cos(cutAngle) -
          (pathStart.x - center.x) * Math.sin(cutAngle);
        hit = {
          shape,
          crossedAt: from.timestamp + t * duration,
          cutAngle,
          cutOffset,
        };
        // Prefer the palm, then a blade point that actually reaches the shape.
        if (gap <= shape.radius) break;
      }
      return hit ? [hit] : [];
    });
  }
}

// The hand cuts like a knife: along the line from the palm to the fingertip.
function bladePoints(hand, aspect) {
  const palm = toScreen(hand.position, aspect, 1);
  const tip = toScreen(hand.landmarks[MIDDLE_FINGERTIP], aspect, 1);
  return BLADE_STEPS.map((step) => ({
    x: palm.x + step * (tip.x - palm.x),
    y: palm.y + step * (tip.y - palm.y),
  }));
}

// Match hands by position. The tracker's ids depend on its left/right guess,
// which often flips while a hand is blurred in the middle of a swipe.
// With two hands, the match with the least total movement keeps them apart.
function pairNearest(previous, current) {
  const [first, second] = current;
  if (!first) return [];
  const options =
    second && previous.length > 1
      ? previous.flatMap((a) =>
          previous
            .filter((b) => b !== a)
            .map((b) => [
              { from: a, to: first },
              { from: b, to: second },
            ]),
        )
      : previous.flatMap((from) => current.map((to) => [{ from, to }]));
  options.sort((a, b) => totalMovement(a) - totalMovement(b));
  return options[0] ?? [];
}

function totalMovement(pairs) {
  return pairs.reduce(
    (sum, { from, to }) => sum + distance(from.points[0], to.points[0]),
    0,
  );
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// How far along the path (0 to 1) the hand came closest to the point. Checking
// the whole path catches shapes that are skipped between two camera frames.
function closestMoment(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const along =
    ((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx * dx + dy * dy);
  return Math.max(0, Math.min(1, along));
}
