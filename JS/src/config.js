/**
 * Game settings: starting HP, cooldown duration, gravity.
 *
 * No SN ticket assigned.
 */

// Distances are fractions of the screen, so the arcs fit any window size.
// Heights use the screen height and horizontal positions use the width.
export const GRAVITY = 0.9; // screen heights per second squared

// SN-13: spawn mechanic
export const SPAWN_POINTS = [0.1, 0.3, 0.5, 0.7, 0.9]; // left to right
export const SPAWN_INTERVAL = 0.9; // seconds between launches
export const SHAPE_RADIUS = 0.09;
export const PEAK_HEIGHT = { min: 0.65, max: 0.88 };
export const SIDEWAYS_DRIFT = { min: 0.08, max: 0.25 };

// SN-11: slicing. Speeds and distances are in screen heights.
export const MIN_SWIPE_SPEED = 1; // per second; slower hands do not slice
export const HAND_REACH = 0.07; // how close the palm or fingers must pass
export const MAX_TRACKING_GAP = 400; // ms a hand may be lost during a swipe
export const SPLIT_SPEED = 0.1; // screen widths per second, for each half

// SN-18: hand trail
export const TRAIL_TIME = 300; // ms until the trail fades out
