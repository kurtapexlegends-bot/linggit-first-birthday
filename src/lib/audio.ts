// Cross-Device Audio Engine: "You Are My Sunshine" via media-channel WAV + Web Audio SFX

const MASTER_VOLUME = 0.88;
const MELODY_NOTE_FREQ = {
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
} as const;

const upOctave = (hz: number) => hz * 2;

const SUNSHINE_MELODY: Array<{ note: number; beats: number; chord?: number[] }> = [
  // "You are my"
  { note: upOctave(MELODY_NOTE_FREQ.G3), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.C4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.D4), beats: 0.5 },
  // "sun-shine,"
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 1.5, chord: [MELODY_NOTE_FREQ.C4, MELODY_NOTE_FREQ.E4, MELODY_NOTE_FREQ.G4] },
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 1.0 },
  // "my on-ly"
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.D4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 0.5 },
  // "sun-shine,"
  { note: upOctave(MELODY_NOTE_FREQ.C4), beats: 1.5, chord: [MELODY_NOTE_FREQ.C4, MELODY_NOTE_FREQ.E4, MELODY_NOTE_FREQ.G4] },
  { note: upOctave(MELODY_NOTE_FREQ.C4), beats: 1.0 },
  // "You make me"
  { note: upOctave(MELODY_NOTE_FREQ.C4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.D4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 0.5 },
  // "hap-py"
  { note: upOctave(MELODY_NOTE_FREQ.F4), beats: 1.5, chord: [MELODY_NOTE_FREQ.A3, MELODY_NOTE_FREQ.C4, MELODY_NOTE_FREQ.F4] },
  { note: upOctave(MELODY_NOTE_FREQ.A4), beats: 1.0 },
  // "when skies are"
  { note: upOctave(MELODY_NOTE_FREQ.A4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.G4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.F4), beats: 0.5 },
  // "grey."
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 2.5, chord: [MELODY_NOTE_FREQ.C4, MELODY_NOTE_FREQ.E4, MELODY_NOTE_FREQ.G4] },
  // "You'll ne-ver"
  { note: upOctave(MELODY_NOTE_FREQ.C4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.D4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 0.5 },
  // "know, dear,"
  { note: upOctave(MELODY_NOTE_FREQ.F4), beats: 1.5, chord: [MELODY_NOTE_FREQ.A3, MELODY_NOTE_FREQ.C4, MELODY_NOTE_FREQ.F4] },
  { note: upOctave(MELODY_NOTE_FREQ.A4), beats: 1.0 },
  // "how much I"
  { note: upOctave(MELODY_NOTE_FREQ.A4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.G4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.F4), beats: 0.5 },
  // "love you."
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 1.5, chord: [MELODY_NOTE_FREQ.C4, MELODY_NOTE_FREQ.E4, MELODY_NOTE_FREQ.G4] },
  { note: upOctave(MELODY_NOTE_FREQ.C4), beats: 1.0 },
  // "Please don't take"
  { note: upOctave(MELODY_NOTE_FREQ.C4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.D4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 0.5 },
  // "my sun-shine"
  { note: upOctave(MELODY_NOTE_FREQ.F4), beats: 1.0, chord: [MELODY_NOTE_FREQ.B3, MELODY_NOTE_FREQ.D4, MELODY_NOTE_FREQ.G4] },
  { note: upOctave(MELODY_NOTE_FREQ.D4), beats: 1.0 },
  // "a-way."
  { note: upOctave(MELODY_NOTE_FREQ.D4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.E4), beats: 0.5 },
  { note: upOctave(MELODY_NOTE_FREQ.C4), beats: 2.5, chord: [MELODY_NOTE_FREQ.C4, MELODY_NOTE_FREQ.E4, MELODY_NOTE_FREQ.G4] },
];

const BEAT_SECONDS = 60 / 92;

function mixPcmTone(
  samples: Float32Array,
  sampleRate: number,
  startSec: number,
  durationSec: number,
  freq: number,
  amplitude: number,
  harmonicWeight: number,
  attackSec: number,
) {
  const startIdx = Math.max(0, Math.floor(startSec * sampleRate));
  const length = Math.floor(durationSec * sampleRate);
  const endIdx = Math.min(samples.length, startIdx + length);
  const decayRate = Math.log(1000) / Math.max(0.1, durationSec);
  const twoPi = Math.PI * 2;

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / sampleRate;
    const attack = t < attackSec ? t / attackSec : 1;
    const env = amplitude * attack * Math.exp(-t * decayRate);
    const fundamental = Math.sin(twoPi * freq * t);
    const overtone = harmonicWeight > 0 ? harmonicWeight * Math.sin(twoPi * freq * 2 * t) : 0;
    samples[i] += env * (fundamental + overtone);
  }
}

