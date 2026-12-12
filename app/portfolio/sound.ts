// A slow suspended chord with drifting stereo partials. Audio is created on opt-in only.
export function soundscape() {
  const audio = new AudioContext();
  const master = audio.createGain();
  master.gain.value = 0;
  master.connect(audio.destination);
  const tones = [110, 164.81, 220.18, 246.94, 329.63, 415.3, 493.88, 659.25];
  tones.forEach((hz, i) => {
    const voice = audio.createOscillator();
    voice.frequency.value = hz;
    const pan = audio.createStereoPanner();
    pan.pan.value = 0.65 * Math.sin(i * 4.1);
    const level = audio.createGain();
    const a = 0.047 / (1 + i * 0.27);
    level.gain.value = a;
    const pulse = audio.createOscillator(),
      depth = audio.createGain();
    depth.gain.value = a * 0.85;
    pulse.frequency.value = 0.028 + i * 0.013;
    pulse.connect(depth).connect(level.gain);
    voice.connect(level).connect(pan).connect(master);
    pulse.start();
    voice.start();
  });
  let enabled = false;
  function visibility() {
    if (document.hidden) void audio.suspend();
    else if (enabled) void audio.resume();
  }
  document.addEventListener("visibilitychange", visibility);
  let timer: number | undefined;
  return {
    play(on: boolean) {
      enabled = on;
      window.clearTimeout(timer);
      if (on) void audio.resume();
      master.gain.setTargetAtTime(on ? 0.7 : 0, audio.currentTime, 0.21);
      if (!on) timer = window.setTimeout(() => void audio.suspend(), 1200);
    },
    bonk(streak: number, finish: boolean) {
      if (!enabled) return;
      const time = audio.currentTime + 0.075;
      function note(hz: number, end: number, at: number, duration: number) {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(hz, at);
        oscillator.frequency.exponentialRampToValueAtTime(end, at + duration);
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.23, at + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, at + duration);
        oscillator.connect(gain).connect(master);
        oscillator.start(at);
        oscillator.stop(at + duration);
      }
      note(360, 65, time, 0.13);
      if (finish) {
        [523, 659, 784, 1047].forEach((hz, i) =>
          note(hz, hz, time + 0.08 + i * 0.085, 0.26),
        );
      } else if (streak) {
        const hz = tones[Math.min(7, streak + 2)] * 2;
        note(hz, hz, time + 0.05, 0.16);
      }
    },
    bowl(action: "roll" | "strike" | "hit" | "final" | "win", value = 0) {
      if (!enabled) return;
      const now = audio.currentTime;
      function tone(
        start: number,
        end: number,
        gain: number,
        offset: number,
        duration: number,
        type: OscillatorType = "triangle",
      ) {
        const voice = audio.createOscillator(),
          level = audio.createGain(),
          at = now + offset;
        voice.type = type;
        voice.frequency.setValueAtTime(start, at);
        voice.frequency.exponentialRampToValueAtTime(end, at + duration);
        level.gain.setValueAtTime(0.0001, at);
        level.gain.linearRampToValueAtTime(gain, at + 0.005);
        level.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        voice.connect(level).connect(master);
        voice.start(at);
        voice.stop(at + duration + 0.01);
      }
      if (action === "roll") tone(128, 40, 0.26, 0, 0.7);
      if (action === "hit" || action === "strike")
        for (let i = 0; i < Math.min(10, value); i++)
          tone(660 + Math.random() * 420, 97, 0.16, i * 0.023, 0.118, "sine");
      if (action === "strike" || action === "win")
        [392, 494, 587, 784, 988, 1175].forEach((v, i) =>
          tone(v, v, 0.18, 0.14 + i * 0.063, 0.48),
        );
      if (action === "final") {
        const f = [110, 110, 98, 82.4][Math.floor(value / 8) % 4];
        tone(f, f * 0.96, 0.2, 0, 0.29);
        tone(f * [2, 3, 4, 6, 4, 3, 6, 8][value % 8], f * 2, 0.077, 0, 0.23);
      }
    },
    dispose() {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
      void audio.close();
    },
  };
}
