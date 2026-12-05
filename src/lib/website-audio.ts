export type WebsiteSound = 'click' | 'transition';

const MUSIC_LEVEL = 0.12;

export function createWebsiteAudio() {
  const Audio = window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Audio) return null;

  const context = new Audio();
  const mix = context.createGain();
  mix.gain.value = 0;
  mix.connect(context.destination);

  const music = new window.Audio();
  music.preload = 'none';
  music.loop = true;
  music.src = '/assets/audio/technology-calming-corporate-loop.mp3';
  const musicGain = context.createGain();
  musicGain.gain.value = 0;
  context.createMediaElementSource(music).connect(musicGain).connect(mix);

  const wind = context.createBuffer(1, Math.round(context.sampleRate * 0.33), context.sampleRate);
  const samples = wind.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  let sleepTimer: number | undefined;
  let playing = false;

  music.addEventListener('playing', () => {
    if (!playing) return;
    const now = context.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(0, now);
    musicGain.gain.linearRampToValueAtTime(MUSIC_LEVEL, now + 0.45);
  });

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

  function suspend() {
    music.pause();
    void context.suspend().catch(() => {});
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
      envelope.gain.linearRampToValueAtTime(0.036, now + 0.012);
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
      envelope.gain.linearRampToValueAtTime(0.063, now + 0.09);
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
      const resumed = context.resume();
      if (shouldFadeIn) fadeTo(1, 0.45);
      // Request media playback in the same activation as the audio context.
      if (music.paused) void music.play().catch(() => {});
      await resumed;
    },
    pause(immediate = false) {
      playing = false;
      window.clearTimeout(sleepTimer);
      const delay = immediate ? 0 : 0.23;
      fadeTo(0, delay);
      if (immediate) suspend();
      else sleepTimer = window.setTimeout(suspend, 240);
    },
    play,
    dispose() {
      playing = false;
      window.clearTimeout(sleepTimer);
      music.pause();
      music.removeAttribute('src');
      music.load();
      void context.close().catch(() => {});
    },
  };
}
