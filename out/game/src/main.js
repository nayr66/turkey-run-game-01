// Gobble & Go — The Great Thanksgiving Escape.
// A side-scrolling runner: you are the turkey, the farmer wants you for
// dinner, and freedom is 2,400 m away through the farmyard, the barnyard
// and the kitchen. Jump fences, hay bales and carving knives, duck under
// rolling pins, time the oven door, grab corn, keep your feathers.

import { installInput, keys, clearEdges } from "./input.js";
import * as sfx from "./audio.js";
import {
  VIEW_W, VIEW_H, GROUND_Y, FINISH_M, PHYSICS, FARMER,
  stageAt, nextObstacle, spawnGap, seedRandom,
} from "./world.js";
import {
  drawBackground, drawTurkey, drawFarmer, drawObstacle, drawFinish, ovenIsOpen,
} from "./art.js";
import { drawHud, drawTitle, drawPaused, drawCaught, drawEscaped } from "./hud.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
installInput(canvas);

const TURKEY_X = 240; // the turkey's fixed screen x; the world scrolls
const PX_PER_M = 24;

const state = {
  mode: "title", // title | play | pause | caught | escaped
  time: 0,
  scrollX: 0,
  distanceM: 0,
  score: 0,
  corn: 0,
  feathers: 3,
  best: Number(localStorage.getItem("gobble-go-best") || 0),
  stageName: "",
  stageBanner: 0,
  farmerGap: FARMER.startGap,
  invuln: 0,
  floaters: [],
  muted: false,
};

const turkey = {
  y: GROUND_Y,
  vy: 0,
  grounded: true,
  ducking: false,
  flapTime: 0,
  legPhase: 0,
};

let obstacles = [];
let nextSpawnX = 0;
let demoBot = false; // screenshot mode: an autopilot plays for the camera

function resetRun() {
  seedRandom(20261127);
  state.time = 0;
  state.scrollX = 0;
  state.distanceM = 0;
  state.score = 0;
  state.corn = 0;
  state.feathers = 3;
  state.farmerGap = FARMER.startGap;
  state.invuln = 0;
  state.floaters = [];
  turkey.y = GROUND_Y;
  turkey.vy = 0;
  turkey.grounded = true;
  turkey.ducking = false;
  turkey.flapTime = 0;
  obstacles = [];
  nextSpawnX = VIEW_W + 120;
  const stage = stageAt(0);
  state.stageName = stage.name;
  state.stageBanner = 2.2;
}

function startRun() {
  resetRun();
  state.mode = "play";
  sfx.sfxGobble();
}

function endRun(escaped) {
  state.mode = escaped ? "escaped" : "caught";
  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem("gobble-go-best", String(state.best));
  }
  if (escaped) sfx.sfxFanfare();
  else sfx.sfxCaught();
}

function addFloater(text, x, y) {
  state.floaters.push({ text, x, y, age: 0 });
}

function loseFeather(why) {
  if (state.invuln > 0) return;
  state.feathers -= 1;
  state.invuln = 1.4;
  sfx.sfxHit();
  addFloater(why, TURKEY_X + 40, turkey.y - 90);
  if (state.feathers <= 0) endRun(false);
}

function turkeyBox() {
  const h = turkey.ducking ? 34 : 52;
  return { x: TURKEY_X - 22, y: turkey.y - h, w: 48, h };
}

