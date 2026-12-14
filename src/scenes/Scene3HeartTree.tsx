import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GIFT_CONFIG } from '../data/giftConfig';
import { sound } from '../utils/sound';

interface Scene3HeartTreeProps {
  onNext: () => void;
}

interface BloomNode {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  highlight: string;
  rotate: number;
  delay: number;
  kind: 'heart' | 'balloon' | 'blossom';
  layer: 'back' | 'front';
}

const HEART_PALETTE = [
  { fill: '#fda4af', highlight: '#ffe4e6' },
  { fill: '#fb7185', highlight: '#fecdd3' },
  { fill: '#f472b6', highlight: '#fbcfe8' },
  { fill: '#f9a8d4', highlight: '#fce7f3' },
  { fill: '#fb923c', highlight: '#ffedd5' },
  { fill: '#f43f5e', highlight: '#fecdd3' },
  { fill: '#fecdd3', highlight: '#ffffff' },
];

function seeded(i: number) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Parametric heart curve point in canopy space
function heartPoint(t: number, radiusScale: number) {
  const hx = 16 * Math.pow(Math.sin(t), 3);
  const hy = -(
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t)
  );
  return {
    x: 180 + hx * 7.2 * radiusScale,
    y: 146 + hy * 6.9 * radiusScale,
  };
}

