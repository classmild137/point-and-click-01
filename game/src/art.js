// The Last Light of Gull Rock — painted art. One job: draw the cottage, the sea
// and the people, all in code (no image files). Every shape is drawn from
// gradients and paths, so the scene is original art with a clear focal point:
// the window, the lighthouse beam, and the warm fire.
import { BEAM_SWEEP_SECONDS, PALETTE as P, SCENE } from './config.js';

/** The lighthouse beam angle at `time` seconds, sweeping back and forth. */
export function beamAngle(time) {
  const phase = (time % BEAM_SWEEP_SECONDS) / BEAM_SWEEP_SECONDS;
  return -0.9 + 1.8 * (phase < 0.5 ? phase * 2 : 2 - phase * 2);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The whole cottage interior: wall, floor, window with the sea, fire, furniture. */
export function drawRoom(ctx, world, time) {
  const W = 1280;
  // Wall and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE.bottom);
  wall.addColorStop(0, P.wall);
  wall.addColorStop(1, P.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, SCENE.bottom);
  const floor = ctx.createLinearGradient(0, SCENE.floorY, 0, SCENE.bottom);
  floor.addColorStop(0, P.floorLight);
  floor.addColorStop(1, P.floor);
  ctx.fillStyle = floor;
  ctx.fillRect(0, SCENE.floorY, W, SCENE.bottom - SCENE.floorY);
  // Floor boards.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, SCENE.floorY);
    ctx.lineTo(x - 24, SCENE.bottom);
    ctx.stroke();
  }
  drawWindow(ctx, time, world.flags.lanternLit);
  drawFireplace(ctx, time, world);
  drawChart(ctx, world.flags.chartRead, world.flags.keyFound);
  drawTable(ctx, world);
  drawDoor(ctx, world.flags.doorUnlocked, world.flags.lanternLit);
  drawRug(ctx);
  drawCat(ctx, time);
  drawTomas(ctx, time);
  drawMira(ctx, world, time);
}

