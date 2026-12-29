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
