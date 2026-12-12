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
    dispose() {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
      void audio.close();
    },
  };
}
