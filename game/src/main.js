// The Last Light of Gull Rock — boot and game loop. One job: wire the canvas,
// the world, input, sound and rendering together, and stage ?shot= scenes
// for screenshots. No game rule lives here; those are in world.js.
import { WALK_SPEED } from './config.js';
import { createWorld, resetWorld } from './world.js';
import { handleClick, handleKey, handlePointerMove, stepWalk } from './input.js';
import { playSound } from './audio.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let world = createWorld();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let shotTime = 0;
if (shot) {
  shotTime = stageShot(shot, world);
  // Hide the title card: a staged shot is mid-game. The end shot keeps its
  // real move count for the epitaph.
  if (shot !== 'end') world.moves = 1;
}

const pointer = { x: 0, y: 0 };
function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toCanvas(event);
  pointer.x = p.x;
  pointer.y = p.y;
  handlePointerMove(world, p.x, p.y);
});

canvas.addEventListener('click', (event) => {
  const p = toCanvas(event);
  const sound = handleClick(world, p.x, p.y, () => {
    world = resetWorld(world);
  });
  if (sound) playSound(sound);
});

window.addEventListener('keydown', (event) => {
  handleKey(world, event, playSound);
});

// The pointer is a hand over hotspots, the default arrow elsewhere.
function updateCursor() {
  canvas.style.cursor = world.hovered ? 'pointer' : 'default';
}

let last = performance.now();
let elapsed = shot ? shotTime : 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;
  const sound = stepWalk(world, dt, WALK_SPEED);
  if (sound) playSound(sound);
  updateCursor();
  render(ctx, world, elapsed, pointer);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
