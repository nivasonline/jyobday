import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GIFT_CONFIG } from '../data/giftConfig';
import { sound } from '../utils/sound';
import { music } from '../utils/music';

interface Scene6LetterProps {
  onNext: () => void;
}

export function Scene6Letter({ onNext }: Scene6LetterProps) {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'reading'>('sealed');
  const [leaving, setLeaving] = useState(false);

  const handleOpenEnvelope = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    sound.playWhoosh();
    music.crossfadeTo('second', 900, 2200);
    setTimeout(() => sound.playPaperRustle(), 260);
    setTimeout(() => {
      sound.playChime(1);
      setStage('reading');
    }, 950);
  };

  const handleContinueToVideo = () => {
    if (leaving) return;
    setLeaving(true);
    music.fadeOut(850);
    sound.playSparkle();
    sound.playWhoosh();
    setTimeout(() => {
      onNext();
    }, 620);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.55 }}
      className="soft-scroll relative flex min-h-dvh w-full flex-col items-center justify-between overflow-y-auto px-5 pt-16 pb-8 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, #2d1447 0%, #170a28 58%, #0d0618 100%)',
      }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 text-center"
      >
        <p className="text-xs font-semibold tracking-[0.24em] text-amber-200/80 uppercase">
          a quiet moment
        </p>
        <h2 className="font-display mx-auto mt-2 max-w-[310px] text-xl leading-snug font-semibold text-rose-100">
          One last thing, {GIFT_CONFIG.recipientName}...{' '}
          <span className="text-amber-200">{GIFT_CONFIG.senderName}</span> wrote you a letter.
        </h2>
      </motion.div>

      {/* Center Stage: Sealed Gold Envelope OR Unfolded Stationery Sheet */}
      <div className="relative z-10 my-5 flex w-full flex-1 flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {stage !== 'reading' ? (
            <motion.div
              key="envelope"
              exit={{ opacity: 0, y: 24, scale: 0.92 }}
              transition={{ duration: 0.4 }}
              className="relative flex flex-col items-center"
            >
              {/* Soft golden halo behind envelope */}
              <div className="pointer-events-none absolute top-1/2 left-1/2 h-56 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/20 blur-3xl" />

              <motion.button
                type="button"
                onClick={handleOpenEnvelope}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="relative cursor-pointer focus:outline-none"
                style={{ perspective: 900 }}
              >
                {/* Rising Stationery Preview inside envelope when opening */}
                <motion.div
                  initial={{ y: 0, opacity: 0 }}
                  animate={
                    stage === 'opening'
                      ? { y: -64, opacity: 1 }
                      : { y: 0, opacity: 0 }
                  }
                  transition={{ delay: 0.25, duration: 0.65, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-x-4 top-2 z-10 h-32 rounded-t-xl border border-amber-200/60 bg-[#fff9f0] p-4 shadow-lg"
                >
                  <p className="font-letter text-lg italic text-rose-900">
                    {GIFT_CONFIG.letter.salutation}
                  </p>
                  <div className="mt-2 h-1.5 w-3/4 rounded bg-rose-900/15" />
                  <div className="mt-2 h-1.5 w-2/3 rounded bg-rose-900/10" />
                </motion.div>

                {/* Gold Envelope Body SVG */}
                <div className="relative z-20 h-[196px] w-[300px]">
                  <svg
                    viewBox="0 0 300 196"
                    className="h-full w-full drop-shadow-[0_22px_38px_rgba(0,0,0,0.5)]"
                  >
                    <defs>
                      <linearGradient id="envBack" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fde68a" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#b45309" />
                      </linearGradient>
                      <linearGradient id="envFront" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#d97706" />
                        <stop offset="50%" stopColor="#fbbf24" />
                        <stop offset="100%" stopColor="#fef08a" />
                      </linearGradient>
                    </defs>

                    {/* Envelope back */}
                    <rect x="4" y="6" width="292" height="184" rx="14" fill="url(#envBack)" />
                    {/* Inner dark gold shadow */}
                    <rect x="12" y="14" width="276" height="168" rx="10" fill="#78350f" fillOpacity="0.22" />

                    {/* Left & Right side folds */}
                    <path d="M6 12 L150 108 L6 184 Z" fill="#f59e0b" fillOpacity="0.92" />
                    <path d="M294 12 L150 108 L294 184 Z" fill="#eab308" fillOpacity="0.88" />
                    {/* Bottom fold */}
                    <path
                      d="M6 184 L150 94 L294 184 C290 188 286 190 280 190 H20 C14 190 10 188 6 184 Z"
                      fill="url(#envFront)"
                      stroke="#fef3c7"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                  </svg>

                  {/* Animated Top Flap */}
                  <motion.div
                    initial={{ rotateX: 0 }}
                    animate={stage === 'opening' ? { rotateX: -175 } : { rotateX: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                    className="pointer-events-none absolute top-0 left-0 z-30 h-[112px] w-full"
                  >
                    <svg viewBox="0 0 300 112" className="h-full w-full">
                      <defs>
                        <linearGradient id="envFlap" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#fef08a" />
                          <stop offset="55%" stopColor="#fbbf24" />
                          <stop offset="100%" stopColor="#d97706" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M6 10 C8 6 14 4 20 4 H280 C286 4 292 6 294 10 L150 108 Z"
                        fill="url(#envFlap)"
                        stroke="#fef9c3"
                        strokeOpacity="0.55"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </motion.div>

                  {/* Crimson Wax Monogram Seal */}
                  <motion.div
                    animate={
                      stage === 'opening'
                        ? { scale: 1.2, opacity: 0, y: -18 }
                        : { scale: [1, 1.06, 1] }
                    }
                    transition={
                      stage === 'opening'
                        ? { duration: 0.35 }
                        : { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="absolute top-[74px] left-1/2 z-40 flex h-16 w-16 -translate-x-1/2 items-center justify-center"
                  >
                    <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_6px_14px_rgba(127,29,29,0.55)]">
                      <defs>
                        <radialGradient id="waxSeal" cx="35%" cy="30%" r="72%">
                          <stop offset="0%" stopColor="#fb7185" />
                          <stop offset="48%" stopColor="#be123c" />
                          <stop offset="100%" stopColor="#881337" />
                        </radialGradient>
                      </defs>
                      <path
                        d="M32 3 C37 3 41 6 45 7 C50 8 54 11 56 16 C58 20 61 24 61 29 C61 34 59 38 58 43 C57 48 53 52 48 55 C44 58 39 61 34 61 C29 61 24 59 19 57 C14 55 10 51 8 46 C6 42 3 37 3 32 C3 27 5 22 7 18 C9 13 13 9 18 7 C22 5 27 3 32 3 Z"
                        fill="url(#waxSeal)"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="21"
                        fill="none"
                        stroke="#fecdd3"
                        strokeOpacity="0.45"
                        strokeWidth="1.2"
                      />
                      <text
                        x="32"
                        y="39"
                        textAnchor="middle"
                        fontFamily="Georgia, serif"
                        fontWeight="700"
                        fontSize="22"
                        fill="#fff1f2"
                      >
                        {GIFT_CONFIG.monogramInitial}
                      </text>
                    </svg>
                  </motion.div>
                </div>
              </motion.button>

              {/* Pulsing tap indicator */}
              <motion.div
                animate={{ opacity: [0.45, 1, 0.45], y: [0, -3, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
                className="mt-7 flex items-center gap-2 rounded-full border border-amber-200/25 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-[0.2em] text-amber-200/90 uppercase"
              >
                <span>tap seal to open</span>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="stationery"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              className="stationery-lines relative w-full rounded-2xl border border-amber-200/70 bg-[#fff9f0] px-6 py-7 text-rose-950 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
            >
              {/* Decorative top wax dot */}
              <div className="mb-4 flex items-center justify-between border-b border-rose-900/10 pb-3">
                <span className="text-[10px] font-bold tracking-[0.24em] text-rose-500 uppercase">
                  personal note
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-700 font-display text-xs font-bold text-rose-50 shadow">
                  {GIFT_CONFIG.monogramInitial}
                </span>
              </div>

              <p className="font-letter text-[1.45rem] font-semibold italic text-rose-900">
                {GIFT_CONFIG.letter.salutation}
              </p>

              <div className="mt-3 space-y-3.5">
                {GIFT_CONFIG.letter.paragraphs.map((para, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + idx * 0.14, duration: 0.5 }}
                    className="font-letter text-[1.15rem] leading-[1.6] font-medium text-rose-950/90"
                  >
                    {para}
                  </motion.p>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-6 text-right"
              >
                <p className="font-letter text-lg italic text-rose-800">
                  {GIFT_CONFIG.letter.closing}
                </p>
                <p className="font-display mt-0.5 text-xl font-bold text-rose-950">
                  {GIFT_CONFIG.letter.signature}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Continue Button when letter is open */}
      <div className="relative z-10 w-full">
        {stage === 'reading' && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleContinueToVideo}
            disabled={leaving}
            className="w-full cursor-pointer rounded-full bg-gradient-to-r from-amber-400 via-rose-400 to-pink-500 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_10px_30px_-5px_rgba(251,191,36,0.45)] disabled:opacity-75"
          >
            Continue ✨
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
