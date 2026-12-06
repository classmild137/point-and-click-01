// The Last Light of Gull Rock — sound. One job: tiny synthesized effects with
// the Web Audio API, no audio files. A click, a pickup chime, a talk blip, the
// unlock clunk and the win arpeggio. Silent until the first user gesture.
let ctx = null;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.08) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

/** Play a named effect. Unknown names are silent. */
export function playSound(name) {
  switch (name) {
    case 'click':
      tone(660, 0, 0.06, 'triangle', 0.05);
      break;
    case 'pickup':
      tone(523, 0, 0.12, 'sine', 0.09);
      tone(784, 0.09, 0.16, 'sine', 0.09);
      break;
    case 'talk':
      tone(392, 0, 0.09, 'sine', 0.06);
      tone(440, 0.08, 0.09, 'sine', 0.05);
      break;
    case 'unlock':
      tone(220, 0, 0.1, 'square', 0.05);
      tone(330, 0.1, 0.14, 'square', 0.05);
      break;
    case 'light':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22, 'sine', 0.09));
      break;
    case 'fail':
      tone(180, 0, 0.14, 'triangle', 0.05);
      break;
    default:
      break;
  }
}
