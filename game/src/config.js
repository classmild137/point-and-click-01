// The Last Light of Gull Rock — configuration: canvas size, palette, hotspot
// definitions and puzzle tuning. One job: every number the other files share.
export const VIEW = { width: 1280, height: 720 };
export const SCENE = { top: 0, bottom: 560, floorY: 520 };
export const DIALOGUE = { top: 566, bottom: 636 };
export const INVENTORY = { top: 642, bottom: 714, slot: 64, gap: 10 };

export const PALETTE = {
  duskSky: '#2b3a5e',
  duskSkyLow: '#7a5a6e',
  sea: '#274b63',
  seaDark: '#1d3a4e',
  wall: '#6b4a35',
  wallDark: '#54382a',
  floor: '#4a3223',
  floorLight: '#5d4029',
  wood: '#7a5233',
  woodDark: '#5f3d24',
  brass: '#d9a441',
  brassLight: '#f2c96a',
  fire: '#ff9a3c',
  fireCore: '#ffd76a',
  beam: 'rgba(255, 244, 190, 0.55)',
  ink: '#f4ead6',
  inkDim: '#c9b896',
  panel: 'rgba(20, 12, 8, 0.82)',
  panelEdge: '#8a6a45',
  hotspot: '#ffd76a',
};

// Hotspots: id, label, rect in scene coordinates, and where Mira stands to use it.
export const HOTSPOTS = [
  { id: 'matches', label: 'Matches on the mantel', x: 128, y: 168, w: 96, h: 64, standX: 190 },
  { id: 'chart', label: 'Old sea chart', x: 512, y: 108, w: 150, h: 96, standX: 590 },
  { id: 'tomas', label: 'Old Tomas, the keeper', x: 636, y: 268, w: 110, h: 200, standX: 700 },
  { id: 'lantern', label: 'Brass lantern', x: 856, y: 330, w: 130, h: 92, standX: 920 },
  { id: 'door', label: 'Lantern-room door', x: 1128, y: 168, w: 116, h: 300, standX: 1080 },
  { id: 'cat', label: 'Mackerel the cat', x: 268, y: 452, w: 120, h: 66, standX: 330 },
];

export const ITEMS = {
  matches: { name: 'Matches', blurb: 'A box of long sea-matches, still dry.' },
  lantern: { name: 'Brass lantern', blurb: 'Polished brass, wick trimmed, waiting for a flame.' },
  key: { name: 'Brass key', blurb: 'Small, warm from the fire. It fits the lantern-room door.' },
};

export const WALK_SPEED = 260; // pixels per second
export const BEAM_SWEEP_SECONDS = 9; // one full sweep of the lighthouse beam
