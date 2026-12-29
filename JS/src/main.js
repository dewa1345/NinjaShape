/**
 * Entry point + game loop.
 *
 * No SN ticket assigned.
 */
import p5 from "p5";
import { drawShape, ShapeSpawner } from "./gameplay/shapes.js";

const spawner = new ShapeSpawner();

new p5((p) => {
  p.setup = () => {
    p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL);
    p.ortho(); // Perspective would stretch shapes near the screen edges.
    spawner.startRound();
  };

  p.draw = () => {
    // Cap the step so shapes do not jump after the tab was in the background.
    spawner.update(Math.min(p.deltaTime / 1000, 0.1));

    p.clear();
    p.ambientLight(130);
    p.directionalLight(200, 200, 200, 0.4, 0.6, -1);
    for (const shape of spawner.shapes) drawShape(p, shape);
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    p.ortho();
  };
});
