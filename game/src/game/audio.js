// Small synthesized sounds (no files): the stone's rumble, the clack of granite, sweeping, the crowd.
let context = null;
let rumble = null;

function ensure() {
  if (context) return context;
  const Ctor = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

function noiseBuffer(ac, seconds) {
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * seconds), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
  return buffer;
}

function tone(ac, frequency, seconds, type, volume, slide) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, ac.currentTime + seconds);
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds);
}

export function wake() {
  const ac = ensure();
  if (ac && ac.state === 'suspended') ac.resume();
}

export function playSound(event) {
  const ac = ensure();
  if (!ac || ac.state !== 'running') return;
  if (event.type === 'clack') tone(ac, 520 + Math.min(900, event.force * 260), 0.14, 'triangle', Math.min(0.5, 0.12 + event.force * 0.08), 160);
  else if (event.type === 'throw') tone(ac, 90, 0.35, 'sine', 0.25, 50);
  else if (event.type === 'spin') tone(ac, 180, 1.2, 'sawtooth', 0.07, 520);
  else if (event.type === 'out') tone(ac, 220, 0.3, 'square', 0.06, 110);
  else if (event.type === 'cheer') {
    const source = ac.createBufferSource();
    source.buffer = noiseBuffer(ac, 1.4);
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1.4);
    source.connect(filter).connect(gain).connect(ac.destination);
    source.start();
  } else if (event.type === 'groan') tone(ac, 260, 0.8, 'sawtooth', 0.05, 120);
}

/** The slide's rumble follows the stone's speed; sweeping adds a brush hiss. */
export function setRumble(speed, sweeping) {
  const ac = ensure();
  if (!ac || ac.state !== 'running') return;
  if (!rumble) {
    const source = ac.createBufferSource();
    source.buffer = noiseBuffer(ac, 2);
    source.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    const gain = ac.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(ac.destination);
    source.start();
    rumble = { filter, gain };
  }
  rumble.gain.gain.setTargetAtTime(Math.min(0.16, speed * 0.07) * (speed > 0.02 ? 1 : 0), ac.currentTime, 0.05);
  rumble.filter.frequency.setTargetAtTime(sweeping ? 1500 : 260 + speed * 120, ac.currentTime, 0.05);
}
