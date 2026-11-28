// Keyboard and mouse input for Gobble & Go.
// Exposes a tiny state object the game loop polls every frame.

export const keys = {
  jumpHeld: false,
  duckHeld: false,
  jumpPressed: false, // edge-triggered, cleared by the loop after use
  startPressed: false,
  pausePressed: false,
  mutePressed: false,
};

const JUMP_KEYS = new Set(["Space", "KeyW", "ArrowUp"]);
const DUCK_KEYS = new Set(["KeyS", "ArrowDown"]);

export function installInput(canvas) {
  window.addEventListener("keydown", (e) => {
    if (JUMP_KEYS.has(e.code)) {
      if (!keys.jumpHeld) keys.jumpPressed = true;
      keys.jumpHeld = true;
      e.preventDefault();
    } else if (DUCK_KEYS.has(e.code)) {
      keys.duckHeld = true;
      e.preventDefault();
    } else if (e.code === "Enter" || e.code === "KeyR") {
      keys.startPressed = true;
    } else if (e.code === "KeyP" || e.code === "Escape") {
      keys.pausePressed = true;
    } else if (e.code === "KeyM") {
      keys.mutePressed = true;
    }
  });

  window.addEventListener("keyup", (e) => {
    if (JUMP_KEYS.has(e.code)) keys.jumpHeld = false;
    if (DUCK_KEYS.has(e.code)) keys.duckHeld = false;
  });

  canvas.addEventListener("pointerdown", () => {
    keys.jumpPressed = true;
    keys.jumpHeld = true;
    keys.startPressed = true;
  });
  window.addEventListener("pointerup", () => {
    keys.jumpHeld = false;
  });

  // Losing focus should never leave a key stuck down.
  window.addEventListener("blur", () => {
    keys.jumpHeld = false;
    keys.duckHeld = false;
  });
}

export function clearEdges() {
  keys.jumpPressed = false;
  keys.startPressed = false;
  keys.pausePressed = false;
  keys.mutePressed = false;
}