export function Scene3HeartTree({ onNext }: Scene3HeartTreeProps) {
  const [canAdvance, setCanAdvance] = useState(false);

  const blooms = useMemo<BloomNode[]>(() => {
    const items: BloomNode[] = [];

    // 1. Lush inner canopy fill (back layer soft blossoms + hearts)
    for (let i = 0; i < 42; i++) {
      const t = seeded(i * 3 + 1) * Math.PI * 2;
      const r = 0.15 + Math.sqrt(seeded(i * 5 + 2)) * 0.72;
      const pt = heartPoint(t, r);
      const pal = HEART_PALETTE[i % HEART_PALETTE.length];
      items.push({
        id: i,
        x: pt.x + (seeded(i * 7) - 0.5) * 10,
        y: pt.y + (seeded(i * 9) - 0.5) * 10,
        size: 13 + seeded(i * 11) * 9,
        color: pal.fill,
        highlight: pal.highlight,
        rotate: (seeded(i * 13) - 0.5) * 40,
        delay: 0.95 + (1 - pt.y / 270) * 0.55 + seeded(i * 2) * 0.45,
        kind: i % 3 === 0 ? 'blossom' : 'heart',
        layer: 'back',
      });
    }

    // 2. Crisp outer heart silhouette & mini balloons (front layer)
    const rimCount = 38;
    for (let i = 0; i < rimCount; i++) {
      const t = (i / rimCount) * Math.PI * 2 + (seeded(i * 17) - 0.5) * 0.1;
      const r = 0.84 + seeded(i * 19) * 0.18;
      const pt = heartPoint(t, r);
      const pal = HEART_PALETTE[(i + 2) % HEART_PALETTE.length];
      const isBalloon = i % 5 === 1;
      items.push({
        id: 100 + i,
        x: pt.x,
        y: pt.y,
        size: isBalloon ? 14 + seeded(i * 23) * 5 : 12 + seeded(i * 21) * 9,
        color: pal.fill,
        highlight: pal.highlight,
        rotate: (seeded(i * 29) - 0.5) * 28,
        delay: 1.2 + (1 - pt.y / 270) * 0.55 + seeded(i * 4) * 0.5,
        kind: isBalloon ? 'balloon' : 'heart',
        layer: 'front',
      });
    }

    // 3. Center crown cluster where branches meet
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const dist = 10 + seeded(i * 31) * 30;
      const pal = HEART_PALETTE[(i + 4) % HEART_PALETTE.length];
      items.push({
        id: 200 + i,
        x: 180 + Math.cos(angle) * dist,
        y: 152 + Math.sin(angle) * dist * 0.8,
        size: 12 + seeded(i * 37) * 7,
        color: pal.fill,
        highlight: pal.highlight,
        rotate: (seeded(i * 41) - 0.5) * 35,
        delay: 1.05 + seeded(i * 43) * 0.55,
        kind: 'heart',
        layer: 'front',
      });
    }

    return items;
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => {
      sound.playChime(1);
    }, 1050);
    const t2 = setTimeout(() => {
      sound.playSparkle();
      setCanAdvance(true);
    }, 2350);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const handleTap = () => {
    if (!canAdvance) return;
    sound.playSparkle();
    sound.playWhoosh();
    onNext();
  };

  return (
    <motion.div
      onClick={handleTap}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.6 }}
      className="relative flex min-h-dvh w-full cursor-pointer flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fffcf7] via-[#fff3ef] to-[#ffe4e8] px-5 pt-10 pb-8 select-none"
    >
      {/* Warm sunlight wash behind canopy */}
      <div className="pointer-events-none absolute top-10 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-rose-200/45 blur-3xl" />

      {/* SVG Growing Organic Tree + Lush Heart-Balloon Canopy */}
      <div className="relative z-10 mt-1 flex w-full flex-1 items-center justify-center">
        <svg
          viewBox="0 0 360 400"
          className="h-full max-h-[420px] w-full max-w-[360px] overflow-visible"
        >
          <defs>
            <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5c3a31" />
              <stop offset="45%" stopColor="#7c5045" />
              <stop offset="100%" stopColor="#4a2d26" />
            </linearGradient>
            <radialGradient id="canopyAura" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#fda4af" stopOpacity="0.42" />
              <stop offset="65%" stopColor="#fecdd3" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#fff1f2" stopOpacity="0" />
            </radialGradient>
            <clipPath id="trunkReveal">
              <motion.rect
                x="0"
                width="360"
                initial={{ y: 396, height: 0 }}
                animate={{ y: 120, height: 280 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              />
            </clipPath>
          </defs>

          {/* Soft ground shadow & grass mound */}
          <motion.ellipse
            cx="180"
            cy="388"
            rx="82"
            ry="11"
            fill="#fda4af"
            fillOpacity="0.28"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            style={{ transformOrigin: '180px 388px' }}
          />

          {/* Tapered Organic Trunk & Main Branches (revealed smoothly upward) */}
          <g clipPath="url(#trunkReveal)">
            {/* Graceful tapered trunk silhouette */}
            <path
              d="M150 388 C166 376, 171 335, 172 288 C173 255, 166 232, 148 210 C130 188, 114 176, 100 158 C108 164, 128 178, 152 198 C166 210, 172 216, 175 218 C176 192, 173 166, 164 136 C172 158, 178 182, 181 206 C186 184, 194 160, 206 134 C198 162, 191 188, 189 216 C202 204, 224 186, 252 158 C234 180, 214 202, 194 226 C188 238, 187 262, 189 292 C191 336, 196 376, 212 388 Z"
              fill="url(#trunkGrad)"
            />

            {/* Fine secondary twigs reaching into heart lobes */}
            <g fill="none" stroke="#6d453b" strokeLinecap="round">
              <motion.path
                d="M142 200 C124 172, 114 148, 116 118"
                strokeWidth="4.2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, delay: 0.55 }}
              />
              <motion.path
                d="M214 202 C232 174, 242 148, 240 118"
                strokeWidth="4.2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, delay: 0.58 }}
              />
              <motion.path
                d="M128 182 C104 166, 88 150, 82 128"
                strokeWidth="3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.7 }}
              />
              <motion.path
                d="M228 182 C252 166, 268 150, 274 128"
                strokeWidth="3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.72 }}
              />
            </g>
          </g>

          {/* Soft Heart-Shaped Canopy Glow Backdrop */}
          <motion.path
            d="M180 258 C180 258 64 190 64 112 C64 68 98 38 136 38 C158 38 172 50 180 65 C188 50 202 38 224 38 C262 38 296 68 296 112 C296 190 180 258 180 258 Z"
            fill="url(#canopyAura)"
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9, duration: 1.0, ease: 'easeOut' }}
            style={{ transformOrigin: '180px 155px' }}
          />

          {/* Swaying Heart-Shaped Canopy */}
          <motion.g
            animate={{ rotate: [-1.1, 1.1, -1.1] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '180px 235px' }}
          >
            {blooms.map((b) => (
              <g key={b.id} transform={`translate(${b.x}, ${b.y})`}>
                <motion.g
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: b.layer === 'back' ? 0.85 : 0.98 }}
                  transition={{
                    delay: b.delay,
                    type: 'spring',
                    stiffness: 260,
                    damping: 16,
                  }}
                >
                  {b.kind === 'balloon' ? (
                    <g transform={`rotate(${b.rotate * 0.35})`}>
                      <path
                        d={`M0 ${b.size * 0.68} Q${b.id % 2 === 0 ? 4 : -4} ${b.size * 1.2} 0 ${b.size * 1.68}`}
                        stroke="#be185d"
                        strokeOpacity="0.34"
                        strokeWidth="1.2"
                        fill="none"
                      />
                      <ellipse
                        cx="0"
                        cy="0"
                        rx={b.size * 0.56}
                        ry={b.size * 0.68}
                        fill={b.color}
                      />
                      <ellipse
                        cx={-b.size * 0.18}
                        cy={-b.size * 0.22}
                        rx={b.size * 0.15}
                        ry={b.size * 0.23}
                        fill={b.highlight}
                        fillOpacity="0.6"
                        transform="rotate(-20)"
                      />
                    </g>
                  ) : b.kind === 'blossom' ? (
                    <g transform={`rotate(${b.rotate})`}>
                      {[0, 72, 144, 216, 288].map((deg) => (
                        <ellipse
                          key={deg}
                          cx="0"
                          cy={-b.size * 0.28}
                          rx={b.size * 0.22}
                          ry={b.size * 0.34}
                          fill={b.color}
                          transform={`rotate(${deg})`}
                        />
                      ))}
                      <circle cx="0" cy="0" r={b.size * 0.16} fill="#fef3c7" />
                    </g>
                  ) : (
                    <g transform={`rotate(${b.rotate})`}>
                      <path
                        d={`M0 ${b.size * 0.52} C0 ${b.size * 0.52}, ${-b.size * 0.68} ${b.size * 0.05}, ${-b.size * 0.68} ${-b.size * 0.28} C${-b.size * 0.68} ${-b.size * 0.58}, ${-b.size * 0.28} ${-b.size * 0.68}, 0 ${-b.size * 0.34} C${b.size * 0.28} ${-b.size * 0.68}, ${b.size * 0.68} ${-b.size * 0.58}, ${b.size * 0.68} ${-b.size * 0.28} C${b.size * 0.68} ${b.size * 0.05}, 0 ${b.size * 0.52}, 0 ${b.size * 0.52} Z`}
                        fill={b.color}
                      />
                      <circle
                        cx={-b.size * 0.24}
                        cy={-b.size * 0.25}
                        r={b.size * 0.11}
                        fill={b.highlight}
                        fillOpacity="0.45"
                      />
                    </g>
                  )}
                </motion.g>
              </g>
            ))}

            {/* Gentle drifting petals once bloomed */}
            {[
              { x: 108, y: 215, d: 2.1 },
              { x: 245, y: 210, d: 2.5 },
              { x: 162, y: 245, d: 2.9 },
            ].map((p, idx) => (
              <motion.ellipse
                key={idx}
                cx={p.x}
                cy={p.y}
                rx="4"
                ry="2.5"
                fill="#fda4af"
                initial={{ opacity: 0, y: 0 }}
                animate={{
                  opacity: [0, 0.85, 0],
                  y: [0, 75],
                  x: [0, idx % 2 === 0 ? 14 : -14],
                  rotate: [0, 140],
                }}
                transition={{
                  delay: p.d,
                  duration: 3.4,
                  repeat: Infinity,
                  repeatDelay: 1.2,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </motion.g>
        </svg>
      </div>

      {/* Frosted-Glass Bottom Card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.35, duration: 0.7, ease: 'easeOut' }}
        className="relative z-20 w-full rounded-3xl border border-rose-200/80 bg-white/75 px-6 py-5 text-center shadow-[0_18px_45px_-12px_rgba(244,63,94,0.22)] backdrop-blur-md"
      >
        <p className="text-xs font-semibold tracking-[0.22em] text-rose-500 uppercase">
          it&apos;s officially your day
        </p>
        <h2 className="font-display mt-1.5 text-[1.75rem] leading-tight font-bold text-rose-950">
          Happy Birthday, {GIFT_CONFIG.recipientName}
        </h2>
        <p className="mt-1.5 text-sm font-medium text-rose-800/85">
          and just like that, you&apos;re turning {GIFT_CONFIG.age} ✨
        </p>
        <motion.p
          animate={{ opacity: canAdvance ? [0.45, 0.95, 0.45] : 0.25 }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mt-4 text-[11px] font-semibold tracking-[0.2em] text-rose-500/90 uppercase"
        >
          {canAdvance ? 'tap anywhere to continue' : 'blooming...'}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
