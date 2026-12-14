import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { GIFT_CONFIG } from '../data/giftConfig';
import { sound } from '../utils/sound';

interface Scene8FinaleProps {
  onReplay: () => void;
}

export function Scene8Finale({ onReplay }: Scene8FinaleProps) {
  useEffect(() => {
    const t = setTimeout(() => {
      sound.playChime(2);
      sound.playSparkle();
    }, 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65 }}
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-6 pt-16 pb-10 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 28%, #2e1047 0%, #190929 52%, #0c0516 100%)',
      }}
    >
      {/* Headline */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 text-center"
      >
        <span className="inline-block rounded-full border border-amber-300/35 bg-amber-300/15 px-3.5 py-1 text-[11px] font-bold tracking-[0.24em] text-amber-200 uppercase">
          chapter {GIFT_CONFIG.age} ✨
        </span>
        <h1 className="font-display mt-3 bg-gradient-to-b from-white via-rose-100 to-amber-200 bg-clip-text text-[2.35rem] leading-[1.06] font-extrabold tracking-tight text-transparent drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          HAPPY BIRTHDAY
          <br />
          {GIFT_CONFIG.recipientUpper}
        </h1>
      </motion.div>

      {/* Cute Celebratory Mascot Illustration holding Gifts & Flowers */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.25, type: 'spring', stiffness: 200, damping: 18 }}
        className="relative z-10 my-2 flex items-center justify-center"
      >
        <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-pink-400/20 blur-3xl" />
        <motion.svg
          viewBox="0 0 260 250"
          className="h-60 w-60 overflow-visible drop-shadow-[0_18px_32px_rgba(0,0,0,0.45)]"
          animate={{ y: [-4, 5, -4] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <linearGradient id="bunnyBody" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff7ed" />
              <stop offset="100%" stopColor="#fde6d8" />
            </linearGradient>
            <linearGradient id="partyHat" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>

          {/* Soft floor shadow */}
          <ellipse cx="130" cy="232" rx="68" ry="10" fill="#000000" fillOpacity="0.32" />

          {/* Bunny Ears */}
          <g transform="rotate(-10 100 68)">
            <ellipse cx="100" cy="52" rx="14" ry="34" fill="url(#bunnyBody)" />
            <ellipse cx="100" cy="54" rx="7" ry="22" fill="#fda4af" />
          </g>
          <g transform="rotate(10 160 68)">
            <ellipse cx="160" cy="52" rx="14" ry="34" fill="url(#bunnyBody)" />
            <ellipse cx="160" cy="54" rx="7" ry="22" fill="#fda4af" />
          </g>

          {/* Party Hat */}
          <g transform="translate(130, 56) rotate(-6)">
            <polygon points="-18,16 18,16 0,-26" fill="url(#partyHat)" />
            <path d="M-12,4 L12,4" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
            <circle cx="0" cy="-28" r="6" fill="#fef08a" />
          </g>

          {/* Mascot Body & Head */}
          <ellipse cx="130" cy="176" rx="46" ry="48" fill="url(#bunnyBody)" />
          <circle cx="130" cy="112" r="46" fill="url(#bunnyBody)" />

          {/* Rosy Cheeks & Happy Eyes */}
          <ellipse cx="103" cy="120" rx="8" ry="5" fill="#fb7185" fillOpacity="0.45" />
          <ellipse cx="157" cy="120" rx="8" ry="5" fill="#fb7185" fillOpacity="0.45" />
          {/* Happy curved eyes */}
          <path
            d="M107 109 Q113 102 119 109"
            stroke="#4c1d24"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M141 109 Q147 102 153 109"
            stroke="#4c1d24"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Cute nose & smile */}
          <ellipse cx="130" cy="117" rx="4" ry="2.8" fill="#fb7185" />
          <path
            d="M123 123 Q130 129 137 123"
            stroke="#4c1d24"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Cozy scarf */}
          <path
            d="M96 149 Q130 160 164 149 Q160 163 130 165 Q100 163 96 149 Z"
            fill="#f472b6"
          />

          {/* Left Arm holding Bouquet of Flowers */}
          <ellipse cx="78" cy="172" rx="16" ry="11" transform="rotate(-24 78 172)" fill="url(#bunnyBody)" />
          <g transform="translate(52, 134) rotate(-14)">
            {/* Wrapping cone */}
            <polygon points="8,24 38,24 23,60" fill="#fde68a" />
            <path d="M15 36 L31 36" stroke="#fb7185" strokeWidth="3" />
            {/* Flowers */}
            <circle cx="14" cy="18" r="9" fill="#fb7185" />
            <circle cx="14" cy="18" r="3" fill="#fef08a" />
            <circle cx="30" cy="16" r="9" fill="#c084fc" />
            <circle cx="30" cy="16" r="3" fill="#fef08a" />
            <circle cx="22" cy="8" r="9" fill="#f472b6" />
            <circle cx="22" cy="8" r="3" fill="#fffbeb" />
            {/* Leaves */}
            <ellipse cx="8" cy="24" rx="5" ry="3" fill="#2dd4bf" />
            <ellipse cx="36" cy="24" rx="5" ry="3" fill="#2dd4bf" />
          </g>

          {/* Right Arm holding Stacked Wrapped Birthday Gifts */}
          <ellipse cx="182" cy="172" rx="16" ry="11" transform="rotate(24 182 172)" fill="url(#bunnyBody)" />
          <g transform="translate(168, 136)">
            {/* Bottom gift box */}
            <rect x="0" y="26" width="44" height="36" rx="5" fill="#2dd4bf" />
            <rect x="19" y="26" width="6" height="36" fill="#fef08a" />
            <rect x="0" y="41" width="44" height="6" fill="#fef08a" />
            {/* Top gift box */}
            <rect x="6" y="4" width="32" height="24" rx="4" fill="#fb7185" />
            <rect x="19" y="4" width="6" height="24" fill="#fffbeb" />
            {/* Ribbon bow */}
            <ellipse cx="17" cy="2" rx="6" ry="3.5" transform="rotate(-20 17 2)" fill="#fffbeb" />
            <ellipse cx="27" cy="2" rx="6" ry="3.5" transform="rotate(20 27 2)" fill="#fffbeb" />
          </g>

          {/* Floating little hearts */}
          <path
            d="M46 92 C46 92 38 86 38 81 C38 77.5 41 75.5 44 77.5 C45 78.2 46 79.4 46 79.4 C46 79.4 47 78.2 48 77.5 C51 75.5 54 77.5 54 81 C54 86 46 92 46 92 Z"
            fill="#fb7185"
          />
          <path
            d="M214 86 C214 86 207 81 207 76.5 C207 73.5 210 72 212.5 73.8 C213.3 74.4 214 75.4 214 75.4 C214 75.4 214.7 74.4 215.5 73.8 C218 72 221 73.5 221 76.5 C221 81 214 86 214 86 Z"
            fill="#fbbf24"
          />
        </motion.svg>
      </motion.div>

      {/* Sign-off & Replay Button */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.6 }}
        className="relative z-10 flex w-full flex-col items-center gap-3"
      >
        <p className="font-letter mb-1 text-center text-lg italic text-rose-100/90">
          Made with love, just for you — {GIFT_CONFIG.senderName}
        </p>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            sound.playWhoosh();
            onReplay();
          }}
          className="w-full cursor-pointer rounded-full bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_12px_32px_-6px_rgba(244,114,182,0.55)]"
        >
          Replay from the beginning ↺
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