function obstacleBox(ob) {
  if (ob.mode === "duck") {
    return { x: ob.x, y: GROUND_Y - ob.yOff - ob.h, w: ob.w, h: ob.h };
  }
  if (ob.mode === "corn") {
    return { x: ob.x, y: GROUND_Y - ob.yOff - ob.h, w: ob.w, h: ob.h };
  }
  return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updatePlay(dt) {
  state.time += dt;
  const stage = stageAt(state.distanceM);
  if (stage.name !== state.stageName) {
    state.stageName = stage.name;
    state.stageBanner = 2.2;
    sfx.sfxGobble();
  }
  if (state.stageBanner > 0) state.stageBanner -= dt;
  if (state.invuln > 0) state.invuln -= dt;

  // Speed grows within a stage and across stages.
  const speed = stage.speed + Math.min(90, state.distanceM * 0.03);
  state.scrollX += speed * dt;
  state.distanceM += (speed * dt) / PX_PER_M;
  state.score += Math.round(speed * dt * 0.05);

  // The farmer closes in; he lunges when close.
  let gain = FARMER.gainPerSec + state.distanceM * 0.004;
  if (state.farmerGap < FARMER.lungeRange) gain += FARMER.lungeGain;
  state.farmerGap -= gain * dt;
  if (state.farmerGap <= FARMER.catchGap) {
    loseFeather("A feather!");
    state.farmerGap = FARMER.resetGap; // he stumbles with his prize
  }

  // Turkey movement.
  turkey.ducking = keys.duckHeld && turkey.grounded;
  if (keys.jumpPressed && turkey.grounded) {
    turkey.vy = PHYSICS.jumpVel;
    turkey.grounded = false;
    turkey.flapTime = 0;
    sfx.sfxJump();
  }
  if (!turkey.grounded) {
    turkey.vy += PHYSICS.gravity * dt;
    if (keys.jumpHeld && turkey.flapTime < PHYSICS.flapMaxTime) {
      turkey.vy += PHYSICS.flapLift * dt;
      turkey.flapTime += dt;
      if (Math.random() < dt * 6) sfx.sfxFlap();
    }
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.grounded = true;
    }
  }
  turkey.legPhase += dt * (turkey.grounded ? 14 : 4);

  // Spawn and scroll obstacles.
  while (nextSpawnX < VIEW_W + 160) {
    obstacles.push(nextObstacle(stage, nextSpawnX));
    nextSpawnX += spawnGap(stage);
  }
  const box = turkeyBox();
  for (const ob of obstacles) {
    ob.x -= speed * dt;
    if (!ob.passed && ob.x + ob.w < box.x) {
      ob.passed = true;
      if (ob.mode !== "corn") {
        state.score += 10;
        // A narrow escape: cleared it while the farmer was lunging.
        if (state.farmerGap < FARMER.lungeRange) {
          state.score += 50;
          state.farmerGap += 60;
          sfx.sfxCloseOne();
          addFloater("CLOSE ONE! +50", TURKEY_X + 60, turkey.y - 110);
        }
      }
    }
    if (ob.taken) continue;
    if (!overlaps(box, obstacleBox(ob))) continue;
    if (ob.mode === "corn") {
      ob.taken = true;
      state.corn += 1;
      state.score += 25;
      sfx.sfxCorn();
      addFloater("+25 corn", ob.x + 15, GROUND_Y - ob.yOff - 30);
    } else if (ob.mode === "oven") {
      if (ovenIsOpen(ob, state.time)) {
        loseFeather("Too hot!");
        ob.taken = true;
      }
    } else {
      loseFeather(ob.kind === "puddle" ? "Slipped!" : "Ouch!");
      ob.taken = true;
    }
  }
  obstacles = obstacles.filter((ob) => ob.x + ob.w > -80);
  nextSpawnX -= speed * dt;

  for (const f of state.floaters) f.age += dt;
  state.floaters = state.floaters.filter((f) => f.age < 1.1);

  if (state.distanceM >= FINISH_M) endRun(true);
}

// Screenshot autopilot: jumps and ducks at the right moments so the
// captured frames show real gameplay.
function runDemoBot() {
  const box = turkeyBox();
  let act = null;
  for (const ob of obstacles) {
    const ahead = ob.x - (box.x + box.w);
    if (ahead < 0 || ahead > 150) continue;
    if (ob.mode === "duck") act = "duck";
    else if (ob.mode === "jump") act = "jump";
    else if (ob.mode === "oven" && ovenIsOpen(ob, state.time)) act = "jump";
    break;
  }
  keys.duckHeld = act === "duck";
  if (act === "jump" && turkey.grounded) keys.jumpPressed = true;
  keys.jumpHeld = act === "jump" && !turkey.grounded && turkey.flapTime < 0.3;
}