function buildSunshineWavUrl(): string | null {
  if (typeof window === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") {
    return null;
  }

  const sampleRate = 22050;
  const totalBeats = SUNSHINE_MELODY.reduce((acc, item) => acc + item.beats, 0);
  const totalDuration = totalBeats * BEAT_SECONDS;
  const totalSamples = Math.floor(totalDuration * sampleRate);
  const mix = new Float32Array(totalSamples);

  let cursor = 0.04;
  for (const item of SUNSHINE_MELODY) {
    const dur = item.beats * BEAT_SECONDS;
    const noteDecay = Math.min(totalDuration - cursor, Math.max(0.55, dur * 1.45));
    mixPcmTone(mix, sampleRate, cursor, noteDecay, item.note, 0.55, 0.18, 0.015);
    if (item.chord) {
      item.chord.forEach((chordHz, i) => {
        const strumStart = cursor + i * 0.024;
        const pluckDecay = Math.min(totalDuration - strumStart, 0.72);
        if (pluckDecay > 0.05) {
          mixPcmTone(mix, sampleRate, strumStart, pluckDecay, chordHz, 0.22, 0.08, 0.012);
        }
      });
    }
    cursor += dur;
  }

  // Smooth tail fade so loop transition never clicks
  const fadeSamples = Math.min(Math.floor(0.06 * sampleRate), totalSamples);
  for (let i = 0; i < fadeSamples; i++) {
    mix[totalSamples - 1 - i] *= i / fadeSamples;
  }

  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    const abs = Math.abs(mix[i]);
    if (abs > peak) peak = abs;
  }
  const norm = peak > 0 ? 0.86 / peak : 1;

  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, totalSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, mix[i] * norm));
    view.setInt16(offset, Math.round(clamped * 32767), true);
    offset += 2;
  }

  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

function enableMediaAudioSession() {
  if (typeof navigator === "undefined") return;
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  if (nav.audioSession && nav.audioSession.type !== "playback") {
    try {
      nav.audioSession.type = "playback";
    } catch {
      // Ignore if browser rejects audioSession changes
    }
  }
}

