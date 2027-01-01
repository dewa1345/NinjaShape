# NinjaShape

Each file in `src/` has a comment at the top naming the SN ticket it belongs to.

## SN-10 webcam hand tracking

From `JS/`, run `npm ci` and `npm run dev`. Open
`/dev/hand-tracking.html` on the printed localhost URL in a recent desktop
browser and allow camera access. The mirrored preview uses the same webcam
stream as the tracker. The camera requests widescreen video. The preview fills
the panel by cropping the edges when the aspect ratios differ. Colored lines
connect the 21 landmarks of each hand.
Choose **Continue** to open the game page and start a round.
Leaving the setup page releases the webcam. Use the browser's Back button
to return to setup.

Import `HandTracker` and `toScreen` from `src/tracking/handTracker.js`.
Create a tracker, await `tracker.start()`, and read `tracker.hands` in the draw
loop. Each completed inference replaces the array, including with an empty array
when both hands leave. Each hand exposes a numeric slot `id`, the model's
`handedness` label, all 21 camera-space `landmarks`, and a palm `position`
averaged from the wrist and four finger bases (indices 0, 5, 9, 13, 17).
`tracker.connections` lists the landmark pairs to draw for each hand.
Slots use handedness and wrist proximity across adjacent results.
They are estimates and can switch under occlusion. `tracker.timestamp` is the
camera frame callback time in milliseconds on the performance clock.

`toScreen(point, width, height)` maps normalized x/y to mirrored canvas pixels
from the top left. In p5 WEBGL subtract half the canvas width and height.
Landmark z remains in MediaPipe's relative depth units. Call `tracker.stop()`
when leaving the scene. Startup failures reject the start promise. Pass an error
callback to `start` to handle runtime failures such as camera disconnection.

The worker loads the local hand model and npm-provided WASM runtime. The dev
and build scripts prepare the runtime automatically. Tracking requires camera
access on localhost or HTTPS and browser support for video frame callbacks,
transferable image bitmaps, and worker-side WebGL with OffscreenCanvas.

## SN-13 spawn mechanic

The game page starts a round when it loads. `ShapeSpawner` in
`src/gameplay/shapes.js` launches a shape from one of five points along the
bottom, moves it in an arc, and removes it once it falls off the screen.
Read `spawner.shapes` for the shapes in play. Call `startRound()` and
`endRound()` to control launching. No ending is wired up yet, so a round runs
until the player leaves the page. Speeds, spawn points and timing are in
`src/config.js`.

## SN-19 live camera preview

The game page starts its own `HandTracker` and shows a small mirrored webcam
window on the right, below the row reserved for HP, score and power-ups.
`CameraPreview` in `src/tracking/cameraPreview.js` draws the tracked hands over
the video. The window appears once the camera is on and hides if it stops.

## SN-11 swipe to slice

The hand cuts like a knife. `SwipeDetector` in `src/slicing/swipeDetector.js`
treats the line from the palm to the middle fingertip as a blade and returns the
shapes that a fast enough swipe passes through, in any direction. Keeping the
fingers together works best but is not required.

Press **T** in the game for testing mode. It shows the number of slices since it
was turned on and their delay, measured from the moment the hand crossed the
shape to the drawn cut. It does not include the webcam's own lag. Swipe speed
and reach are in `src/config.js`.

## SN-12 directional slicing

The cut follows the smoothed path of the palm or the part of the blade that
hit the shape. Off-center swipes make unequal pieces. Cuts near an edge move
inward just enough to leave at least 12% of the projected width on either side.
The halves keep the shape's motion and
separate perpendicular to the cut. A horizontal swipe sends them up and down,
a vertical swipe sends them left and right, and diagonals follow the swipe angle.

## SN-18 hand trail

`HandTrail` in `src/slicing/handTrail.js` draws a white line where each hand's
blade is and a mint trail over the area it has just swept through. It uses the
same positions as `SwipeDetector`, so what the player sees is what can slice.
The trail fades after `TRAIL_TIME` in `src/config.js`. It disappears as soon as
the hand is no longer detected, and a returning hand starts a fresh trail.
