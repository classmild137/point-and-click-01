// The Last Light of Gull Rock — screenshot scenes behind ?shot=start|play|end.
// Each scene plays the real rules forward from a fresh world, so the frame is
// what a short game really looks like, and the same seed always gives the same
// frame. The cover (start) shows the whole game at a glance: both characters,
// the glowing hotspots, a dialogue line, and two objects in the inventory.
import { createWorld, hasItem, say, useHotspot } from './world.js';

/** Walk Mira to a hotspot's stand point instantly, then use it for real. */
function useNow(world, id) {
  const spots = { matches: 190, chart: 590, tomas: 700, lantern: 920, door: 1080, cat: 330, key: 590 };
  world.miraX = spots[id] ?? 400;
  world.facing = id === 'door' ? 1 : -1;
  return useHotspot(world, id);
}

/**
 * Set `world` to the named scene and return the seconds of animation to show.
 * start: Mira has matches and lantern, and Tomas is mid-sentence — the cover.
 * play: the key is found and the door stands open, lantern in hand.
 * end: the lamp is lit and the beam sweeps over the sea.
 */
export function stageShot(name, world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  if (name === 'end') {
    useNow(world, 'matches');
    useNow(world, 'lantern');
    useNow(world, 'chart');
    useNow(world, 'key');
    useNow(world, 'door');
    useNow(world, 'door');
    world.miraX = 1080;
    world.facing = 1;
    return 2.2;
  }
  if (name === 'play') {
    useNow(world, 'matches');
    useNow(world, 'lantern');
    useNow(world, 'chart');
    useNow(world, 'key');
    useNow(world, 'door');
    world.miraX = 1080;
    world.facing = 1;
    say(world, 'Mira', 'The door is open — now the lamp itself needs a flame. Matches ready.');
    return 1.4;
  }
  // start (the cover): matches and lantern collected, talking to Tomas.
  useNow(world, 'matches');
  useNow(world, 'lantern');
  world.miraX = 620;
  world.facing = 1;
  world.flags.talkedTomas = 1;
  say(world, 'Tomas', 'The light is the whole job, Mira. Matches on the mantel, lantern on the table — now the chart.');
  return 1.0;
}

/** True when the staged world holds what the scene promises (for a self-check). */
export function shotCheck(name, world) {
  if (name === 'end') return world.flags.won && world.flags.lanternLit;
  if (name === 'play') return world.flags.doorUnlocked && hasItem(world, 'lantern') && hasItem(world, 'key');
  return hasItem(world, 'matches') && hasItem(world, 'lantern') && world.inventory.length === 2;
}
