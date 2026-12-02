export type WebsiteSound = 'click' | 'transition';

export function createWebsiteAudio() {
  const Audio = window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Audio) return null;

  const context = new Audio();
  const mix = context.createGain();
  mix.gain.value = 0;
  mix.connect(context.destination);

  const pad = context.createGain();
  pad.gain.value = 0.018;
  pad.connect(mix);

  // Sustained sine waves form a quiet chord with no audible loop seam.
  for (const [frequency, level] of [[146.83, 0.46], [220, 0.24], [293.66, 0.15]]) {
    const oscillator = context.createOscillator();
    const voice = context.createGain();
    oscillator.frequency.value = frequency;
    voice.gain.value = level;
    oscillator.connect(voice).connect(pad);
    oscillator.start();
  }

  const breath = context.createOscillator();
  const depth = context.createGain();
  breath.frequency.value = 0.105;
  depth.gain.value = 0.004;
  breath.connect(depth).connect(pad.gain);
  breath.start();

  const wind = context.createBuffer(1, Math.round(context.sampleRate * 0.33), context.sampleRate);
  const samples = wind.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  let sleepTimer: number | undefined;
  let playing = false;

  function fadeTo(level: number, seconds: number) {
    const now = context.currentTime;
    if (typeof mix.gain.cancelAndHoldAtTime === 'function') {
      mix.gain.cancelAndHoldAtTime(now);
    } else {
      const currentLevel = mix.gain.value;
      mix.gain.cancelScheduledValues(now);
      mix.gain.setValueAtTime(currentLevel, now);
    }
    mix.gain.linearRampToValueAtTime(level, now + seconds);
  }

  function play(sound: WebsiteSound) {
    if (!playing || context.state !== 'running') return;
    const now = context.currentTime;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, now);
    envelope.connect(mix);

    if (sound === 'click') {
      const tone = context.createOscillator();
      tone.frequency.setValueAtTime(720, now);
      tone.frequency.exponentialRampToValueAtTime(480, now + 0.09);
      envelope.gain.linearRampToValueAtTime(0.024, now + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      tone.connect(envelope);
      tone.start(now);
      tone.stop(now + 0.135);
      tone.onended = () => envelope.disconnect();
    } else {
      const noise = context.createBufferSource();
      const filter = context.createBiquadFilter();
      noise.buffer = wind;
      filter.type = 'bandpass';
      filter.Q.value = 0.65;
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(1150, now + 0.23);
      envelope.gain.linearRampToValueAtTime(0.045, now + 0.09);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.31);
      noise.connect(filter).connect(envelope);
      noise.start(now);
      noise.onended = () => envelope.disconnect();
    }
  }

  return {
    async start() {
      window.clearTimeout(sleepTimer);
      const shouldFadeIn = !playing;
      playing = true;
      await context.resume();
      if (!playing) return;
      if (shouldFadeIn) fadeTo(1, 0.45);
    },
    pause(immediate = false) {
      playing = false;
      window.clearTimeout(sleepTimer);
      const delay = immediate ? 0 : 0.23;
      fadeTo(0, delay);
      if (immediate) void context.suspend().catch(() => {});
      else sleepTimer = window.setTimeout(() => void context.suspend().catch(() => {}), 240);
    },
    play,
    dispose() {
      playing = false;
      window.clearTimeout(sleepTimer);
      void context.close().catch(() => {});
    },
  };
}
