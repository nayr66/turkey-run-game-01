// The world of Gobble & Go: stages, obstacle spawning and run physics.
// The turkey auto-runs to the right; the world scrolls past it.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452; // y of the ground surface in view coordinates
export const FINISH_M = 2400; // metres to freedom

export const STAGES = [
  {
    name: "Stage 1 · The Farmyard",
    fromM: 0,
    sky: ["#ffd9a0", "#ffb877"],
    ground: "#9a6a3f",
    groundDark: "#7d5433",
    speed: 300, // px per second at stage start
    gapMin: 340,
    gapMax: 560,
    kinds: ["fence", "hay", "puddle", "corn"],
  },
  {
    name: "Stage 2 · The Barnyard",
    fromM: 800,
    sky: ["#ffe9b8", "#ffc98a"],
    ground: "#8a5f38",
    groundDark: "#6e4a2b",
    speed: 360,
    gapMin: 300,
    gapMax: 500,
    kinds: ["fence", "hay", "knife", "puddle", "corn", "pin"],
  },
  {
    name: "Stage 3 · The Kitchen",
    fromM: 1600,
    sky: ["#f2c48d", "#d98d5f"],
    ground: "#7a4a30",
    groundDark: "#5f3823",
    speed: 420,
    gapMin: 270,
    gapMax: 460,
    kinds: ["oven", "knife", "pin", "puddle", "corn", "fence"],
  },
];

export function stageAt(distanceM) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distanceM >= s.fromM) stage = s;
  return stage;
}

// Obstacle shapes: width/height in px, and how the turkey must deal with them.
//  jump  -> jump over it
//  duck  -> duck under it
//  oven  -> an oven whose door swings open and shut; pass only while shut
//  corn  -> a snack: run through it for points
export const OBSTACLES = {
  fence: { w: 54, h: 52, mode: "jump" },
  hay: { w: 64, h: 46, mode: "jump" },
  knife: { w: 22, h: 58, mode: "jump" },
  pin: { w: 86, h: 30, mode: "duck", yOff: 64 },
  puddle: { w: 96, h: 12, mode: "jump" },
  oven: { w: 92, h: 96, mode: "oven" },
  corn: { w: 30, h: 30, mode: "corn", yOff: 46 },
};

let rngState = 1234567;

export function seedRandom(seed) {
  rngState = seed >>> 0 || 1;
}

export function rand() {
  // Small deterministic LCG so screenshot runs are reproducible.
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 4294967296;
}

export function makeObstacle(kind, x) {
  const def = OBSTACLES[kind];
  return {
    kind,
    x,
    w: def.w,
    h: def.h,
    mode: def.mode,
    yOff: def.yOff || 0,
    phase: rand() * Math.PI * 2, // oven door timing
    taken: false,
    passed: false,
  };
}

export function nextObstacle(stage, x) {
  const kinds = stage.kinds;
  const kind = kinds[Math.floor(rand() * kinds.length)];
  return makeObstacle(kind, x);
}

export function spawnGap(stage) {
  return stage.gapMin + rand() * (stage.gapMax - stage.gapMin);
}

// Turkey physics (px, seconds).
export const PHYSICS = {
  gravity: 2100,
  jumpVel: -880,
  flapLift: -1500, // extra upward accel while jump is held mid-air
  flapMaxTime: 0.55,
  runBob: 9,
};

// The farmer: starts behind, gains slowly, lunges when close.
export const FARMER = {
  startGap: 340, // px behind the turkey
  gainPerSec: 7, // px/s he closes in by default
  lungeRange: 150, // px gap at which he lunges
  lungeGain: 26, // extra px/s while lunging
  catchGap: 26, // px gap at which he grabs a feather
  resetGap: 330, // gap after a grab (he stumbles)
};
