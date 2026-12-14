import { useState } from 'react';
import { motion } from 'framer-motion';
import { sound } from '../utils/sound';

interface Scene2WishSplashProps {
  onNext: () => void;
}

export function Scene2WishSplash({ onNext }: Scene2WishSplashProps) {
  const [leaving, setLeaving] = useState(false);

  const handleAdvance = () => {
    if (leaving) return;
    setLeaving(true);
    sound.unlock();
    sound.playSparkle();
    sound.playWhoosh();
    setTimeout(onNext, 260);
  };

  return (
    <motion.div
      onClick={handleAdvance}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.6 }}
      className="relative flex min-h-dvh w-full cursor-pointer flex-col items-center justify-between overflow-hidden px-7 py-20 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #be185d 0%, #881337 38%, #4c0519 72%, #19040e 100%)',
      }}
    >
      {/* Breathing central crimson-pink glow */}
      <motion.div
        animate={{ scale: [0.95, 1.12, 0.95], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-400/25 blur-3xl"
      />

      <div className="h-6" />

      {/* Staggered typography */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7, ease: 'easeOut' }}
          className="font-display mb-5 text-xl italic tracking-wide text-pink-200/90"
        >
          make a wish...
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.65, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="font-display py-1 text-[3.15rem] leading-[1.14] font-extrabold tracking-tight text-rose-50 [text-shadow:0_6px_26px_rgba(255,182,193,0.45),0_4px_14px_rgba(0,0,0,0.35)]"
        >
          Happy
          <br />
          Birthday
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.7 }}
          className="my-6 h-px w-24 bg-gradient-to-r from-transparent via-pink-300/70 to-transparent"
        />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.25, duration: 0.75, ease: 'easeOut' }}
          className="text-sm font-medium tracking-[0.2em] text-rose-100/85 uppercase"
        >
          to someone worth celebrating
        </motion.p>
      </div>

      {/* Tap to continue prompt */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.35, 0.9, 0.35] }}
        transition={{ delay: 1.6, duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex items-center gap-2 text-xs font-medium tracking-[0.22em] text-pink-100/80 uppercase"
      >
        <span>tap anywhere</span>
        <span>→</span>
      </motion.div>
    </motion.div>
  );
}
