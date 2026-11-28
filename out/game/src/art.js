// All drawing for Gobble & Go: the turkey, the farmer, the farm and the
// kitchen. Everything is drawn with canvas shapes in an autumn palette —
// no image files, so the game runs offline from its own files.

import { GROUND_Y, VIEW_W, VIEW_H } from "./world.js";

export const PALETTE = {
  ink: "#2b1a10",
  cream: "#fdf3e3",
  turkeyBody: "#8a5a33",
  turkeyDark: "#6b4223",
  tailRed: "#c8502e",
  tailGold: "#e39a3b",
  wattle: "#d23c2e",
  beak: "#f2b33d",
  farmerSkin: "#f0c297",
  farmerHat: "#e8c96a",
  farmerShirt: "#b8452f",
  farmerPants: "#3f5d8a",
  corn: "#f7c948",
  metal: "#cfd6dd",
  metalDark: "#8d99a5",
  ovenBody: "#5b4a42",
  ovenGlow: "#ff8c42",
};

export function drawBackground(ctx, stage, scrollX, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

  if (stage.name.includes("Kitchen")) {
    drawKitchenBackdrop(ctx, scrollX);
  } else {
    // Sun, low and warm.
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(830, 84, 40, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds (parallax, slower than the world).
    ctx.fillStyle = "rgba(255,250,238,0.85)";
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 260 + 60 - scrollX * 0.18) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
      const cy = 52 + (i % 3) * 34;
      cloud(ctx, cx, cy, 1 + (i % 2) * 0.35);
    }
    drawFarmBackdrop(ctx, scrollX, time);
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  // Ground speckles scrolling with the world.
  ctx.fillStyle = "rgba(43,26,16,0.18)";
  for (let i = 0; i < 26; i++) {
    const gx = ((i * 83 - scrollX) % (VIEW_W + 60) + VIEW_W + 60) % (VIEW_W + 60) - 30;
    const gy = GROUND_Y + 16 + ((i * 37) % 56);
    ctx.fillRect(gx, gy, 16, 3);
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * s, y + 4 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 32 * s, y + 5 * s, 26 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarmBackdrop(ctx, scrollX, time) {
  // Distant barn, repeating slowly.
  const bx = ((520 - scrollX * 0.35) % (VIEW_W + 420) + VIEW_W + 420) % (VIEW_W + 420) - 210;
  ctx.fillStyle = "#a83f2a";
  ctx.fillRect(bx, GROUND_Y - 120, 150, 120);
  ctx.fillStyle = "#7d2c1c";
  ctx.beginPath();
  ctx.moveTo(bx - 12, GROUND_Y - 120);
  ctx.lineTo(bx + 75, GROUND_Y - 176);
  ctx.lineTo(bx + 162, GROUND_Y - 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fdf3e3";
  ctx.fillRect(bx + 56, GROUND_Y - 74, 38, 74);
  ctx.strokeStyle = "#7d2c1c";
  ctx.lineWidth = 3;
  ctx.strokeRect(bx + 56, GROUND_Y - 74, 38, 74);

  // Fence line along the horizon.
  ctx.fillStyle = "#8a5f38";
  for (let i = 0; i < 16; i++) {
    const fx = ((i * 74 - scrollX * 0.6) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
    ctx.fillRect(fx, GROUND_Y - 44, 8, 44);
  }
  ctx.fillRect(0, GROUND_Y - 36, VIEW_W, 5);

  // A few autumn trees.
  for (let i = 0; i < 4; i++) {
    const tx = ((i * 330 + 140 - scrollX * 0.45) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
    tree(ctx, tx, GROUND_Y, i);
  }

  // Falling leaves for comic autumn air.
  ctx.fillStyle = "rgba(200,80,46,0.75)";
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 149 + time * 30) % (VIEW_W + 40)) - 20;
    const ly = 90 + ((i * 67 + time * 46) % 300);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time * 2 + i);
    ctx.fillRect(-5, -2, 10, 4);
    ctx.restore();
  }
}

function tree(ctx, x, groundY, seed) {
  ctx.fillStyle = "#6b4223";
  ctx.fillRect(x - 5, groundY - 74, 10, 74);
  const cols = ["#c8502e", "#e39a3b", "#b85c38"];
  ctx.fillStyle = cols[seed % cols.length];
  ctx.beginPath();
  ctx.arc(x, groundY - 104, 38, 0, Math.PI * 2);
  ctx.arc(x - 28, groundY - 82, 26, 0, Math.PI * 2);
  ctx.arc(x + 28, groundY - 82, 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawKitchenBackdrop(ctx, scrollX) {
  // Tile wall.
  ctx.strokeStyle = "rgba(253,243,227,0.35)";
  ctx.lineWidth = 2;
  const tile = 64;
  const off = -(scrollX * 0.4 % tile);
  for (let x = off; x < VIEW_W; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  for (let y = 0; y < GROUND_Y; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Hanging pans.
  for (let i = 0; i < 4; i++) {
    const px = ((i * 300 + 90 - scrollX * 0.4) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80;
    ctx.strokeStyle = PALETTE.metalDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 44);
    ctx.stroke();
    ctx.fillStyle = PALETTE.metal;
    ctx.beginPath();
    ctx.arc(px, 74, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.metalDark;
    ctx.beginPath();
    ctx.arc(px, 74, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  // Counter line.
  ctx.fillStyle = "#4a3325";
  ctx.fillRect(0, GROUND_Y - 52, VIEW_W, 10);
}

export function drawTurkey(ctx, x, y, opts) {
  const { ducking = false, airborne = false, legPhase = 0, hurt = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (hurt) ctx.globalAlpha = 0.55;

  const bodyY = ducking ? -16 : -30;
  // Tail fan.
  const tailCols = [PALETTE.tailRed, PALETTE.tailGold, PALETTE.tailRed, PALETTE.tailGold, PALETTE.tailRed];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.32;
    ctx.save();
    ctx.translate(-20, bodyY - 2);
    ctx.rotate(a);
    ctx.fillStyle = tailCols[i];
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, bodyY, 30, ducking ? 17 : 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(4, bodyY + 4, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing: flaps when airborne.
  ctx.save();
  ctx.translate(-2, bodyY - 2);
  ctx.rotate(airborne ? Math.sin(legPhase * 3) * 0.7 - 0.4 : 0.25);
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-12, 0, 17, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck and head.
  const headX = 24;
  const headY = bodyY - (ducking ? 10 : 20);
  ctx.strokeStyle = PALETTE.turkeyBody;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(16, bodyY - 4);
  ctx.lineTo(headX, headY + 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.arc(headX + 3, headY, 9, 0, Math.PI * 2);
  ctx.fill();
  // Beak and wattle.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 20, headY + 1);
  ctx.lineTo(headX + 10, headY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 9, 3.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye: wide with panic.
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 2, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(headX + 6, headY - 2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Legs: scissoring while running, tucked while airborne.
  ctx.strokeStyle = PALETTE.beak;
  ctx.lineWidth = 3.5;
  const legTop = bodyY + (ducking ? 12 : 16);
  if (airborne) {
    ctx.beginPath();
    ctx.moveTo(-4, legTop);
    ctx.lineTo(-10, legTop + 12);
    ctx.moveTo(8, legTop);
    ctx.lineTo(4, legTop + 13);
    ctx.stroke();
  } else {
    const s = Math.sin(legPhase) * 10;
    ctx.beginPath();
    ctx.moveTo(-4, legTop);
    ctx.lineTo(-4 + s, 0);
    ctx.moveTo(8, legTop);
    ctx.lineTo(8 - s, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFarmer(ctx, x, y, opts) {
  const { legPhase = 0, lunging = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (lunging) ctx.rotate(0.12);
  // Legs.
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 8;
  const s = Math.sin(legPhase) * 12;
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + s, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - s, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = "#4a3325";
  ctx.fillRect(-10 + s, -5, 15, 6);
  ctx.fillRect(2 - s, -5, 15, 6);
  // Torso: shirt + overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-15, -96, 32, 48);
  ctx.fillStyle = PALETTE.farmerPants;
  ctx.fillRect(-13, -70, 28, 22);
  // Arm reaching for the turkey.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(12, -88);
  ctx.lineTo(lunging ? 44 : 32, lunging ? -66 : -72);
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(lunging ? 47 : 34, lunging ? -65 : -72, 5, 0, Math.PI * 2);
  ctx.fill();
  // Head and hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(2, -108, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.fillRect(-16, -122, 36, 6);
  ctx.fillRect(-9, -134, 22, 13);
  // Determined eye and moustache.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(8, -110, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(2, -101, 12, 3.5);
  // Pitchfork in the trailing hand.
  ctx.strokeStyle = "#8a5f38";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -84);
  ctx.lineTo(-26, -40);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.metalDark;
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(-26 + i * 5, -40);
    ctx.lineTo(-27 + i * 6, -24);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawObstacle(ctx, ob, time) {
  const x = ob.x;
  const gy = GROUND_Y;
  ctx.save();
  switch (ob.kind) {
    case "fence": {
      ctx.fillStyle = "#8a5f38";
      ctx.fillRect(x, gy - ob.h, 7, ob.h);
      ctx.fillRect(x + ob.w - 7, gy - ob.h, 7, ob.h);
      ctx.fillRect(x - 2, gy - ob.h + 8, ob.w + 4, 6);
      ctx.fillRect(x - 2, gy - 22, ob.w + 4, 6);
      break;
    }
    case "hay": {
      ctx.fillStyle = "#e3b959";
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, gy - ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c79a3d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, gy - ob.h / 2, ob.w / 3, ob.h / 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "knife": {
      // A carving knife stuck point-up in a chopping block.
      ctx.fillStyle = "#a9743f";
      ctx.fillRect(x - 8, gy - 14, ob.w + 16, 14);
      ctx.fillStyle = PALETTE.metal;
      ctx.beginPath();
      ctx.moveTo(x + 3, gy - 12);
      ctx.lineTo(x + ob.w - 3, gy - 12);
      ctx.lineTo(x + ob.w / 2, gy - ob.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.metalDark;
      ctx.fillRect(x + ob.w / 2 - 2, gy - ob.h + 14, 4, 16);
      break;
    }
    case "pin": {
      // A rolling pin on a high shelf: duck under it.
      const py = gy - ob.yOff;
      ctx.fillStyle = "#c79a3d";
      ctx.fillRect(x - 12, py - 6, ob.w + 24, 5);
      ctx.fillStyle = "#e8d9b8";
      ctx.fillRect(x, py - ob.h, ob.w, ob.h);
      ctx.fillStyle = "#a9743f";
      ctx.fillRect(x - 12, py - ob.h + 8, 12, 12);
      ctx.fillRect(x + ob.w, py - ob.h + 8, 12, 12);
      break;
    }
    case "puddle": {
      ctx.fillStyle = "#6b4a2a";
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, gy - 4, ob.w / 2, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(253,243,227,0.5)";
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 3, gy - 6, 14, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "oven": {
      // The oven door swings open (hot!) and shut (safe to pass).
      const open = ovenIsOpen(ob, time);
      ctx.fillStyle = PALETTE.ovenBody;
      ctx.fillRect(x, gy - ob.h, ob.w, ob.h);
      ctx.fillStyle = "#3d2f28";
      ctx.fillRect(x + 8, gy - ob.h + 10, ob.w - 16, 14);
      if (open) {
        ctx.fillStyle = PALETTE.ovenGlow;
        ctx.fillRect(x + 10, gy - ob.h + 30, ob.w - 20, ob.h - 42);
        ctx.fillStyle = "#ffd9a0";
        ctx.fillRect(x + 10, gy - ob.h + 30, ob.w - 20, 6);
        // Door swung down toward the runner.
        ctx.fillStyle = PALETTE.metalDark;
        ctx.fillRect(x - 26, gy - 12, 30, 10);
      } else {
        ctx.fillStyle = "#2e211b";
        ctx.fillRect(x + 10, gy - ob.h + 30, ob.w - 20, ob.h - 42);
        ctx.fillStyle = PALETTE.metal;
        ctx.fillRect(x + 14, gy - ob.h + 34, ob.w - 28, 5);
      }
      break;
    }
    case "corn": {
      const cy = gy - ob.yOff - ob.h / 2 + Math.sin(time * 4 + ob.phase) * 3;
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, cy, 9, 15, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7d9b3a";
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2 - 8, cy + 10, 6, 12, -0.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

export function ovenIsOpen(ob, time) {
  // Open for 1.1s, shut for 1.4s, repeating.
  const cycle = (time + ob.phase) % 2.5;
  return cycle < 1.1;
}

export function drawFinish(ctx, x) {
  // The freedom gate: two posts and a banner at the finish line.
  ctx.fillStyle = "#6b4223";
  ctx.fillRect(x, GROUND_Y - 190, 10, 190);
  ctx.fillRect(x + 120, GROUND_Y - 190, 10, 190);
  ctx.fillStyle = PALETTE.tailRed;
  ctx.fillRect(x, GROUND_Y - 190, 130, 30);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("FREEDOM!", x + 65, GROUND_Y - 169);
  ctx.textAlign = "left";
}
