/**
 * Testing mode: shows the slice delay (SN-11). Press T to turn it on or off.
 *
 * No SN ticket assigned.
 */
export class TestingMode {
  element = document.createElement("output");
  delays = [];

  constructor() {
    this.element.className = "testing-mode";
    this.element.hidden = true;
    window.addEventListener("keydown", (event) => {
      if (event.key.toLowerCase() === "t" && !event.repeat) this.toggle();
    });
  }

  // Turning it on starts a new count, ready for a set of 20 attempts.
  toggle() {
    this.element.hidden = !this.element.hidden;
    this.delays = [];
    this.show();
  }

  // The delay runs from the hand crossing the shape to the drawn cut.
  recordSlice(delay) {
    this.delays.push(delay);
    this.show();
  }

  show() {
    const count = this.delays.length;
    const total = this.delays.reduce((sum, delay) => sum + delay, 0);
    const ms = (delay) => (count ? `${Math.round(delay)} ms` : "-");
    this.element.textContent = [
      "TESTING MODE",
      `Shapes sliced: ${count}`,
      `Last delay: ${ms(this.delays.at(-1))}`,
      `Average delay: ${ms(total / count)}`,
    ].join("\n");
  }
}
