import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { GIFT_CONFIG } from '../data/giftConfig';
import { sound } from '../utils/sound';
import type { BurstOptions } from '../components/ParticleCanvas';

interface Scene4CakeRevealProps {
  onNext: () => void;
  onBurst: (opts: BurstOptions) => void;
}

export function Scene4CakeReveal({ onNext, onBurst }: Scene4CakeRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<'baking' | 'frosted' | 'lit'>('baking');

  useEffect(() => {
    const t1 = setTimeout(() => {
      setStage('frosted');
      sound.playChime(0);
    }, 1150);

    const t2 = setTimeout(() => {
      setStage('lit');
      sound.playSparkle();
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        onBurst({
          x: rect.width / 2,
          y: rect.height * 0.42,
          colors: ['#fb7185', '#fbbf24', '#c084fc', '#2dd4bf', '#fef08a'],
          count: 58,
          spread: 380,
          shape: 'confetti',
        });
      }
    }, 2050);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onBurst]);

  const handleAdvance = () => {
    if (stage !== 'lit') return;
    sound.playSparkle();
    sound.playWhoosh();
    onNext();
  };

  return (
    <motion.div
      ref={containerRef}
      onClick={handleAdvance}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.6 }}
      className="relative flex min-h-dvh w-full cursor-pointer flex-col items-center justify-between overflow-hidden px-6 pt-16 pb-10 select-none"
      style={{
        background:
          'linear-gradient(180deg, #130820 0%, #241038 52%, #130a22 100%)',
      }}
    >
      {/* Top Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 text-center"
      >
        <p className="font-display text-2xl font-semibold tracking-wide text-rose-100">
          First things first 🎂
        </p>
        <motion.div
          animate={{ opacity: stage === 'lit' ? 0 : 1 }}
          className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-pink-200 backdrop-blur-sm"
        >
          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-amber-300" />
          <span>Baking something sweet...</span>
        </motion.div>
      </motion.div>

      {/* Center Multi-Tier Cake SVG */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {stage === 'lit' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0.55, 0.85, 0.55], scale: [1, 1.08, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-6 h-48 w-48 rounded-full bg-amber-300/25 blur-3xl"
          />
        )}

        <svg
          viewBox="0 0 280 280"
          className="h-72 w-72 overflow-visible drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
        >
          <defs>
            <linearGradient id="tierBottom" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="50%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
            <linearGradient id="tierMiddle" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="50%" stopColor="#d8b4fe" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="tierTop" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="50%" stopColor="#fecdd3" />
              <stop offset="100%" stopColor="#fb7185" />
            </linearGradient>
            <linearGradient id="standGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>

          {/* Pedestal Stand */}
          <motion.g
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <rect x="128" y="232" width="24" height="24" rx="4" fill="url(#standGrad)" />
            <ellipse cx="140" cy="258" rx="48" ry="8" fill="url(#standGrad)" />
            <ellipse cx="140" cy="232" rx="92" ry="11" fill="#fef3c7" />
            <ellipse cx="140" cy="234" rx="88" ry="8" fill="#f59e0b" fillOpacity="0.4" />
          </motion.g>

          {/* Bottom Tier */}
          <motion.g
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 240, damping: 18 }}
            style={{ originX: '140px', originY: '230px' }}
          >
            <rect x="64" y="176" width="152" height="54" rx="10" fill="url(#tierBottom)" />
            <motion.path
              initial={{ scaleY: 0 }}
              animate={{ scaleY: stage !== 'baking' ? 1 : 0.15 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              style={{ originY: '176px' }}
              d="M64 176 H216 V190 C216 198 202 200 198 189 C194 180 184 204 176 204 C168 204 164 184 156 194 C148 204 136 206 130 191 C124 180 112 203 104 203 C96 203 92 184 82 193 C74 200 64 196 64 190 Z"
              fill="#fff1f2"
            />
          </motion.g>

          {/* Middle Tier */}
          <motion.g
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ delay: 0.55, type: 'spring', stiffness: 240, damping: 18 }}
            style={{ originX: '140px', originY: '176px' }}
          >
            <rect x="82" y="130" width="116" height="46" rx="9" fill="url(#tierMiddle)" />
            <motion.path
              initial={{ scaleY: 0 }}
              animate={{ scaleY: stage !== 'baking' ? 1 : 0.15 }}
              transition={{ duration: 0.55, delay: 0.15, ease: 'easeOut' }}
              style={{ originY: '130px' }}
              d="M82 130 H198 V142 C198 149 186 151 182 141 C178 134 168 154 160 154 C152 154 148 137 140 146 C132 155 122 153 116 142 C110 135 100 152 94 150 C88 148 82 145 82 142 Z"
              fill="#faf5ff"
            />
          </motion.g>

          {/* Top Tier */}
          <motion.g
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ delay: 0.85, type: 'spring', stiffness: 240, damping: 18 }}
            style={{ originX: '140px', originY: '130px' }}
          >
            <rect x="102" y="92" width="76" height="38" rx="8" fill="url(#tierTop)" />
            <motion.path
              initial={{ scaleY: 0 }}
              animate={{ scaleY: stage !== 'baking' ? 1 : 0.15 }}
              transition={{ duration: 0.5, delay: 0.25, ease: 'easeOut' }}
              style={{ originY: '92px' }}
              d="M102 92 H178 V102 C178 108 168 109 164 101 C160 95 152 111 146 111 C140 111 136 97 128 105 C120 112 112 108 102 102 Z"
              fill="#fffbeb"
            />
          </motion.g>

          {/* Decorative pearls & berries */}
          {stage !== 'baking' && (
            <motion.g
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              {[76, 94, 112, 130, 148, 166, 184, 202].map((cx) => (
                <circle key={cx} cx={cx} cy="224" r="3" fill="#fef08a" />
              ))}
              {[94, 112, 130, 148, 166, 184].map((cx) => (
                <circle key={cx} cx={cx} cy="170" r="2.6" fill="#fde68a" />
              ))}
              <circle cx="114" cy="90" r="4.5" fill="#e11d48" />
              <circle cx="166" cy="90" r="4.5" fill="#e11d48" />
            </motion.g>
          )}

          {/* Candle & Flickering Flame */}
          {stage === 'lit' && (
            <motion.g
              initial={{ opacity: 0, y: -18, scaleY: 0.4 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              transition={{ type: 'spring', stiffness: 280, damping: 16 }}
              style={{ originX: '140px', originY: '92px' }}
            >
              <rect x="134" y="48" width="12" height="44" rx="4" fill="#fef3c7" />
              <path d="M134 58 L146 52 M134 70 L146 64 M134 82 L146 76" stroke="#fb7185" strokeWidth="3" />
              <line x1="140" y1="48" x2="140" y2="41" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />

              <motion.path
                d="M140 16 C149 27 148 40 140 42 C132 40 131 27 140 16 Z"
                fill="#fb923c"
                animate={{
                  scaleX: [1, 1.09, 0.94, 1.04, 1],
                  scaleY: [1, 1.12, 0.96, 1.06, 1],
                  rotate: [-2, 3, -3, 2, -2],
                }}
                transition={{ duration: 0.85, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: '140px', originY: '42px' }}
              />
              <motion.path
                d="M140 24 C144.5 31 144 39 140 41 C136 39 135.5 31 140 24 Z"
                fill="#fef08a"
                animate={{ scaleY: [1, 1.1, 0.92, 1] }}
                transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: '140px', originY: '41px' }}
              />
            </motion.g>
          )}
        </svg>
      </div>

      {/* Bottom Reveal Text */}
      <div className="relative z-10 min-h-[110px] text-center">
        {stage === 'lit' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="flex flex-col items-center"
          >
            <h2 className="font-display bg-gradient-to-r from-rose-200 via-amber-100 to-pink-200 bg-clip-text py-0.5 text-[1.9rem] font-bold text-transparent">
              Happy Birthday, {GIFT_CONFIG.recipientName}!
            </h2>
            <p className="mt-1.5 text-base font-medium text-amber-200/95">
              Make a wish 🕯️
            </p>
            <motion.p
              animate={{ opacity: [0.4, 0.95, 0.4] }}
              transition={{ duration: 2.1, repeat: Infinity }}
              className="mt-5 text-[11px] font-semibold tracking-[0.22em] text-pink-200/75 uppercase"
            >
              tap anywhere to continue
            </motion.p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
