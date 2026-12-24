// Short, soft sounds made on the spot: stone, wood and a fine click.
let context, noise, enabled = true;

export function enableSound(on) {
  enabled = on;
}

// Phones only allow sound after a tap, so everything is created on the first one.
function wake() {
  context ??= new AudioContext();
  if (context.state !== 'running') context.resume();
  noise ??= makeNoise();
}

function makeNoise() {
  const buffer = context.createBuffer(1, context.sampleRate / 5, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return buffer;
}

// Sends a source through a volume that fades out, then stops it.
function strike(source, { at, volume, length }) {
  const start = context.currentTime + at, fade = context.createGain();
  fade.gain.setValueAtTime(volume, start);
  fade.gain.exponentialRampToValueAtTime(.0001, start + length);
  source.connect(fade).connect(context.destination);
  (source.input ?? source).start(start);
  (source.input ?? source).stop(start + length);
}

// The body of a knock: a low tone that drops slightly.
function thud(pitch, options) {
  const tone = context.createOscillator(), start = context.currentTime + options.at;
  tone.frequency.setValueAtTime(pitch, start);
  tone.frequency.exponentialRampToValueAtTime(pitch * .6, start + options.length);
  strike(tone, options);
}

// The surface of a knock: a grain of filtered noise.
function tick(pitch, options) {
  const input = context.createBufferSource(), filter = context.createBiquadFilter();
  input.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.value = pitch;
  filter.Q.value = 1.5;
  input.connect(filter);
  filter.input = input;
  strike(filter, options);
}

const SOUNDS = {
  jump() { // the number clicks round, then ivory lands on stone
    tick(4200, { at: .13, volume: .12, length: .02 });
    tick(1500, { at: .23, volume: .35, length: .04 });
    thud(190, { at: .23, volume: .3, length: .1 });
  },
  goal() { // off the edge, onto wood
    tick(1500, { at: .1, volume: .2, length: .04 });
    for (const [at, volume] of [[.32, .4], [.47, .18], [.57, .08]]) {
      tick(700, { at, volume, length: .05 });
      thud(130, { at, volume, length: .16 });
    }
  },
  start() {
    tick(900, { at: 0, volume: .25, length: .04 });
    thud(220, { at: 0, volume: .2, length: .09 });
  },
  warning() { // ten seconds left
    tick(3200, { at: 0, volume: .14, length: .025 });
    tick(3200, { at: .16, volume: .14, length: .025 });
  },
  timeout() {
    thud(110, { at: 0, volume: .4, length: .3 });
    tick(500, { at: 0, volume: .25, length: .06 });
  },
};

// The game never depends on sound, so a phone that refuses it changes nothing.
export function playSound(name) {
  if (!enabled) return;
  try {
    wake();
    SOUNDS[name]();
  } catch { /* stay silent */ }
}