function draw() {
  const stage = stageAt(state.distanceM);
  drawBackground(ctx, stage, state.scrollX, state.time);

  // The finish gate appears in the last stretch.
  const finishX = TURKEY_X + (FINISH_M - state.distanceM) * PX_PER_M;
  if (finishX < VIEW_W + 200) drawFinish(ctx, finishX);

  for (const ob of obstacles) if (!ob.taken) drawObstacle(ctx, ob, state.time);

  const farmerX = TURKEY_X - state.farmerGap;
  drawFarmer(ctx, farmerX, GROUND_Y, {
    legPhase: state.time * 11,
    lunging: state.farmerGap < FARMER.lungeRange,
  });

  drawTurkey(ctx, TURKEY_X, turkey.y, {
    ducking: turkey.ducking,
    airborne: !turkey.grounded,
    legPhase: turkey.legPhase,
    hurt: state.invuln > 0 && Math.floor(state.time * 12) % 2 === 0,
  });

  if (state.mode === "play" || state.mode === "pause") drawHud(ctx, state);
  if (state.mode === "title") drawTitle(ctx, state.best);
  if (state.mode === "pause") drawPaused(ctx);
  if (state.mode === "caught") drawCaught(ctx, state);
  if (state.mode === "escaped") drawEscaped(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;

  if (keys.mutePressed) {
    state.muted = !state.muted;
    sfx.setMuted(state.muted);
  }

  if (state.mode === "title" || state.mode === "caught" || state.mode === "escaped") {
    if (keys.startPressed || keys.jumpPressed) startRun();
    // Idle animation behind the title: the turkey runs on the spot.
    state.time += dt;
    state.scrollX += 60 * dt;
    turkey.legPhase += dt * 10;
  } else if (state.mode === "play") {
    if (keys.pausePressed) state.mode = "pause";
    else {
      if (demoBot) runDemoBot();
      updatePlay(dt);
    }
  } else if (state.mode === "pause") {
    if (keys.pausePressed || keys.startPressed) state.mode = "play";
  }

  clearEdges();
  draw();
  requestAnimationFrame(frame);
}

// Screenshot setups: ?shot=title|play|kitchen|caught|escaped puts the game
// into that exact scene (with the autopilot playing) for capture.
function applyShotSetup() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  if (shot === "title") {
    state.mode = "title";
    state.scrollX = 300;
    return;
  }
  demoBot = true;
  startRun();
  if (shot === "kitchen") {
    state.distanceM = 1750;
    state.score = 1450;
    state.corn = 9;
    state.farmerGap = 150;
    state.stageName = stageAt(state.distanceM).name;
    state.stageBanner = 0;
    state.scrollX = state.distanceM * PX_PER_M;
  } else if (shot === "play") {
    state.distanceM = 420;
    state.score = 620;
    state.corn = 4;
    state.farmerGap = 190;
    state.stageBanner = 0;
    state.scrollX = state.distanceM * PX_PER_M;
  } else if (shot === "caught") {
    state.distanceM = 1330;
    state.score = 1180;
    state.corn = 7;
    state.feathers = 0;
    state.scrollX = state.distanceM * PX_PER_M;
    endRun(false);
  } else if (shot === "escaped") {
    state.distanceM = FINISH_M;
    state.score = 2610;
    state.corn = 14;
    state.feathers = 2;
    state.scrollX = state.distanceM * PX_PER_M;
    endRun(true);
  }
  // Pre-spawn a lively field for play shots.
  const stage = stageAt(state.distanceM);
  let x = 420;
  while (x < VIEW_W + 200) {
    obstacles.push(nextObstacle(stage, x));
    x += spawnGap(stage) * 0.8;
  }
  nextSpawnX = x;
}

applyShotSetup();
requestAnimationFrame(frame);
