// The Last Light of Gull Rock — input. One job: turn pointer and keyboard
// into game actions. Clicking a hotspot sends Mira walking to it; she uses it
// when she arrives, so walking and using answer at once. Tab cycles the
// hotspots, Enter uses the focused one, number keys jump straight to one.
import { INVENTORY, SCENE } from './config.js';
import { activeHotspots, useHotspot } from './world.js';

/** The hotspot under a point, or null. Smaller hotspots win over bigger ones
 * they sit inside (the key hangs on the chart), so the player can reach it. */
export function hotspotAt(world, x, y) {
  const hits = [];
  for (const h of activeHotspots(world)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) hits.push(h);
  }
  hits.sort((a, b) => (a.w * a.h) - (b.w * b.h));
  return hits[0] ?? null;
}

/** The inventory item under a point in the strip, or null. */
function inventoryAt(world, x, y) {
  if (y < INVENTORY.top + 6 || y > INVENTORY.top + INVENTORY.slot - 6) return null;
  let sx = 100;
  for (const id of world.inventory) {
    if (x >= sx && x <= sx + INVENTORY.slot) return id;
    sx += INVENTORY.slot + INVENTORY.gap;
  }
  return null;
}

/**
 * Handle a click at canvas coordinates. Returns a sound name for the audio
 * layer, or null. Clicking the win overlay's button restarts the game.
 */
export function handleClick(world, x, y, reset) {
  if (world.flags.won) {
    if (x >= 550 && x <= 730 && y >= 440 && y <= 488) {
      reset();
      return 'pickup';
    }
    return null;
  }
  const item = inventoryAt(world, x, y);
  if (item) {
    world.selected = world.selected === item ? null : item;
    return 'click';
  }
  const hot = hotspotAt(world, x, y);
  if (!hot) return null;
  startWalkTo(world, hot);
  return 'click';
}

/** Send Mira walking to a hotspot; she uses it when she arrives. */
export function startWalkTo(world, hot) {
  world.walkTarget = { x: hot.standX, hotspot: hot.id };
  world.pendingHotspot = hot.id;
  world.facing = hot.standX >= world.miraX ? 1 : -1;
}

/** Advance Mira's walk by `dt` seconds; use the hotspot on arrival. Returns a sound name. */
export function stepWalk(world, dt, speed) {
  if (!world.walkTarget) return null;
  const target = world.walkTarget.x;
  const dx = target - world.miraX;
  const step = speed * dt;
  world.walking = true;
  if (Math.abs(dx) <= step) {
    world.miraX = target;
    world.walkTarget = null;
    world.walking = false;
    const id = world.pendingHotspot;
    world.pendingHotspot = null;
    if (id) return useHotspot(world, id);
    return null;
  }
  world.miraX += Math.sign(dx) * step;
  world.facing = Math.sign(dx);
  return null;
}

/** Keyboard: Tab/Shift-Tab cycle, Enter uses, digits jump, Escape clears. */
export function handleKey(world, event, playSound) {
  const spots = activeHotspots(world);
  if (spots.length === 0) return;
  if (event.key === 'Tab') {
    event.preventDefault();
    const i = spots.findIndex((h) => h.id === world.hovered);
    const next = spots[(i + (event.shiftKey ? spots.length - 1 : 1)) % spots.length];
    world.hovered = next.id;
    world.focusedHotspot = next;
    playSound('click');
  } else if (event.key === 'Enter' && world.focusedHotspot) {
    startWalkTo(world, world.focusedHotspot);
    playSound('click');
  } else if (/^[1-9]$/.test(event.key)) {
    const hot = spots[Number(event.key) - 1];
    if (hot) {
      startWalkTo(world, hot);
      playSound('click');
    }
  } else if (event.key === 'Escape') {
    world.selected = null;
    world.hovered = null;
    world.focusedHotspot = null;
  }
}

/** Keep the hovered hotspot fresh as the pointer moves. */
export function handlePointerMove(world, x, y) {
  if (y > SCENE.bottom) {
    world.hovered = null;
    return;
  }
  const hot = hotspotAt(world, x, y);
  world.hovered = hot ? hot.id : null;
  if (hot) world.focusedHotspot = hot;
}