class AudioController {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private isMuted = false;
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private cachedWavUrl: string | null = null;
  private unlockArmed = false;
  private lifecycleBound = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }

      // Crisp music-box filter + soft limiter so loud mobile/laptop speakers never clip
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = "lowpass";
      this.filterNode.frequency.setValueAtTime(3800, this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(0.65, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : MASTER_VOLUME, this.ctx.currentTime);

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private runWhenReady(fn: () => void) {
    if (this.isMuted) return;
    enableMediaAudioSession();
    const ctx = this.ensureContext();
    if (!ctx || !this.filterNode) return;

    if (ctx.state === "suspended") {
      void ctx
        .resume()
        .then(() => {
          if (!this.isMuted && this.ctx?.state === "running") fn();
        })
        .catch(() => {});
      return;
    }

    fn();
  }

  private getSunshineWavUrl(): string | null {
    if (!this.cachedWavUrl) {
      this.cachedWavUrl = buildSunshineWavUrl();
    }
    return this.cachedWavUrl;
  }

  private bindLifecycle() {
    if (this.lifecycleBound || typeof document === "undefined") return;
    this.lifecycleBound = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && this.isPlaying && !this.isMuted) {
        this.resumePlayback();
      }
    });
  }

  private armUnlockRetry() {
    if (this.unlockArmed || typeof window === "undefined") return;
    this.unlockArmed = true;

    const retry = () => {
      this.unlockArmed = false;
      window.removeEventListener("pointerdown", retry, true);
      window.removeEventListener("touchend", retry, true);
      window.removeEventListener("click", retry, true);
      window.removeEventListener("keydown", retry, true);
      if (this.isPlaying && !this.isMuted) {
        this.resumePlayback();
      }
    };

    window.addEventListener("pointerdown", retry, true);
    window.addEventListener("touchend", retry, true);
    window.addEventListener("click", retry, true);
    window.addEventListener("keydown", retry, true);
  }

  public prepareLullaby(recording?: boolean | string) {
    if (typeof window === "undefined") return;
    enableMediaAudioSession();
    this.bindLifecycle();
    if (typeof recording !== "string" || !recording) {
      this.getSunshineWavUrl();
    }
  }

  public resumePlayback() {
    if (this.isMuted) return;
    enableMediaAudioSession();
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    if (this.isPlaying && this.htmlAudio && this.htmlAudio.paused) {
      this.htmlAudio.muted = false;
      this.htmlAudio.volume = 0.85;
      void this.htmlAudio.play()?.catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          this.armUnlockRetry();
        }
      });
    }
  }

  public playBubblePop(freq = 540 + Math.random() * 260) {
    this.runWhenReady(() => {
      if (!this.ctx || !this.filterNode) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.9, now + 0.055);

        gain.gain.setValueAtTime(0.44, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

        osc.connect(gain);
        gain.connect(this.filterNode);

        osc.start(now);
        osc.stop(now + 0.08);
      } catch {
        // Ignore
      }
    });
  }

  public playPop() {
    this.playBubblePop(510);
  }

  public playPageTurn() {
    this.runWhenReady(() => {
      if (!this.ctx || !this.filterNode) return;
      try {
        const now = this.ctx.currentTime;
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.09);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = "bandpass";
        bandpass.frequency.setValueAtTime(1200, now);
        bandpass.frequency.exponentialRampToValueAtTime(700, now + 0.09);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        noise.connect(bandpass);
        bandpass.connect(gain);
        gain.connect(this.filterNode);

        noise.start(now);
        noise.stop(now + 0.095);
      } catch {
        // Ignore
      }
    });
  }

  public playSparkle() {
    this.runWhenReady(() => {
      if (!this.ctx || !this.filterNode) return;
      try {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          if (!this.ctx) return;
          const start = this.ctx.currentTime + idx * 0.055;
          this.playCelestaNote(freq, start, 0.45, 0.36);
        });
      } catch {
        // Ignore
      }
    });
  }

  public playPottyCheer() {
    this.runWhenReady(() => {
      if (!this.ctx || !this.filterNode) return;
      try {
        const riff = [392.0, 440.0, 523.25, 659.25];
        riff.forEach((freq, idx) => {
          if (!this.ctx) return;
          this.playCelestaNote(freq, this.ctx.currentTime + idx * 0.08, 0.38, 0.42);
        });
      } catch {
        // Ignore
      }
    });
  }

  public playCandleBlow() {
    this.runWhenReady(() => {
      if (!this.ctx || !this.filterNode) return;
      try {
        const now = this.ctx.currentTime;
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.34);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(950, now);
        lp.frequency.exponentialRampToValueAtTime(180, now + 0.34);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

        noise.connect(lp);
        lp.connect(gain);
        gain.connect(this.filterNode);

        noise.start(now);
        noise.stop(now + 0.35);
      } catch {
        // Ignore
      }
    });
  }

  public startLullaby(recording: boolean | string = true) {
    if (this.isPlaying) {
      this.resumePlayback();
      return;
    }
    this.isPlaying = true;
    enableMediaAudioSession();
    this.bindLifecycle();

    const ctx = this.ensureContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    if (typeof window !== "undefined") {
      const customSrc = typeof recording === "string" && recording ? recording : "";
      const wavSrc = this.getSunshineWavUrl();
      const primarySrc = customSrc || wavSrc || "";

      if (primarySrc) {
        this.startHtmlAudio(primarySrc, customSrc ? wavSrc : null);
        return;
      }
    }

    this.runSynthLullaby();
  }

  private startHtmlAudio(src: string, fallbackWavSrc: string | null) {
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.85;
    audio.muted = this.isMuted;
    audio.setAttribute("playsinline", "");
    this.htmlAudio = audio;

    const handleFailure = (reason?: unknown) => {
      if (!this.isPlaying || this.htmlAudio !== audio) return;
      if (reason instanceof DOMException && reason.name === "NotAllowedError") {
        this.armUnlockRetry();
        return;
      }
      if (fallbackWavSrc && fallbackWavSrc !== src) {
        this.startHtmlAudio(fallbackWavSrc, null);
        return;
      }
      this.htmlAudio = null;
      this.runSynthLullaby();
    };

    audio.onerror = () => handleFailure();

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch((err) => handleFailure(err));
    }
  }

  private runSynthLullaby() {
    const ctx = this.ensureContext();
    if (!ctx || !this.filterNode) return;

    const totalDuration = SUNSHINE_MELODY.reduce((acc, item) => acc + item.beats * BEAT_SECONDS, 0);

    const scheduleLoop = () => {
      if (!this.isPlaying || !this.ctx || !this.filterNode) return;
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      let cursor = this.ctx.currentTime + 0.08;

      SUNSHINE_MELODY.forEach((item) => {
        const dur = item.beats * BEAT_SECONDS;
        this.playCelestaNote(item.note, cursor, Math.max(0.55, dur * 1.45), 0.42);
        if (item.chord) {
          item.chord.forEach((chordHz, i) => {
            this.playWarmPluck(chordHz, cursor + i * 0.025, 0.7, 0.18);
          });
        }
        cursor += dur;
      });

      this.timerId = window.setTimeout(scheduleLoop, totalDuration * 1000);
    };

    scheduleLoop();
  }

  private playCelestaNote(freq: number, startTime: number, decay: number, volume: number) {
    if (!this.ctx || !this.filterNode) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.22, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.filterNode);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + decay + 0.02);
    osc2.stop(startTime + decay + 0.02);
  }

  private playWarmPluck(freq: number, startTime: number, decay: number, volume: number) {
    if (!this.ctx || !this.filterNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

    osc.connect(gain);
    gain.connect(this.filterNode);

    osc.start(startTime);
    osc.stop(startTime + decay + 0.02);
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      const gain = this.masterGain.gain;
      gain.cancelScheduledValues(this.ctx.currentTime);
      gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME, this.ctx.currentTime, 0.02);
    }
    if (this.htmlAudio) {
      this.htmlAudio.muted = muted;
    }
    if (!muted) {
      this.resumePlayback();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public isSoundMuted(): boolean {
    return this.isMuted;
  }
}

export const audioController = new AudioController();
