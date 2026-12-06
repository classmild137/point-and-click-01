// The Last Light of Gull Rock — world state and puzzle rules. One job: what is
// true about the cottage, what the player has, and what each action does.
// The keeper remembers: Tomas's dialogue and the cat's mood change with flags.
import { HOTSPOTS } from './config.js';
import { CAT_LINES, OPENING_LINE, WIN_LINE, tomasLine } from './dialogue.js';

export function createWorld() {
  return {
    // Where Mira stands, and where she is walking to (null when still).
    miraX: 220,
    walkTarget: null,
    facing: 1,
    walking: false,
    // What Mira carries, in the order she picked it up.
    inventory: [],
    // Which inventory item is selected for use (null = none).
    selected: null,
    // Puzzle flags. The keeper remembers each of these.
    flags: {
      chartRead: false,
      keyFound: false,
      doorUnlocked: false,
      lanternLit: false,
      talkedTomas: 0,
      pettedCat: 0,
      won: false,
    },
    // Dialogue line on screen: { speaker, text } or null.
    dialogue: { ...OPENING_LINE },
    // Clicks so far, and when the game started (for the end screen).
    moves: 0,
    startedAt: Date.now(),
    wonAt: null,
    // Which hotspot the pointer is over, for the cursor and the label.
    hovered: null,
    // A short floating message ("Picked up the brass lantern").
    toast: null,
    toastUntil: 0,
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function takeItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
}

/** The hotspots that are usable right now: the key hides until the chart is read. */
export function activeHotspots(world) {
  const list = HOTSPOTS.filter((h) => {
    if (h.id === 'lantern' && hasItem(world, 'lantern')) return false;
    if (h.id === 'matches' && hasItem(world, 'matches')) return false;
    return true;
  });
  if (world.flags.chartRead && !world.flags.keyFound) {
    list.push({ id: 'key', label: 'Brass key under the chart', x: 560, y: 208, w: 54, h: 44, standX: 590 });
  }
  return list;
}

export function say(world, speaker, text) {
  world.dialogue = { speaker, text };
}

export function toast(world, text) {
  world.toast = text;
  world.toastUntil = Date.now() + 2600;
}

/**
 * What happens when Mira reaches a hotspot and uses it. Returns a sound name
 * for the audio layer: 'pickup', 'talk', 'unlock', 'light', 'fail' or null.
 * The puzzle is a chain, not combine-everything: each step follows from the story.
 */
export function useHotspot(world, id) {
  world.moves += 1;
  const f = world.flags;
  switch (id) {
    case 'matches': {
      if (hasItem(world, 'matches')) { say(world, 'Mira', 'I already have the matches.'); return 'fail'; }
      takeItem(world, 'matches');
      say(world, 'Mira', 'Matches — dry, thank the saints. The lantern still needs its flame.');
      toast(world, 'Picked up the matches');
      return 'pickup';
    }
    case 'lantern': {
      if (hasItem(world, 'lantern')) { say(world, 'Mira', 'The lantern is already in my pack.'); return 'fail'; }
      takeItem(world, 'lantern');
      say(world, 'Mira', 'The brass lantern. Heavy, polished — Tomas keeps it ready for nights like this.');
      toast(world, 'Picked up the brass lantern');
      return 'pickup';
    }
    case 'chart': {
      if (!f.chartRead) {
        f.chartRead = true;
        say(world, 'Mira', 'The chart of Gull Rock… and something glints under it. A key, hanging there for years!');
        toast(world, 'Something glints behind the chart');
        return 'talk';
      }
      say(world, 'Mira', 'Gull Rock, the reef, the Maribel’s course — Tomas has sailed it in his head a thousand times.');
      return 'talk';
    }
    case 'key': {
      if (f.keyFound) return 'fail';
      f.keyFound = true;
      takeItem(world, 'key');
      say(world, 'Mira', 'The brass key! Small and warm from the fire. This must open the lantern-room door.');
      toast(world, 'Picked up the brass key');
      return 'pickup';
    }
    case 'tomas': {
      f.talkedTomas += 1;
      return talkToTomas(world);
    }
    case 'door': {
      if (f.lanternLit) { say(world, 'Mira', 'The lamp is lit and the beam is turning. Gull Rock is safe tonight.'); return 'fail'; }
      if (!f.doorUnlocked) {
        if (!hasItem(world, 'key')) {
          say(world, 'Tomas', 'That door’s locked, and the key’s gone walkabout. Check the chart — I hid things behind it when I was young and clever.');
          return 'fail';
        }
        f.doorUnlocked = true;
        say(world, 'Mira', 'The key turns! The lantern room is open — now the lamp itself needs a flame.');
        toast(world, 'The lantern-room door swings open');
        return 'unlock';
      }
      if (!hasItem(world, 'lantern')) {
        say(world, 'Mira', 'The lamp room is open, but the lantern is still on the table. I need to bring it up.');
        return 'fail';
      }
      if (!hasItem(world, 'matches')) {
        say(world, 'Mira', 'The lantern is here, but I have nothing to light it with. The matches are on the mantel.');
        return 'fail';
      }
      f.lanternLit = true;
      f.won = true;
      world.wonAt = Date.now();
      say(world, 'Tomas', WIN_LINE);
      toast(world, 'The light is lit!');
      return 'light';
    }
    case 'cat': {
      f.pettedCat += 1;
      const line = CAT_LINES[Math.min(f.pettedCat, CAT_LINES.length) - 1];
      say(world, 'Mackerel', line);
      return 'talk';
    }
    default:
      return null;
  }
}

/** Tomas remembers what Mira has done: his lines change with the flags. */
export function talkToTomas(world) {
  say(world, 'Tomas', tomasLine(world));
  return 'talk';
}

/** Reset for "Play again" after the win. */
export function resetWorld(world) {
  const fresh = createWorld();
  fresh.miraX = world.miraX;
  return fresh;
}
