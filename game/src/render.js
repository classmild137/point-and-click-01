// The Last Light of Gull Rock — rendering the interface. One job: draw the
// hotspot glows, the dialogue line, the inventory strip, toasts and overlays
// on top of the painted scene art.js draws.
import { DIALOGUE, INVENTORY, ITEMS, PALETTE as P, SCENE, VIEW } from './config.js';
import { drawLantern, drawRoom } from './art.js';
import { activeHotspots } from './world.js';
import { winEpitaph } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draw one frame: scene, hotspots, dialogue, inventory, toast, win overlay. */
export function render(ctx, world, time, pointer) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawRoom(ctx, world, time);
  drawHotspots(ctx, world, time);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  drawToast(ctx, world);
  if (world.flags.won) drawWinOverlay(ctx, world);
  else drawTitle(ctx, world);
  drawPointerLabel(ctx, world, pointer);
}

/** Pulsing gold outlines mark the usable hotspots. */
function drawHotspots(ctx, world, time) {
  const pulse = 0.55 + 0.35 * Math.sin(time * 3);
  for (const h of activeHotspots(world)) {
    ctx.save();
    ctx.strokeStyle = world.hovered === h.id ? '#fff2b0' : P.hotspot;
    ctx.globalAlpha = world.hovered === h.id ? 0.95 : pulse;
    ctx.lineWidth = world.hovered === h.id ? 4 : 2.5;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = P.hotspot;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', h.x + h.w / 2, h.y - 12);
    ctx.restore();
  }
}

/** The dialogue line: speaker name and text in a panel under the scene. */
function drawDialogue(ctx, world) {
  ctx.fillStyle = P.panel;
  roundRect(ctx, 24, DIALOGUE.top, VIEW.width - 48, DIALOGUE.bottom - DIALOGUE.top - 6, 10);
  ctx.fill();
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 24, DIALOGUE.top, VIEW.width - 48, DIALOGUE.bottom - DIALOGUE.top - 6, 10);
  ctx.stroke();
  const d = world.dialogue;
  if (!d) return;
  ctx.textAlign = 'left';
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(d.speaker, 44, DIALOGUE.top + 24);
  ctx.fillStyle = P.ink;
  ctx.font = '17px serif';
  ctx.fillText(d.text, 44, DIALOGUE.top + 50, VIEW.width - 120);
}

/** The inventory strip: one slot per object, two objects visible mid-game. */
function drawInventory(ctx, world) {
  ctx.fillStyle = 'rgba(12, 8, 6, 0.9)';
  ctx.fillRect(0, INVENTORY.top, VIEW.width, INVENTORY.bottom - INVENTORY.top);
  ctx.fillStyle = P.inkDim;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PACK', 24, INVENTORY.top + 26);
  ctx.fillText('Click a hotspot — Mira walks over and uses it. Tab cycles hotspots, Enter uses.', 420, INVENTORY.top + 26);
  let x = 100;
  for (const id of world.inventory) {
    const selected = world.selected === id;
    ctx.fillStyle = selected ? 'rgba(217, 164, 65, 0.35)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, x, INVENTORY.top + 6, INVENTORY.slot, INVENTORY.slot - 12, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? P.brassLight : P.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, INVENTORY.top + 6, INVENTORY.slot, INVENTORY.slot - 12, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + INVENTORY.slot / 2, INVENTORY.top + 34);
    ctx.fillStyle = P.ink;
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + INVENTORY.slot / 2, INVENTORY.top + 62);
    x += INVENTORY.slot + INVENTORY.gap;
  }
  // Empty slots, so the strip reads as a strip even before the first pickup.
  for (let i = world.inventory.length; i < 3; i += 1) {
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, INVENTORY.top + 6, INVENTORY.slot, INVENTORY.slot - 12, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    x += INVENTORY.slot + INVENTORY.gap;
  }
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'lantern') drawLantern(ctx, 0, 0);
  else if (id === 'matches') {
    ctx.fillStyle = '#b83a2e';
    ctx.fillRect(-16, -8, 32, 16);
    ctx.fillStyle = '#f4ead6';
    ctx.fillRect(-12, -12, 24, 6);
  } else if (id === 'key') {
    ctx.fillStyle = P.brassLight;
    ctx.beginPath();
    ctx.arc(-8, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(0, -3, 18, 6);
    ctx.fillRect(14, -3, 4, 10);
    ctx.fillRect(20, -3, 4, 8);
  }
  ctx.restore();
}

function drawToast(ctx, world) {
  if (!world.toast || Date.now() > world.toastUntil) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px sans-serif';
  const w = ctx.measureText(world.toast).width + 32;
  ctx.fillStyle = 'rgba(20, 12, 8, 0.85)';
  roundRect(ctx, (VIEW.width - w) / 2, 24, w, 34, 8);
  ctx.fill();
  ctx.fillStyle = P.brassLight;
  ctx.fillText(world.toast, VIEW.width / 2, 46);
  ctx.restore();
}

/** Title card until the first click: name, goal, and the controls. */
function drawTitle(ctx, world) {
  if (world.moves > 0) return;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 6, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, SCENE.bottom);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4ead6';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Last Light of Gull Rock', VIEW.width / 2, 190);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#d9c9a8';
  ctx.fillText('A point-and-click tale in one room: light the lamp before the storm takes the Maribel.', VIEW.width / 2, 232);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText('Click a glowing hotspot — Mira walks over and uses it.', VIEW.width / 2, 300);
  ctx.fillStyle = '#f4ead6';
  ctx.font = '15px sans-serif';
  ctx.fillText('Tab cycles hotspots · Enter uses · Click an item in your pack to hold it ready', VIEW.width / 2, 330);
  ctx.restore();
}

/** The win overlay: a centered panel low enough to leave the window and its beam visible. */
function drawWinOverlay(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 6, 4, 0.78)';
  roundRect(ctx, 200, 290, VIEW.width - 400, 220, 16);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, 200, 290, VIEW.width - 400, 220, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a0';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The Light Is Lit', VIEW.width / 2, 350);
  ctx.fillStyle = '#f4ead6';
  ctx.font = '19px Georgia, serif';
  const lines = winEpitaph(world);
  ctx.fillText(lines[0], VIEW.width / 2, 392);
  ctx.fillText(lines[1], VIEW.width / 2, 420);
  ctx.fillStyle = '#d9a441';
  roundRect(ctx, VIEW.width / 2 - 90, 440, 180, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#241a14';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Play again', VIEW.width / 2, 470);
  ctx.restore();
}

/** A small label by the cursor naming what it is over — the cursor answers back. */
function drawPointerLabel(ctx, world, pointer) {
  if (!pointer || !world.hovered) return;
  const hot = activeHotspots(world).find((h) => h.id === world.hovered);
  if (!hot) return;
  ctx.save();
  ctx.font = 'bold 14px sans-serif';
  const label = hot.label;
  const w = ctx.measureText(label).width + 20;
  const x = Math.min(pointer.x + 16, VIEW.width - w - 8);
  const y = Math.max(pointer.y - 34, 8);
  ctx.fillStyle = 'rgba(20, 12, 8, 0.9)';
  roundRect(ctx, x, y, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9a0';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 10, y + 18);
  ctx.restore();
}
