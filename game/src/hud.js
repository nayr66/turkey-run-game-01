// HUD and screens for Gobble & Go: score, distance, feathers, the farmer
// proximity warning, and the title / pause / caught / escaped screens.

import { VIEW_W, VIEW_H, FINISH_M } from "./world.js";
import { PALETTE } from "./art.js";

const FONT = "Georgia, 'Times New Roman', serif";

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(43,26,16,0.78)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(253,243,227,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function feather(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = filled ? PALETTE.tailGold : "rgba(253,243,227,0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = filled ? PALETTE.tailRed : "rgba(253,243,227,0.4)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, -12);
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, s) {
  panel(ctx, 14, 12, 300, 74);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText(`Score ${s.score}`, 28, 42);
  ctx.font = `17px ${FONT}`;
  ctx.fillText(`Distance ${Math.floor(s.distanceM)} m / ${FINISH_M} m`, 28, 68);

  panel(ctx, VIEW_W - 196, 12, 182, 74);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText("Feathers", VIEW_W - 182, 40);
  for (let i = 0; i < 3; i++) feather(ctx, VIEW_W - 170 + i * 30, 66, i < s.feathers);
  ctx.font = `14px ${FONT}`;
  ctx.fillText(`Corn ${s.corn}`, VIEW_W - 96, 70);

  // Stage banner, fading in at each stage change.
  if (s.stageBanner > 0) {
    ctx.globalAlpha = Math.min(1, s.stageBanner);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 34px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(s.stageName, VIEW_W / 2, 120);
    ctx.textAlign = "left";
    ctx.globalAlpha = 1;
  }

  // Farmer proximity: a warning bar plus a red vignette when he lunges.
  const danger = 1 - Math.min(1, Math.max(0, (s.farmerGap - 26) / 220));
  if (danger > 0.25) {
    ctx.fillStyle = "rgba(210,60,46,0.85)";
    ctx.font = `bold ${18 + danger * 8}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(danger > 0.7 ? "HE'S GOT YOU — RUN!" : "He's close!", VIEW_W / 2, 158);
    ctx.textAlign = "left";
    const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.35, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.85);
    vg.addColorStop(0, "rgba(210,60,46,0)");
    vg.addColorStop(1, `rgba(210,60,46,${danger * 0.4})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  // Floating bonus text ("CLOSE ONE! +50", "+25 corn").
  for (const f of s.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.1);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 19px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(f.text, f.x, f.y - f.age * 42);
    ctx.textAlign = "left";
  }
  ctx.globalAlpha = 1;

  if (s.muted) {
    ctx.fillStyle = "rgba(253,243,227,0.9)";
    ctx.font = `14px ${FONT}`;
    ctx.fillText("muted (M)", 16, VIEW_H - 12);
  }
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = "rgba(43,26,16,0.45)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 320, 70, 640, 380);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.tailGold;
  ctx.font = `bold 54px ${FONT}`;
  ctx.fillText("GOBBLE & GO", VIEW_W / 2, 150);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `italic 22px ${FONT}`;
  ctx.fillText("The Great Thanksgiving Escape", VIEW_W / 2, 186);
  ctx.font = `17px ${FONT}`;
  const lines = [
    "You are the turkey. Dinner is at six. You are the dinner.",
    "Run 2,400 m from the farmyard, through the barnyard,",
    "across the kitchen — and out the other side, alive.",
    "",
    "SPACE / W / click — jump (hold to flap over gaps)",
    "S / ↓ — duck under rolling pins",
    "Dodge fences, hay bales, carving knives and hot ovens.",
    "Grab corn. Keep your 3 feathers. Mind the farmer.",
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 232 + i * 25));
  ctx.fillStyle = PALETTE.tailGold;
  ctx.font = `bold 21px ${FONT}`;
  ctx.fillText("Press ENTER or click to run!", VIEW_W / 2, 424);
  if (best > 0) {
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `15px ${FONT}`;
    ctx.fillText(`Best score: ${best}`, VIEW_W / 2, 448);
  }
  ctx.textAlign = "left";
}

export function drawPaused(ctx) {
  ctx.fillStyle = "rgba(43,26,16,0.5)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText("PAUSED", VIEW_W / 2, 250);
  ctx.font = `18px ${FONT}`;
  ctx.fillText("Press P to keep running", VIEW_W / 2, 290);
  ctx.textAlign = "left";
}

export function drawCaught(ctx, s) {
  ctx.fillStyle = "rgba(43,26,16,0.55)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 300, 120, 600, 300);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.wattle;
  ctx.font = `bold 46px ${FONT}`;
  ctx.fillText("STUFFED!", VIEW_W / 2, 200);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `19px ${FONT}`;
  ctx.fillText("The farmer got you. Dinner is served…", VIEW_W / 2, 242);
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(`Score ${s.score}`, VIEW_W / 2, 292);
  ctx.font = `17px ${FONT}`;
  ctx.fillText(`Distance ${Math.floor(s.distanceM)} m of ${FINISH_M} m · Corn ${s.corn}`, VIEW_W / 2, 324);
  if (s.score >= s.best && s.score > 0) ctx.fillText("New best score!", VIEW_W / 2, 352);
  ctx.fillStyle = PALETTE.tailGold;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText("Press ENTER or click to try again", VIEW_W / 2, 398);
  ctx.textAlign = "left";
}

export function drawEscaped(ctx, s) {
  ctx.fillStyle = "rgba(43,26,16,0.45)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 310, 110, 620, 320);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.tailGold;
  ctx.font = `bold 46px ${FONT}`;
  ctx.fillText("FREEDOM!", VIEW_W / 2, 192);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `19px ${FONT}`;
  ctx.fillText("You outran the farmer, dodged the oven,", VIEW_W / 2, 236);
  ctx.fillText("and lived to gobble another day.", VIEW_W / 2, 264);
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(`Score ${s.score}`, VIEW_W / 2, 314);
  ctx.font = `17px ${FONT}`;
  ctx.fillText(`2,400 m escaped · Corn ${s.corn} · Feathers left ${s.feathers}`, VIEW_W / 2, 346);
  if (s.score >= s.best && s.score > 0) ctx.fillText("New best score!", VIEW_W / 2, 374);
  ctx.fillStyle = PALETTE.tailGold;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText("Press ENTER or click to run again", VIEW_W / 2, 408);
  ctx.textAlign = "left";
}
