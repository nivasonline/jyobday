type TrackKey = 'first' | 'second';

const TRACK_SRCS: Record<TrackKey, string> = {
  first: '/first.mp3',
  second: '/second.mp3',
};

const BASE_VOLUME = 0.44;

function easeInOutSine(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * clamped) - 1) / 2;
}

class MusicManager {
  private audios: Partial<Record<TrackKey, HTMLAudioElement>> = {};
  private activeTrack: TrackKey | null = null;
  private muted = false;
  private rafId = 0;

  // Fade envelope state per track
  private fadeMode: 'in' | 'out' | 'steady' = 'steady';
  private fadeStartTime = 0;
  private fadeDurationMs = 2000;
  private fadeStartGain = 0;
  private fadeTargetGain = 1;
  private loopFadeSec = 2.2;
  private isFadingOutLoop = false;

  private getOrCreateAudio(key: TrackKey): HTMLAudioElement {
    let audio = this.audios[key];
    if (!audio) {
      audio = new Audio(TRACK_SRCS[key]);
      audio.preload = 'auto';
      audio.muted = this.muted;
      audio.volume = 0;
      audio.addEventListener('ended', () => {
        if (this.activeTrack === key && this.fadeMode !== 'out') {
          audio!.currentTime = 0;
          audio!.volume = 0;
          this.isFadingOutLoop = false;
          this.fadeMode = 'in';
          this.fadeStartTime = performance.now();
          this.fadeDurationMs = 2200;
          this.fadeStartGain = 0;
          this.fadeTargetGain = 1;
          audio!.play().catch(() => {});
        }
      });
      this.audios[key] = audio;
    }
    return audio;
  }

  private effectiveMaxVolume(): number {
    return BASE_VOLUME;
  }

  private ensureLoop() {
    if (this.rafId) return;

    const tick = (now: number) => {
      if (!this.activeTrack) {
        this.rafId = 0;
        return;
      }

      const audio = this.audios[this.activeTrack];
      if (!audio) {
        this.rafId = 0;
        return;
      }

      const maxVol = this.effectiveMaxVolume();
      let envGain = this.fadeTargetGain;

      if (this.fadeMode === 'in' || this.fadeMode === 'out') {
        const elapsed = now - this.fadeStartTime;
        const progress = Math.min(1, elapsed / Math.max(1, this.fadeDurationMs));
        const eased = easeInOutSine(progress);
        envGain = this.fadeStartGain + (this.fadeTargetGain - this.fadeStartGain) * eased;

        if (progress >= 1) {
          if (this.fadeMode === 'out') {
            audio.pause();
            audio.currentTime = 0;
            audio.volume = 0;
            this.activeTrack = null;
            this.fadeMode = 'steady';
            this.rafId = 0;
            return;
          }
          this.fadeMode = 'steady';
        }
      }

      // Smoothly fade out near the end of the track before looping back to 0
      if (
        this.fadeMode !== 'out' &&
        Number.isFinite(audio.duration) &&
        audio.duration > 1.2
      ) {
        const edgeSec = Math.min(this.loopFadeSec, audio.duration * 0.28);
        const remaining = audio.duration - audio.currentTime;
        if (remaining <= edgeSec && remaining >= 0) {
          this.isFadingOutLoop = true;
          const tailRatio = Math.max(0, Math.min(1, remaining / edgeSec));
          envGain = Math.min(envGain, easeInOutSine(tailRatio));
        } else if (this.isFadingOutLoop && audio.currentTime < edgeSec) {
          // Safeguard if loop restarted tightly
          this.isFadingOutLoop = false;
        }
      }

      audio.muted = this.muted;
      audio.volume = Math.max(0, Math.min(1, envGain * maxVol));

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  public prime(key: TrackKey) {
    const audio = this.getOrCreateAudio(key);
    audio.load();
  }

  public fadeIn(key: TrackKey, fadeDurationMs = 2200) {
    // Stop any other track cleanly
    for (const k of Object.keys(this.audios) as TrackKey[]) {
      if (k !== key) {
        const other = this.audios[k];
        if (other) {
          other.pause();
          other.currentTime = 0;
          other.volume = 0;
        }
      }
    }

    const audio = this.getOrCreateAudio(key);
    audio.currentTime = 0;
    audio.volume = 0;
    audio.muted = this.muted;

    this.activeTrack = key;
    this.isFadingOutLoop = false;
    this.fadeMode = 'in';
    this.fadeStartTime = performance.now();
    this.fadeDurationMs = fadeDurationMs;
    this.fadeStartGain = 0;
    this.fadeTargetGain = 1;

    audio.play().catch(() => {});
    this.ensureLoop();
  }

  public crossfadeTo(nextKey: TrackKey, fadeOutMs = 800, fadeInMs = 2200) {
    const prevKey = this.activeTrack;
    if (prevKey && prevKey !== nextKey) {
      const prev = this.audios[prevKey];
      if (prev && !prev.paused) {
        const startVol = prev.volume;
        const startTime = performance.now();
        const stepOut = (now: number) => {
          const p = Math.min(1, (now - startTime) / Math.max(1, fadeOutMs));
          prev.volume = Math.max(0, startVol * (1 - easeInOutSine(p)));
          if (p < 1) {
            requestAnimationFrame(stepOut);
          } else {
            prev.pause();
            prev.currentTime = 0;
            prev.volume = 0;
          }
        };
        requestAnimationFrame(stepOut);
      }
    }

    this.activeTrack = null;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }

    const audio = this.getOrCreateAudio(nextKey);
    audio.currentTime = 0;
    audio.volume = 0;
    audio.muted = this.muted;

    this.activeTrack = nextKey;
    this.isFadingOutLoop = false;
    this.fadeMode = 'in';
    this.fadeStartTime = performance.now();
    this.fadeDurationMs = fadeInMs;
    this.fadeStartGain = 0;
    this.fadeTargetGain = 1;

    audio.play().catch(() => {});
    this.ensureLoop();
  }

  public fadeOut(durationMs = 850) {
    if (!this.activeTrack) return;
    const audio = this.audios[this.activeTrack];
    if (!audio || audio.paused) {
      this.activeTrack = null;
      return;
    }

    const maxVol = Math.max(0.01, this.effectiveMaxVolume());
    const currentGain = Math.min(1, audio.volume / maxVol);

    this.fadeMode = 'out';
    this.fadeStartTime = performance.now();
    this.fadeDurationMs = durationMs;
    this.fadeStartGain = currentGain;
    this.fadeTargetGain = 0;
    this.ensureLoop();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    for (const audio of Object.values(this.audios)) {
      if (audio) {
        audio.muted = muted;
      }
    }
  }

  public stopAll() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.activeTrack = null;
    this.fadeMode = 'steady';
    for (const audio of Object.values(this.audios)) {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
      }
    }
  }
}

export const music = new MusicManager();
