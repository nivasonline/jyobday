import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GIFT_CONFIG, type ReasonItem } from '../data/giftConfig';
import { sound } from '../utils/sound';
import type { BurstOptions } from '../components/ParticleCanvas';

interface Scene5BalloonPopProps {
  onNext: () => void;
  onBurst: (opts: BurstOptions) => void;
}

const BALLOON_LAYOUT = [
  { xOffset: '14%', yOffset: 18, delay: 0, dur: 3.4 },
  { xOffset: '48%', yOffset: 4, delay: 0.4, dur: 3.9 },
  { xOffset: '82%', yOffset: 24, delay: 0.8, dur: 3.6 },
  { xOffset: '30%', yOffset: 108, delay: 0.3, dur: 4.1 },
  { xOffset: '68%', yOffset: 104, delay: 0.65, dur: 3.5 },
];

function ReasonPhoto({
  item,
  onClick,
  lightbox = false,
}: {
  item: ReasonItem;
  onClick?: () => void;
  lightbox?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border border-white/20 ${
        lightbox ? 'mx-auto w-fit max-w-full' : 'w-full'
      } ${onClick ? 'cursor-zoom-in' : ''}`}
    >
      {!imgError ? (
        <img
          src={item.imageSrc}
          alt={`Reason ${item.id}: ${item.caption}`}
          onError={() => setImgError(true)}
          className={`block transition-transform duration-500 group-hover:scale-[1.02] ${
            lightbox ? 'max-h-[66dvh] w-auto max-w-full' : 'h-auto w-full'
          }`}
        />
      ) : (
        <div
          className="flex h-44 w-full flex-col items-center justify-center gap-2 px-4 text-center"
          style={{
            background: `radial-gradient(circle at 30% 25%, ${item.balloonHighlight}33, ${item.balloonShadow}55)`,
          }}
        >
          <svg width="38" height="38" viewBox="0 0 38 38" fill="none" className="opacity-85">
            <rect
              x="4"
              y="7"
              width="30"
              height="24"
              rx="6"
              stroke="white"
              strokeOpacity="0.7"
              strokeWidth="1.8"
            />
            <circle cx="13.5" cy="15.5" r="2.6" fill="#fef08a" />
            <path
              d="M7 26L14.5 19.5L20 24L25 19L31 26"
              stroke="white"
              strokeOpacity="0.85"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-letter text-sm italic text-white/85">
            Photo #{item.id} — {item.caption}
          </span>
          <span className="text-[10px] tracking-wider text-white/50 uppercase">
            add public{item.imageSrc}
          </span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-3 py-2 text-left">
        <span className="font-letter text-xs italic tracking-wide text-white/95">
          {item.caption}
        </span>
      </div>
    </div>
  );
}

interface PopBurst {
  id: number;
  xOffset: string;
  yOffset: number;
  color: string;
  highlight: string;
}

const POP_RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

export function Scene5BalloonPop({ onNext, onBurst }: Scene5BalloonPopProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [zoomedItem, setZoomedItem] = useState<ReasonItem | null>(null);
  const [popBursts, setPopBursts] = useState<PopBurst[]>([]);

  const reasons = GIFT_CONFIG.reasons;
  const allPopped = poppedIds.length === reasons.length;
  const activeReason = reasons.find((r) => r.id === activeId) ?? null;

  const handlePop = (
    item: ReasonItem,
    layout: (typeof BALLOON_LAYOUT)[number],
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (poppedIds.includes(item.id)) return;

    const btnRect = e.currentTarget.getBoundingClientRect();
    const rootRect = containerRef.current?.getBoundingClientRect();

    if (rootRect) {
      const cx = btnRect.left - rootRect.left + btnRect.width / 2;
      const cy = btnRect.top - rootRect.top + btnRect.height * 0.38;
      onBurst({
        x: cx,
        y: cy,
        colors: [item.balloonFill, item.balloonHighlight, '#fef08a', '#ffffff'],
        count: 46,
        spread: 320,
        shape: 'confetti',
      });
      onBurst({
        x: cx,
        y: cy,
        colors: ['#fef08a', '#ffffff', item.balloonHighlight],
        count: 18,
        spread: 240,
        shape: 'sparkle',
      });
    }

    sound.playPop();
    setTimeout(() => sound.playSparkle(), 70);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(15);
    }

    const burstId = item.id;
    setPopBursts((prev) => [
      ...prev,
      {
        id: burstId,
        xOffset: layout.xOffset,
        yOffset: layout.yOffset,
        color: item.balloonFill,
        highlight: item.balloonHighlight,
      },
    ]);
    setTimeout(() => {
      setPopBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 750);

    const nextPopped = [...poppedIds, item.id];
    setPoppedIds(nextPopped);
    setActiveId(item.id);

    if (nextPopped.length === reasons.length) {
      setTimeout(() => {
        sound.playChime(2);
        sound.playSparkle();
      }, 320);
    }
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.55 }}
      className="soft-scroll relative flex min-h-dvh w-full flex-col justify-between overflow-y-auto px-5 pt-14 pb-8 select-none"
      style={{
        background:
          'linear-gradient(180deg, #130820 0%, #221036 55%, #12091e 100%)',
      }}
    >
      {/* Header */}
      <div className="relative z-10 text-center">
        <motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-[1.85rem] font-bold text-rose-100"
        >
          Pop the balloons 🎈
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="mx-auto mt-1.5 max-w-[300px] text-xs leading-relaxed text-pink-100/75"
        >
          5 balloons. Each one holds a reason you&apos;re loved. Pop them all
        </motion.p>
      </div>

      {/* Floating Balloons Stage */}
      {!allPopped || popBursts.length > 0 ? (
        <div className="relative z-10 mx-auto my-3 h-[230px] w-full max-w-[360px] shrink-0">
          <AnimatePresence>
            {reasons.map((item, idx) => {
              const layout = BALLOON_LAYOUT[idx];
              const isPopped = poppedIds.includes(item.id);
              if (isPopped) return null;

              return (
                <motion.button
                  key={item.id}
                  type="button"
                  aria-label={`Pop balloon ${item.id}`}
                  onClick={(e) => handlePop(item, layout, e)}
                  style={{
                    left: layout.xOffset,
                    top: layout.yOffset,
                  }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: 1,
                    opacity: 1,
                    y: [0, -10, 0],
                    rotate: [-2.5, 2.5, -2.5],
                  }}
                  exit={{
                    scale: [1, 1.38, 0.25],
                    opacity: [1, 0.9, 0],
                    transition: { duration: 0.2, ease: 'easeOut' },
                  }}
                  whileTap={{ scale: 1.15 }}
                  transition={{
                    scale: { type: 'spring', stiffness: 260, damping: 18, delay: idx * 0.08 },
                    opacity: { duration: 0.35, delay: idx * 0.08 },
                    y: { duration: layout.dur, repeat: Infinity, ease: 'easeInOut', delay: layout.delay },
                    rotate: { duration: layout.dur * 1.2, repeat: Infinity, ease: 'easeInOut', delay: layout.delay },
                  }}
                  className="absolute -translate-x-1/2 cursor-pointer focus:outline-none"
                >
                  <svg
                    width="68"
                    height="98"
                    viewBox="0 0 68 98"
                    fill="none"
                    className="drop-shadow-[0_12px_20px_rgba(0,0,0,0.4)]"
                  >
                    <defs>
                      <radialGradient id={`bal-${item.id}`} cx="34%" cy="28%" r="72%">
                        <stop offset="0%" stopColor={item.balloonHighlight} />
                        <stop offset="52%" stopColor={item.balloonFill} />
                        <stop offset="100%" stopColor={item.balloonShadow} />
                      </radialGradient>
                    </defs>
                    {/* Curly string */}
                    <path
                      d="M34 68 Q39 76 32 83 Q27 89 35 96"
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth="1.4"
                      fill="none"
                      strokeLinecap="round"
                    />
                    {/* Balloon knot */}
                    <path d="M30 67 L38 67 L34 62 Z" fill={item.balloonShadow} />
                    {/* Balloon body */}
                    <ellipse cx="34" cy="34" rx="25" ry="30" fill={`url(#bal-${item.id})`} />
                    {/* Glossy highlight */}
                    <ellipse
                      cx="24"
                      cy="22"
                      rx="6"
                      ry="11"
                      transform="rotate(-22 24 22)"
                      fill="white"
                      fillOpacity="0.48"
                    />
                  </svg>
                </motion.button>
              );
            })}
          </AnimatePresence>

          {/* Multi-ring pop shockwaves, radial burst rays, and floating "pop!" */}
          {popBursts.map((burst) => (
            <div
              key={burst.id}
              style={{ left: burst.xOffset, top: burst.yOffset + 34 }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            >
              {/* Primary expanding shockwave ring */}
              <motion.div
                initial={{ scale: 0.3, opacity: 0.95 }}
                animate={{ scale: 2.3, opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                style={{ borderColor: burst.highlight }}
                className="h-16 w-16 rounded-full border-[3px]"
              />
              {/* Secondary delayed glow ring */}
              <motion.div
                initial={{ scale: 0.2, opacity: 0.8 }}
                animate={{ scale: 1.85, opacity: 0 }}
                transition={{ duration: 0.42, delay: 0.06, ease: 'easeOut' }}
                style={{ borderColor: burst.color }}
                className="absolute inset-0 h-16 w-16 rounded-full border-2"
              />
              {/* Radial comic pop rays */}
              {POP_RAYS.map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <motion.span
                    key={deg}
                    initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                    animate={{
                      x: Math.cos(rad) * 48,
                      y: Math.sin(rad) * 48,
                      scale: 0.3,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.42, ease: 'easeOut' }}
                    style={{
                      backgroundColor: deg % 90 === 0 ? burst.highlight : burst.color,
                      transform: `rotate(${deg}deg)`,
                    }}
                    className="absolute top-1/2 left-1/2 h-1.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  />
                );
              })}
              {/* Floating "pop!" caption */}
              <motion.span
                initial={{ y: 4, scale: 0.6, opacity: 0 }}
                animate={{ y: -32, scale: 1.15, opacity: [0, 1, 0] }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                style={{ color: burst.highlight }}
                className="font-display absolute top-0 left-1/2 -translate-x-1/2 text-sm font-bold italic whitespace-nowrap drop-shadow"
              >
                pop! ✨
              </motion.span>
            </div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 my-3 text-center"
        >
          <p className="font-display text-lg italic text-amber-200">
            ...and a thousand more reasons 💛
          </p>
        </motion.div>
      )}

      {/* Revealed Reason Card + Photo */}
      <div className="relative z-10 flex w-full flex-col gap-3">
        <AnimatePresence mode="wait">
          {activeReason ? (
            <motion.div
              key={activeReason.id}
              initial={{ opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className={`rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-md ${activeReason.borderGlow}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className={`rounded-full border px-3 py-0.5 text-[10px] font-bold tracking-[0.2em] uppercase ${activeReason.badgeBg} ${activeReason.badgeText}`}
                >
                  REASON NO. {activeReason.id}
                </span>
                <span className="text-[11px] font-medium text-white/55">
                  {poppedIds.length} / {reasons.length} popped
                </span>
              </div>

              <ReasonPhoto
                item={activeReason}
                onClick={() => setZoomedItem(activeReason)}
              />

              <p className="mt-3 text-[0.94rem] leading-relaxed font-medium text-rose-50">
                {activeReason.reason}
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-3xl border border-dashed border-white/15 bg-white/5 px-5 py-7 text-center text-xs text-pink-100/60"
            >
              Tap any floating balloon above to reveal a reason &amp; photo ✨
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick switcher pills for all popped reasons */}
        {poppedIds.length > 1 && (
          <div className="flex items-center justify-center gap-2 pt-1">
            {reasons.map((item) => {
              const popped = poppedIds.includes(item.id);
              const isCurrent = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!popped}
                  onClick={() => {
                    if (!popped) return;
                    sound.playStretchTick(0.6);
                    setActiveId(item.id);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                    !popped
                      ? 'border-white/10 bg-white/5 text-white/25'
                      : isCurrent
                        ? 'scale-110 border-white/70 bg-white/25 text-white shadow-md'
                        : 'border-white/20 bg-white/10 text-white/75 hover:bg-white/20'
                  }`}
                >
                  {item.id}
                </button>
              );
            })}
          </div>
        )}

        {/* Continue button once all 5 are popped */}
        {allPopped && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              sound.playSparkle();
              sound.playWhoosh();
              onNext();
            }}
            className="mt-2 w-full cursor-pointer rounded-full bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_10px_30px_-5px_rgba(244,114,182,0.55)]"
          >
            Continue ✨
          </motion.button>
        )}
      </div>

      {/* Lightbox modal for zooming a photo */}
      <AnimatePresence>
        {zoomedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[380px] rounded-3xl border border-white/20 bg-[#1d0f2e] p-4 shadow-2xl"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-[0.2em] text-amber-200 uppercase">
                  REASON NO. {zoomedItem.id}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomedItem(null)}
                  className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/80"
                >
                  ✕
                </button>
              </div>
              <ReasonPhoto item={zoomedItem} lightbox />
              <p className="mt-3 text-sm leading-relaxed text-rose-50">
                {zoomedItem.reason}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
