import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { sound } from '../utils/sound';
import { music } from '../utils/music';
import type { BurstOptions } from '../components/ParticleCanvas';

interface Scene1IntroProps {
  onComplete: () => void;
  onBurst: (opts: BurstOptions) => void;
}

const MAX_DRAW = 115;
const THRESHOLD = 78;
const HEART_POP_RAYS = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

// Base SVG coordinates inside viewBox="0 0 300 220"
const REST_TIP_X_L = 24;
const REST_TIP_X_R = 276;
const REST_TIP_Y = 72;
const GRIP_X = 150;
const GRIP_Y = 26;

export function Scene1Intro({ onComplete, onBurst }: Scene1IntroProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Direct SVG element refs for zero-lag 60fps physics updates
  const bowLimbRef = useRef<SVGPathElement | null>(null);
  const bowHighlightRef = useRef<SVGPathElement | null>(null);
  const bowStringRef = useRef<SVGPathElement | null>(null);
  const leftTipRef = useRef<SVGCircleElement | null>(null);
  const rightTipRef = useRef<SVGCircleElement | null>(null);
  const arrowGroupRef = useRef<SVGGElement | null>(null);
  const arrowShaftRef = useRef<SVGPathElement | null>(null);

  // Physics state in refs for smooth rAF loop
  const isDraggingRef = useRef(false);
  const isShootingRef = useRef(false);
  const startYRef = useRef(0);
  const targetDrawRef = useRef(0);
  const currentDrawRef = useRef(0);
  const velocityRef = useRef(0);
  const arrowOffsetRef = useRef(0); // 0 = nocked on string; negative = flying up
  const arrowVelRef = useRef(0);
  const lastTickRef = useRef(0);
  const passedThresholdRef = useRef(false);

  const [uiState, setUiState] = useState<'idle' | 'drawing' | 'ready' | 'shooting' | 'popped'>('idle');

  // Synchronously update all SVG bow, string, and arrow geometry from physics state
  const renderBowGeometry = (draw: number, arrowFlyOffset: number) => {
    const t = Math.max(-0.22, Math.min(1.25, draw / THRESHOLD));

    // Recurve limb flex: tips pull inward and bend downward as string draws back
    const pullIn = t * 24;
    const pullDown = t * 30;

    const lx = REST_TIP_X_L + pullIn;
    const rx = REST_TIP_X_R - pullIn;
    const ty = REST_TIP_Y + pullDown;

    // Recurve S-limb cubic Bezier: center grip anchored at (150, 26), sweeping out to recurved tips
    const c1xL = 112 - t * 6;
    const c1y = 22 + t * 8;
    const c2xL = 56 + pullIn * 0.55;
    const c2y = 32 + pullDown * 0.55;

    const c1xR = 188 + t * 6;
    const c2xR = 244 - pullIn * 0.55;

    const limbD = `M ${lx.toFixed(2)} ${ty.toFixed(2)} C ${c2xL.toFixed(2)} ${c2y.toFixed(2)}, ${c1xL.toFixed(2)} ${c1y.toFixed(2)}, ${GRIP_X} ${GRIP_Y} C ${c1xR.toFixed(2)} ${c1y.toFixed(2)}, ${c2xR.toFixed(2)} ${c2y.toFixed(2)}, ${rx.toFixed(2)} ${ty.toFixed(2)}`;
    const highlightD = `M ${(lx + 3).toFixed(2)} ${(ty - 2).toFixed(2)} C ${c2xL.toFixed(2)} ${(c2y - 2).toFixed(2)}, ${c1xL.toFixed(2)} ${(c1y - 2).toFixed(2)}, ${GRIP_X} ${GRIP_Y - 2} C ${c1xR.toFixed(2)} ${(c1y - 2).toFixed(2)}, ${c2xR.toFixed(2)} ${(c2y - 2).toFixed(2)}, ${(rx - 3).toFixed(2)} ${(ty - 2).toFixed(2)}`;

    bowLimbRef.current?.setAttribute('d', limbD);
    bowHighlightRef.current?.setAttribute('d', highlightD);

    leftTipRef.current?.setAttribute('cx', lx.toFixed(2));
    leftTipRef.current?.setAttribute('cy', ty.toFixed(2));
    rightTipRef.current?.setAttribute('cx', rx.toFixed(2));
    rightTipRef.current?.setAttribute('cy', ty.toFixed(2));

    // Bowstring V-vertex stays strictly at (150, REST_TIP_Y + draw)
    const nockY = REST_TIP_Y + draw;
    bowStringRef.current?.setAttribute(
      'd',
      `M ${lx.toFixed(2)} ${ty.toFixed(2)} L ${GRIP_X} ${nockY.toFixed(2)} L ${rx.toFixed(2)} ${ty.toFixed(2)}`
    );

    // Arrow tail sits at REST_TIP_Y (72) when draw=0; shifts by (draw + arrowFlyOffset)
    const arrowY = isShootingRef.current ? arrowFlyOffset : draw;
    arrowGroupRef.current?.setAttribute('transform', `translate(0, ${arrowY.toFixed(2)})`);

    // Subtle shaft micro-vibration at full draw
    if (arrowShaftRef.current) {
      const vib = isDraggingRef.current && t > 0.5 ? Math.sin(performance.now() * 0.06) * (t - 0.5) * 1.4 : 0;
      arrowShaftRef.current.setAttribute('d', `M 150 -8 Q ${(150 + vib).toFixed(2)} 34 150 72`);
    }
  };

  // Continuous 60fps spring-damper physics loop
  useEffect(() => {
    renderBowGeometry(0, 0);
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;

      if (isDraggingRef.current) {
        // Snappy tracking toward finger while dragging
        const diff = targetDrawRef.current - currentDrawRef.current;
        currentDrawRef.current += diff * Math.min(1, dt * 28);
        velocityRef.current = 0;
      } else {
        // Underdamped harmonic spring for realistic bow limb & string twang!
        const stiffness = isShootingRef.current ? 460 : 280;
        const damping = isShootingRef.current ? 11 : 16;
        const force = -stiffness * (currentDrawRef.current - targetDrawRef.current);
        const accel = force - damping * velocityRef.current;
        velocityRef.current += accel * dt;
        currentDrawRef.current += velocityRef.current * dt;
      }

      if (isShootingRef.current) {
        arrowOffsetRef.current += arrowVelRef.current * dt;
      }

      renderBowGeometry(currentDrawRef.current, arrowOffsetRef.current);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShootingRef.current) return;
    sound.unlock();
    music.prime('first');
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    startYRef.current = e.clientY;
    lastTickRef.current = 0;
    passedThresholdRef.current = false;
    setUiState('drawing');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || isShootingRef.current) return;
    const rawDy = Math.max(0, e.clientY - startYRef.current);
    // Progressive elastic draw resistance
    const draw = Math.min(MAX_DRAW, Math.pow(rawDy, 0.83) * 1.85);
    targetDrawRef.current = draw;

    const pct = Math.min(1, draw / THRESHOLD);
    const step = Math.floor(pct * 6);
    if (step > lastTickRef.current) {
      lastTickRef.current = step;
      sound.playStretchTick(pct);
    }

    const over = draw >= THRESHOLD;
    setUiState(over ? 'ready' : 'drawing');
    if (over && !passedThresholdRef.current) {
      passedThresholdRef.current = true;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(14);
      }
    }
  };

  const finishDrag = () => {
    if (!isDraggingRef.current || isShootingRef.current) return;
    isDraggingRef.current = false;
    const drawn = currentDrawRef.current;

    if (drawn >= THRESHOLD) {
      isShootingRef.current = true;
      setUiState('shooting');
      sound.playWhoosh();

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([12, 24, 24]);
      }

      // Release bowstring -> snaps back through 0 with elastic twang
      targetDrawRef.current = 0;
      velocityRef.current = -drawn * 14;

      // Launch arrow upward from its drawn position into the heart
      arrowOffsetRef.current = drawn;
      arrowVelRef.current = -1650;

      // Heart POP right as arrow strikes the heart center (~175ms)
      setTimeout(() => {
        setUiState('popped');
        sound.playPop();
        sound.playChime(0);
        music.fadeIn('first', 2400);
        setTimeout(() => sound.playSparkle(), 80);

        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          const cx = rect.width / 2;
          const cy = rect.height * 0.34;
          onBurst({
            x: cx,
            y: cy,
            colors: ['#fb7185', '#f472b6', '#fda4af', '#fef08a', '#ffffff'],
            count: 68,
            spread: 420,
            shape: 'heart',
          });
          onBurst({
            x: cx,
            y: cy,
            colors: ['#fef08a', '#ffffff', '#fbcfe8'],
            count: 28,
            spread: 330,
            shape: 'sparkle',
          });
        }
      }, 175);

      setTimeout(() => {
        onComplete();
      }, 800);
    } else {
      // Released early: smooth elastic rebound back to rest
      targetDrawRef.current = 0;
      setUiState('idle');
    }
  };

  const heartPopped = uiState === 'popped';
  const readyToSnap = uiState === 'ready';

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.55 }}
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fff1f2] via-[#ffe4e6] to-[#fed7aa] px-6 pt-16 pb-10 select-none"
    >
      {/* Ambient soft blush blobs */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-rose-300/30 blur-3xl" />
      <div className="pointer-events-none absolute right-0 bottom-10 h-64 w-64 rounded-full bg-amber-200/45 blur-3xl" />

      {/* Top subtle sparkle mark */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 0.75, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="text-xs font-medium tracking-[0.25em] text-rose-500/85 uppercase"
      >
        ✦ for jyooo ✦
      </motion.div>

      {/* Center Target: Glowing Heart that literally POPS on arrow impact */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="relative flex h-[150px] w-[160px] items-center justify-center">
          <motion.div
            animate={
              heartPopped
                ? { scale: 3.4, opacity: 0 }
                : readyToSnap
                  ? { scale: 1.35, opacity: 0.85 }
                  : { opacity: [0.45, 0.8, 0.45], scale: [1, 1.08, 1] }
            }
            transition={
              heartPopped
                ? { duration: 0.55, ease: 'easeOut' }
                : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
            }
            className="absolute h-44 w-44 rounded-full bg-rose-400/35 blur-2xl"
          />

          <motion.div
            animate={
              heartPopped
                ? { scale: [1.15, 1.54, 0.12], opacity: [1, 0.9, 0] }
                : readyToSnap
                  ? { scale: 1.12 }
                  : { scale: [1, 1.06, 1] }
            }
            transition={
              heartPopped
                ? { duration: 0.22, ease: 'easeOut' }
                : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative"
          >
            <svg
              width="142"
              height="132"
              viewBox="0 0 148 138"
              fill="none"
              className="drop-shadow-[0_14px_28px_rgba(244,63,94,0.34)]"
            >
              <defs>
                <radialGradient id="introHeartGrad" cx="35%" cy="28%" r="75%">
                  <stop offset="0%" stopColor="#fecdd3" />
                  <stop offset="38%" stopColor="#fb7185" />
                  <stop offset="100%" stopColor="#e11d48" />
                </radialGradient>
              </defs>
              <path
                d="M74 128C74 128 14 91.5 14 48.5C14 27.5 30.5 11 51.5 11C62.8 11 70.5 16.5 74 23.2C77.5 16.5 85.2 11 96.5 11C117.5 11 134 27.5 134 48.5C134 91.5 74 128 74 128Z"
                fill="url(#introHeartGrad)"
              />
              <ellipse
                cx="46"
                cy="38"
                rx="14"
                ry="8"
                transform="rotate(-28 46 38)"
                fill="white"
                fillOpacity="0.42"
              />
              <circle cx="35" cy="50" r="3.5" fill="white" fillOpacity="0.35" />
            </svg>

            {!heartPopped && (
              <>
                <motion.span
                  animate={{ y: [-4, 4, -4], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                  className="absolute -top-2 -right-2 text-lg text-rose-400"
                >
                  ✦
                </motion.span>
                <motion.span
                  animate={{ y: [4, -4, 4], opacity: [0.4, 0.9, 0.4] }}
                  transition={{ duration: 2.8, repeat: Infinity, delay: 0.6 }}
                  className="absolute bottom-3 -left-4 text-sm text-amber-500"
                >
                  ✦
                </motion.span>
              </>
            )}
          </motion.div>

          {/* Heart POP Shockwaves & Flying Shards */}
          {heartPopped && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.4, opacity: 0.95 }}
                animate={{ scale: 3.1, opacity: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="absolute h-24 w-24 rounded-full border-4 border-rose-400"
              />
              <motion.div
                initial={{ scale: 0.3, opacity: 0.85 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{ duration: 0.45, delay: 0.06, ease: 'easeOut' }}
                className="absolute h-24 w-24 rounded-full border-2 border-amber-300"
              />
              {HEART_POP_RAYS.map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <motion.span
                    key={deg}
                    initial={{ x: 0, y: 0, scale: 1.1, opacity: 1 }}
                    animate={{
                      x: Math.cos(rad) * 92,
                      y: Math.sin(rad) * 92,
                      scale: 0.2,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.48, ease: 'easeOut' }}
                    style={{ transform: `rotate(${deg}deg)` }}
                    className={`absolute h-2.5 w-6 rounded-full ${
                      deg % 72 === 0 ? 'bg-rose-500' : 'bg-pink-300'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        <motion.p
          animate={{ opacity: heartPopped ? 0 : uiState === 'drawing' || readyToSnap ? 0.4 : 1 }}
          transition={{ duration: 0.3 }}
          className="font-display mt-4 text-center text-[1.42rem] italic tracking-wide text-rose-900/85"
        >
          a little something, for you
        </motion.p>
      </div>

      {/* Bottom Interactive Bow & Arrow (Unified SVG Physics + Clean Thumb Handle) */}
      <div className="relative z-10 flex w-full flex-col items-center">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="relative flex h-[235px] w-[300px] cursor-grab touch-none flex-col items-center justify-end active:cursor-grabbing"
        >
          {/* Unified SVG: Bow Limbs, Bowstring, and Arrow share exact coordinates */}
          <svg
            viewBox="0 0 300 220"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="bowWood" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#92400e" />
                <stop offset="25%" stopColor="#f59e0b" />
                <stop offset="50%" stopColor="#78350f" />
                <stop offset="75%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>

            {/* Bowstring */}
            <path
              ref={bowStringRef}
              fill="none"
              stroke={readyToSnap ? '#e11d48' : '#f43f5e'}
              strokeOpacity="0.8"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Recurve Bow Limbs */}
            <path
              ref={bowLimbRef}
              fill="none"
              stroke="url(#bowWood)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              ref={bowHighlightRef}
              fill="none"
              stroke="#fef3c7"
              strokeOpacity="0.58"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Bow Center Grip */}
            <rect x="136" y="20" width="28" height="12" rx="6" fill="#be123c" />
            <rect x="142" y="21" width="16" height="3" rx="1.5" fill="#fda4af" fillOpacity="0.5" />

            {/* Bow Tip Nocks */}
            <circle
              ref={leftTipRef}
              r="5"
              fill="#fef08a"
              stroke="#92400e"
              strokeWidth="1.5"
            />
            <circle
              ref={rightTipRef}
              r="5"
              fill="#fef08a"
              stroke="#92400e"
              strokeWidth="1.5"
            />

            {/* Nocked Arrow (tail locked to REST_TIP_Y=72 + draw!) */}
            <g ref={arrowGroupRef}>
              {/* Heart Arrowhead */}
              <path
                d="M150 -30 C150 -30 138 -18 138 -10 C138 -5 142 -2 146 -4 C148 -5 150 -7 150 -7 C150 -7 152 -5 154 -4 C158 -2 162 -5 162 -10 C162 -18 150 -30 150 -30 Z"
                fill={readyToSnap ? '#e11d48' : '#fb7185'}
              />
              {/* Arrow Shaft */}
              <path
                ref={arrowShaftRef}
                fill="none"
                stroke="#92400e"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {/* Feathered Fletching */}
              <path d="M150 54 L139 67 L142 73 L150 64 Z" fill="#fda4af" />
              <path d="M150 54 L161 67 L158 73 L150 64 Z" fill="#f472b6" />
              {/* Nock Ring right on the string */}
              <circle cx="150" cy="72" r="4.2" fill="#fbbf24" stroke="#92400e" strokeWidth="1.2" />
            </g>
          </svg>

          {/* Tactile Drag Hint Pill anchored below the bow */}
          <div
            className={`relative z-20 mb-1 flex items-center gap-2 rounded-full border px-5 py-2.5 shadow-md transition-colors ${
              readyToSnap
                ? 'border-rose-400 bg-rose-600 text-white shadow-rose-500/40'
                : 'border-rose-300/80 bg-white/90 text-rose-900 shadow-rose-300/35 backdrop-blur-md'
            }`}
          >
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase">
              {uiState === 'shooting' || uiState === 'popped'
                ? 'Bullseye! ✨'
                : readyToSnap
                  ? 'Release to shoot ✨'
                  : uiState === 'drawing'
                    ? 'Keep pulling...'
                    : 'Pull bow down ↓'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
