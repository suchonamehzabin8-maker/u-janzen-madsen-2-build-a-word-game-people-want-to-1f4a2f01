// audio.js — WebAudio forge sounds. No audio files: every sound is
// synthesized, so the game stays self-contained and offline.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type, gain, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + start + dur);
    g.gain.setValueAtTime(gain, ac.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.02);
  }

  function noise(start, dur, gain, filterFreq) {
    const ac = ensure();
    if (!ac || muted) return;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, ac.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(ac.currentTime + start);
  }

  return {
    unlock() { ensure(); },
    setMuted(value) { muted = Boolean(value); },
    isMuted() { return muted; },
    click() { tone(660, 0, 0.05, 'square', 0.05); },
    pick() { tone(520, 0, 0.06, 'triangle', 0.09, 700); },
    clank() { // hammer on the anvil
      noise(0, 0.12, 0.25, 3200);
      tone(1240, 0, 0.16, 'square', 0.06, 830);
      tone(2090, 0.01, 0.1, 'sine', 0.05, 1560);
    },
    chime(combo) { // rising arpeggio, taller as the chain grows
      const base = 523.25;
      const steps = Math.min(5, Math.max(2, combo + 1));
      for (let i = 0; i < steps; i++) {
        tone(base * Math.pow(2, [0, 4, 7, 12, 16][i] / 12), i * 0.07, 0.22, 'sine', 0.11);
      }
    },
    thud() { tone(140, 0, 0.18, 'sine', 0.16, 70); noise(0, 0.08, 0.08, 400); },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.12));
      noise(0.33, 0.25, 0.06, 5000);
    },
    cold() { tone(392, 0, 0.5, 'sine', 0.1, 196); tone(330, 0.25, 0.6, 'sine', 0.08, 165); },
  };
}
