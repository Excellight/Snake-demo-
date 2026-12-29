// Keyboard, swipe, and touch-pad controls.
const keyDirections = {
  ArrowUp: "up", w: "up", W: "up",
  ArrowDown: "down", s: "down", S: "down",
  ArrowLeft: "left", a: "left", A: "left",
  ArrowRight: "right", d: "right", D: "right",
};

document.addEventListener("keydown", (event) => {
  const direction = keyDirections[event.key];
  if (!direction || !isGamePageOpen()) return;
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
  event.preventDefault();
  if (event.key === " " && gamePhase === "running") {
    togglePause();
    return;
  }
  requestDirection(direction);
});

document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || !isGamePageOpen()) return;
  event.preventDefault();
  togglePause();
});

let swipeStart = null;
canvas.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" || profile.settings.swipeControls === false) return;
  swipeStart = { x: event.clientX, y: event.clientY };
});

canvas.addEventListener("pointerup", (event) => {
  if (!swipeStart || profile.settings.swipeControls === false) { swipeStart = null; return; }
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
  requestDirection(Math.abs(dx) > Math.abs(dy)
    ? (dx > 0 ? "right" : "left")
    : (dy > 0 ? "down" : "up"));
});

document.querySelector(".touch-controls").addEventListener("click", (event) => {
  const control = event.target.closest("[data-direction]");
  if (control) requestDirection(control.dataset.direction);
});