/** The window: dusk sky, sea, Gull Rock and the lighthouse with its beam. */
function drawWindow(ctx, time, lit) {
  const x = 340, y = 60, w = 200, h = 220;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, P.duskSky);
  sky.addColorStop(1, P.duskSkyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,240,0.85)';
  const stars = [[368, 84], [420, 72], [470, 96], [395, 118], [505, 78], [448, 132]];
  for (const [sx, sy] of stars) ctx.fillRect(sx, sy, 2, 2);
  // Moon.
  ctx.fillStyle = '#f2ead0';
  ellipse(ctx, 492, 92, 16, 16);
  ctx.fillStyle = 'rgba(242,234,208,0.25)';
  ellipse(ctx, 492, 92, 24, 24);
  // Sea.
  ctx.fillStyle = P.sea;
  ctx.fillRect(x, y + 150, w, 70);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const wy = y + 168 + i * 16;
    ctx.beginPath();
    ctx.moveTo(x + 8, wy);
    ctx.quadraticCurveTo(x + 60 + i * 20, wy - 5, x + 120, wy);
    ctx.quadraticCurveTo(x + 160, wy + 4, x + 192, wy);
    ctx.stroke();
  }
  // Gull Rock and the lighthouse.
  ctx.fillStyle = '#1a2b3a';
  ctx.beginPath();
  ctx.moveTo(x + 118, y + 150);
  ctx.lineTo(x + 142, y + 96);
  ctx.lineTo(x + 168, y + 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(x + 134, y + 66, 16, 34);
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(x + 134, y + 76, 16, 8);
  ctx.fillStyle = lit ? '#ffe9a0' : '#5a5348';
  ellipse(ctx, x + 142, y + 62, 7, 7);
  // The beam sweeps only once the lamp is lit.
  if (lit) {
    const a = beamAngle(time);
    ctx.save();
    ctx.translate(x + 142, y + 62);
    ctx.rotate(a);
    const beam = ctx.createLinearGradient(0, 0, 210, 0);
    beam.addColorStop(0, P.beam);
    beam.addColorStop(1, 'rgba(255,244,190,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(210, -26);
    ctx.lineTo(210, 26);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Window frame and sill.
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = P.wood;
  ctx.fillRect(x - 12, y + h, w + 24, 14);
}

/** Fireplace with a flickering fire, mantel and the box of matches. */
function drawFireplace(ctx, time, world) {
  const x = 60, y = 200, w = 190, h = 320;
  ctx.fillStyle = '#3d2c22';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#241a14';
  ctx.fillRect(x + 24, y + 120, w - 48, h - 120);
  // Fire glow and flames.
  const flicker = 0.75 + 0.25 * Math.sin(time * 7) * Math.sin(time * 3.1);
  const glow = ctx.createRadialGradient(x + w / 2, y + 250, 10, x + w / 2, y + 250, 150);
  glow.addColorStop(0, `rgba(255, 154, 60, ${0.5 * flicker})`);
  glow.addColorStop(1, 'rgba(255, 154, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 90, y + 90, w + 180, 240);
  ctx.fillStyle = P.fire;
  ctx.beginPath();
  ctx.moveTo(x + 55, y + 280);
  ctx.quadraticCurveTo(x + 45, y + 210 - 18 * flicker, x + w / 2, y + 195 - 26 * flicker);
  ctx.quadraticCurveTo(x + w - 45, y + 210 - 18 * flicker, x + w - 55, y + 280);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.fireCore;
  ctx.beginPath();
  ctx.moveTo(x + 70, y + 280);
  ctx.quadraticCurveTo(x + 78, y + 235 - 12 * flicker, x + w / 2, y + 228 - 16 * flicker);
  ctx.quadraticCurveTo(x + w - 78, y + 235 - 12 * flicker, x + w - 70, y + 280);
  ctx.closePath();
  ctx.fill();
  // Logs.
  ctx.fillStyle = '#2e1d12';
  roundRect(ctx, x + 48, y + 272, 94, 14, 6);
  ctx.fill();
  // Mantel shelf and the matches (gone once Mira has taken them).
  ctx.fillStyle = P.wood;
  ctx.fillRect(x - 8, y - 14, w + 16, 18);
  if (!world.inventory.includes('matches')) {
    ctx.fillStyle = '#b83a2e';
    ctx.fillRect(150, 176, 52, 14);
    ctx.fillStyle = '#f4ead6';
    ctx.fillRect(154, 170, 44, 8);
    ctx.fillStyle = '#3a2a1c';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('MATCHES', 156, 186);
  }
}

/** The old sea chart on the wall; a key glints under it once it is read. */
function drawChart(ctx, chartRead, keyFound) {
  ctx.fillStyle = '#e6d3a8';
  ctx.save();
  ctx.translate(587, 156);
  ctx.rotate(-0.02);
  ctx.fillRect(-75, -48, 150, 96);
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 3;
  ctx.strokeRect(-75, -48, 150, 96);
  ctx.strokeStyle = '#5a4a30';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-60, 20);
  ctx.quadraticCurveTo(-10, -30, 55, 5);
  ctx.quadraticCurveTo(20, 30, -60, 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-40, -30);
  ctx.lineTo(40, 30);
  ctx.moveTo(40, -30);
  ctx.lineTo(-40, 30);
  ctx.stroke();
  ctx.fillStyle = '#5a4a30';
  ctx.font = 'bold 11px serif';
  ctx.fillText('GULL ROCK', -34, -32);
  ctx.font = '10px serif';
  ctx.fillText('Maribel', 8, 34);
  ctx.restore();
  if (chartRead && !keyFound) {
    // The key hangs on a nail just under the chart, glinting in the firelight.
    ctx.save();
    ctx.translate(587, 224);
    ctx.fillStyle = P.brassLight;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(6, -3, 16, 6);
    ctx.fillRect(18, -3, 4, 10);
    ctx.fillRect(24, -3, 4, 8);
    ctx.restore();
  }
}

/** The table with the brass lantern on it. */
function drawTable(ctx, world) {
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(840, 420, 180, 12);
  ctx.fillRect(856, 432, 14, 88);
  ctx.fillRect(990, 432, 14, 88);
  ctx.fillStyle = P.wood;
  ctx.fillRect(832, 408, 196, 14);
  if (!world.inventory.includes('lantern')) drawLantern(ctx, 905, 380);
  // A mug and a book, for the cottage to feel lived in.
  ctx.fillStyle = '#7a3a2e';
  ctx.fillRect(968, 388, 22, 20);
  ctx.fillStyle = '#2e4a6b';
  ctx.fillRect(1000, 392, 26, 16);
}

/** The brass lantern, drawn small enough to sit on the table or in a slot. */
export function drawLantern(ctx, x, y) {
  ctx.fillStyle = P.brass;
  ctx.fillRect(x - 22, y - 8, 44, 8);
  ctx.fillRect(x - 18, y + 22, 36, 6);
  ctx.fillStyle = P.brassLight;
  ctx.beginPath();
  ctx.arc(x, y - 16, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 3, y - 22, 6, 8);
  ctx.fillStyle = 'rgba(255, 233, 160, 0.9)';
  roundRect(ctx, x - 16, y - 8, 32, 30, 4);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 8);
  ctx.lineTo(x - 16, y + 22);
  ctx.moveTo(x + 16, y - 8);
  ctx.lineTo(x + 16, y + 22);
  ctx.stroke();
}

/** The lantern-room door: locked, then open with warm light spilling out. */
function drawDoor(ctx, unlocked, lit) {
  const x = 1128, y = 168, w = 116, h = 352;
  ctx.fillStyle = lit ? '#ffd76a' : '#2a1f16';
  ctx.fillRect(x + 8, y + 8, w - 16, h - 8);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 10, y + 14, w - 20, 150);
  ctx.strokeRect(x + 10, y + 180, w - 20, 150);
  ctx.fillStyle = P.brass;
  ellipse(ctx, x + 18, y + 250, 6, 6);
  if (!unlocked) {
    ctx.fillStyle = '#c9c9c9';
    ctx.fillRect(x + 44, y + 236, 28, 34);
    ctx.beginPath();
    ctx.arc(x + 58, y + 228, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e6d3a8';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('LAMP ROOM', x + 18, y - 8);
}

/** The worn rug by the fire. */
function drawRug(ctx) {
  ctx.fillStyle = '#7a2f2f';
  ellipse(ctx, 330, 505, 120, 22);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(330, 505, 100, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** Mackerel the cat, asleep by the fire, breathing. */
function drawCat(ctx, time) {
  const breathe = 1 + 0.04 * Math.sin(time * 1.4);
  ctx.save();
  ctx.translate(328, 492);
  ctx.scale(breathe, 1);
  ctx.fillStyle = '#3a3a3a';
  ellipse(ctx, 0, 0, 46, 16);
  ctx.beginPath();
  ctx.arc(38, -12, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -24);
  ctx.lineTo(34, -34);
  ctx.lineTo(40, -24);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(42, -24);
  ctx.lineTo(46, -34);
  ctx.lineTo(50, -23);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-40, 4);
  ctx.quadraticCurveTo(-62, -6, -52, -20);
  ctx.stroke();
  ctx.restore();
}

/** Old Tomas: tall, bearded, cap and heavy coat, by the table. */
function drawTomas(ctx, time) {
  const x = 690, y = 470;
  const sway = Math.sin(time * 0.8) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  // Coat.
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-20, -108);
  ctx.quadraticCurveTo(0, -118, 20, -108);
  ctx.lineTo(26, 0);
  ctx.closePath();
  ctx.fill();
  // Belt and buttons.
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(-24, -52, 48, 8);
  ctx.fillStyle = P.brass;
  ctx.fillRect(-4, -52, 8, 8);
  // Head and beard.
  ctx.fillStyle = '#d9a583';
  ctx.beginPath();
  ctx.arc(0, -132, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(-15, -128);
  ctx.quadraticCurveTo(-12, -100, 0, -98);
  ctx.quadraticCurveTo(12, -100, 15, -128);
  ctx.lineTo(10, -122);
  ctx.quadraticCurveTo(0, -116, -10, -122);
  ctx.closePath();
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.arc(0, -144, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-19, -146, 38, 5);
  // Arms: one resting on the table edge.
  ctx.strokeStyle = '#31435c';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-18, -100);
  ctx.lineTo(-34, -58);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, -100);
  ctx.lineTo(34, -72);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#241a14';
  ctx.fillRect(-24, -8, 18, 8);
  ctx.fillRect(6, -8, 18, 8);
  ctx.restore();
}

/** Mira, the apprentice: red scarf, hair bun, walking with a small bob. */
function drawMira(ctx, world, time) {
  const x = world.miraX;
  const bob = world.walking ? Math.abs(Math.sin(time * 10)) * 3 : 0;
  ctx.save();
  ctx.translate(x, SCENE.floorY + 2 - bob);
  ctx.scale(world.facing, 1);
  // Dress.
  ctx.fillStyle = '#7a3a4a';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-12, -72);
  ctx.quadraticCurveTo(0, -80, 12, -72);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#e6d3a8';
  ctx.fillRect(-9, -58, 18, 40);
  // Head, hair, bun.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(0, -92, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c1a';
  ctx.beginPath();
  ctx.arc(0, -96, 13, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-4, -108, 6, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf.
  ctx.fillStyle = '#b83a2e';
  ctx.fillRect(-13, -82, 26, 7);
  ctx.fillRect(8, -76, 6, 16);
  // Legs stepping while walking.
  ctx.strokeStyle = '#3a2a20';
  ctx.lineWidth = 6;
  const step = world.walking ? Math.sin(time * 10) * 7 : 0;
  ctx.beginPath();
  ctx.moveTo(-5, -2);
  ctx.lineTo(-5 + step, -18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(5, -2);
  ctx.lineTo(5 - step, -18);
  ctx.stroke();
  ctx.restore();
}
