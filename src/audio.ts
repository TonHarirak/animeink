/** Synthesises a short pseudo-OP jingle with the Web Audio API, seeded per anime. */
let ctx: AudioContext | null = null;

function ensureCtx(): AudioContext {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

export function playOP(seed = 0): void {
  try {
    const c = ensureCtx();
    if (c.state === 'suspended') void c.resume();
    const scale = [262, 294, 330, 392, 440, 523, 587];
    let t = c.currentTime + 0.05;
    for (let i = 0; i < 10; i++) {
      const n = scale[(seed * 3 + i * 4 + i * i) % scale.length] * (i % 4 === 3 ? 2 : 1);
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.value = n;
      o.connect(g);
      g.connect(c.destination);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.start(t);
      o.stop(t + 0.22);
      t += 0.17;
    }
  } catch {
    /* audio not available — ignore */
  }
}
