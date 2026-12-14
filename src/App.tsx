import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ParticleCanvas,
  type AmbientMode,
  type ParticleCanvasHandle,
  type BurstOptions,
} from './components/ParticleCanvas';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2WishSplash } from './scenes/Scene2WishSplash';
import { Scene3HeartTree } from './scenes/Scene3HeartTree';
import { Scene4CakeReveal } from './scenes/Scene4CakeReveal';
import { Scene5BalloonPop } from './scenes/Scene5BalloonPop';
import { Scene6Letter } from './scenes/Scene6Letter';
import { Scene7VideoMemory } from './scenes/Scene7VideoMemory';
import { Scene8Finale } from './scenes/Scene8Finale';
import { sound } from './utils/sound';
import { music } from './utils/music';

export function App() {
  const [scene, setScene] = useState<number>(1);
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const particleRef = useRef<ParticleCanvasHandle | null>(null);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.setMuted(next);
    music.setMuted(next);
    if (!next) {
      sound.unlock();
      sound.playStretchTick(0.8);
    }
  };

  const handleBurst = useCallback((opts: BurstOptions) => {
    particleRef.current?.burst(opts);
  }, []);

  const handleReplay = () => {
    music.stopAll();
    setReplayNonce((n) => n + 1);
    setScene(1);
  };

  const isLightScene = scene === 1 || scene === 3;

  const ambientMode: AmbientMode =
    scene === 2
      ? 'motes'
      : scene === 4 || scene === 5 || scene === 6 || scene === 7
        ? 'stars'
        : scene === 8
          ? 'confetti-rain'
          : 'none';

  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center bg-[#0c0614]">
      {/* Subtle desktop backdrop ambient glow */}
      <div className="pointer-events-none fixed inset-0 hidden sm:block">
        <div className="absolute top-1/2 left-1/2 h-[640px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/10 blur-[120px]" />
      </div>

      {/* Mobile-first vertical viewport container (max-w-[430px], min-h-dvh) */}
      <main className="relative min-h-dvh w-full max-w-[430px] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.65)] sm:border-x sm:border-white/10">
        {/* Global HTML5 Canvas particle & confetti layer */}
        <ParticleCanvas ref={particleRef} mode={ambientMode} />

        {/* Subtle Top-Right Mute / Unmute Toggle */}
        <motion.button
          type="button"
          onClick={handleToggleMute}
          whileTap={{ scale: 0.9 }}
          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          style={{ top: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}
          className={`absolute right-4 z-40 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
            isLightScene
              ? 'border-rose-300/60 bg-white/65 text-rose-900 hover:bg-white/85'
              : 'border-white/20 bg-black/30 text-white/90 hover:bg-black/50'
          }`}
        >
          {isMuted ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </motion.button>

        {/* 8 Seamless Emotional Scenes */}
        <AnimatePresence mode="wait">
          {scene === 1 && (
            <Scene1Intro
              key={`s1-${replayNonce}`}
              onBurst={handleBurst}
              onComplete={() => setScene(2)}
            />
          )}
          {scene === 2 && (
            <Scene2WishSplash
              key={`s2-${replayNonce}`}
              onNext={() => setScene(3)}
            />
          )}
          {scene === 3 && (
            <Scene3HeartTree
              key={`s3-${replayNonce}`}
              onNext={() => setScene(4)}
            />
          )}
          {scene === 4 && (
            <Scene4CakeReveal
              key={`s4-${replayNonce}`}
              onBurst={handleBurst}
              onNext={() => setScene(5)}
            />
          )}
          {scene === 5 && (
            <Scene5BalloonPop
              key={`s5-${replayNonce}`}
              onBurst={handleBurst}
              onNext={() => setScene(6)}
            />
          )}
          {scene === 6 && (
            <Scene6Letter
              key={`s6-${replayNonce}`}
              onNext={() => setScene(7)}
            />
          )}
          {scene === 7 && (
            <Scene7VideoMemory
              key={`s7-${replayNonce}`}
              isMuted={isMuted}
              onNext={() => setScene(8)}
            />
          )}
          {scene === 8 && (
            <Scene8Finale
              key={`s8-${replayNonce}`}
              onReplay={handleReplay}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
