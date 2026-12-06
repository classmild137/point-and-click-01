// The Last Light of Gull Rock — every spoken line. One job: the words.
// Tomas remembers what Mira has done, so his lines are picked from the flags;
// the cat answers in purrs. Nothing here knows about drawing or input.
export const OPENING_LINE = {
  speaker: 'Tomas',
  text: 'Storm’s coming in off Gull Rock, Mira. If that light stays dark tonight, the Maribel goes on the rocks.',
};

/** Tomas's line for a visit, chosen from what Mira has already done. */
export function tomasLine(world) {
  const f = world.flags;
  if (f.lanternLit) return 'You did it, girl. Forty years I kept that light, and tonight it’s yours. The Maribel is safe.';
  if (f.doorUnlocked) return 'The room’s open — now light her. Lantern in one hand, a match in the other, and don’t rush the wick.';
  if (f.keyFound) return 'You found my key! Behind the chart, just where I left it in ’98. Go on — the door, then the lamp.';
  if (f.chartRead) return 'Under the chart, Mira. I hid the key there the winter your mother was born. Take it.';
  if (f.talkedTomas <= 1) return 'The light is the whole job, Mira. Matches on the mantel, lantern on the table, and the chart on the wall knows the rest.';
  return 'You’ve asked me twice now — good. A keeper asks twice. The chart on the wall knows the rest.';
}

export const CAT_LINES = [
  'Mrrp. (Mackerel allows exactly one ear scratch, then returns to guarding the fire.)',
  'Prrrt. (Mackerel remembers you. The second scratch is the good one.)',
  'Mrrp. (Mackerel has decided you are staff now. The fire is warm. The storm can wait — the light cannot.)',
];

export const WIN_LINE = 'There she burns! Look at her sweep, Mira — the Maribel will see Gull Rock tonight.';

/** The end-screen epitaph as two centered lines, with the run's time and clicks. */
export function winEpitaph(world) {
  const seconds = Math.max(1, Math.round(((world.wonAt ?? Date.now()) - world.startedAt) / 1000));
  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, '0');
  const clicks = world.moves === 1 ? '1 click' : `${world.moves} clicks`;
  return [
    `The light is lit — ${mm}:${ss}, ${clicks}.`,
    'The Maribel rounds Gull Rock safe, and Mackerel sleeps through the whole storm.',
  ];
}
