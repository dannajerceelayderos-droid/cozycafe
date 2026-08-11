// ============================================================
// Tiny cozy sound engine — all synthesized with WebAudio.
// No audio files needed; warm, soft, subtle.
// ============================================================

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxOn = true;
let musicVol = 0.5;
let sfxVol = 0.7;
let musicTimer: number | null = null;

function ensure(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = musicVol * 0.25;
      musicGain.connect(master);
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() { ensure(); }

export function setSfx(on: boolean, vol: number) {
  sfxOn = on;
  sfxVol = vol;
}
export function setMusic(on: boolean, vol: number) {
  musicVol = vol;
  ensure();
  if (musicGain && ctx) {
    musicGain.gain.setTargetAtTime(on ? vol * 0.22 : 0, ctx.currentTime, 0.3);
  }
  if (on) startMusic(); else stopMusic();
}

type Tone = { freq: number; dur: number; type?: OscillatorType; when?: number; gain?: number; slideTo?: number };

function tone({ freq, dur, type = 'sine', when = 0, gain = 0.2, slideTo }: Tone) {
  const c = ensure();
  if (!c || !master || !sfxOn) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain * sfxVol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur: number, gain: number, freq: number) {
  const c = ensure();
  if (!c || !master || !sfxOn) return;
  const t0 = c.currentTime;
  const buffer = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const g = c.createGain();
  g.gain.value = gain * sfxVol;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

export const sfx = {
  click:  () => tone({ freq: 520, dur: 0.08, type: 'triangle', gain: 0.12 }),
  pop:    () => tone({ freq: 660, dur: 0.12, type: 'sine', gain: 0.16, slideTo: 880 }),
  bell:   () => { tone({ freq: 880, dur: 0.5, type: 'sine', gain: 0.18 }); tone({ freq: 1320, dur: 0.4, when: 0.05, gain: 0.1 }); },
  pour:   () => noise(0.5, 0.05, 1600),
  steam:  () => noise(0.4, 0.04, 3200),
  coin:   () => { tone({ freq: 988, dur: 0.1, type: 'square', gain: 0.09 }); tone({ freq: 1319, dur: 0.16, when: 0.06, type: 'square', gain: 0.08 }); },
  sparkle:() => { [1046, 1318, 1568, 2093].forEach((f, i) => tone({ freq: f, dur: 0.3, when: i * 0.06, gain: 0.06, type: 'sine' })); },
  happy:  () => { [523, 659, 784].forEach((f, i) => tone({ freq: f, dur: 0.24, when: i * 0.08, gain: 0.12, type: 'triangle' })); },
  sad:    () => tone({ freq: 300, dur: 0.4, type: 'sine', gain: 0.12, slideTo: 180 }),
  whisk:  () => noise(0.12, 0.03, 2400),
};

// Gentle generative music: soft arpeggio pad on a lazy loop.
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]; // C major pentatonic-ish
let musicRunning = false;

function playChord() {
  const c = ensure();
  if (!c || !musicGain || !musicRunning) return;
  const root = SCALE[Math.floor(Math.random() * 3)];
  const notes = [root, root * 1.25, root * 1.5];
  notes.forEach((f, i) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = f / 2;
    const t0 = c.currentTime + i * 0.18;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.5, t0 + 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 2.6);
    osc.connect(g); g.connect(musicGain!);
    osc.start(t0); osc.stop(t0 + 2.8);
  });
}

function startMusic() {
  if (musicRunning) return;
  const c = ensure();
  if (!c) return;
  musicRunning = true;
  playChord();
  musicTimer = window.setInterval(playChord, 3200);
}
function stopMusic() {
  musicRunning = false;
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
