import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { GIFT_CONFIG } from '../data/giftConfig';
import { sound } from '../utils/sound';

interface Scene7VideoMemoryProps {
  isMuted: boolean;
  onNext: () => void;
}

const BUNTING_COLORS = ['#fb7185', '#fbbf24', '#c084fc', '#2dd4bf', '#f472b6', '#fda4af'];

export function Scene7VideoMemory({ isMuted, onNext }: Scene7VideoMemoryProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasEnded, setHasEnded] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string>(GIFT_CONFIG.videoSrc);
  const [triedFallback, setTriedFallback] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Sync video muted state with app's top-right sound toggle
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = isMuted;
  }, [isMuted]);

  // Attempt autoplay when entering scene
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || videoMissing) return;
    vid.muted = isMuted;
    vid
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        // Fallback: if browser blocks unmuted autoplay, play muted so visuals still run
        vid.muted = true;
        vid
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      });
  }, [isMuted, videoSrc, videoMissing]);

  const handleVideoError = () => {
    // Support either /memory.mp4 or /wish.mp4 seamlessly
    if (!triedFallback && videoSrc !== '/wish.mp4') {
      setTriedFallback(true);
      setVideoSrc('/wish.mp4');
    } else {
      setVideoMissing(true);
    }
  };

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    vid.muted = isMuted;
    setHasEnded(false);
    vid.play().then(() => setIsPlaying(true)).catch(() => {});
  };

  const togglePlayPause = () => {
    const vid = videoRef.current;
    if (!vid || videoMissing) return;
    if (vid.paused) {
      vid.muted = isMuted;
      vid.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleContinue = () => {
    sound.playSparkle();
    sound.playWhoosh();
    onNext();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.55 }}
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-5 pt-14 pb-8 select-none"
      style={{
        background:
          'linear-gradient(180deg, #160925 0%, #26113c 50%, #12081d 100%)',
      }}
    >
      {/* Top title */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 text-center"
      >
        <p className="text-[11px] font-semibold tracking-[0.24em] text-pink-200/75 uppercase">
          a special birthday wish
        </p>
        <h2 className="font-display mt-1 text-2xl font-bold text-rose-100">
          Made just for you, {GIFT_CONFIG.recipientName} 🎥
        </h2>
      </motion.div>

      {/* Framed Birthday Wish Video Card + Festive Bunting & Side Balloons */}
      <div className="relative z-10 my-4 flex w-fit max-w-[350px] items-center justify-center">
        {/* Left Floating Balloons */}
        <motion.div
          animate={{ y: [-6, 6, -6], rotate: [-3, 3, -3] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-16 -left-7 z-20"
        >
          <svg width="42" height="72" viewBox="0 0 42 72" fill="none">
            <path d="M21 44 Q24 55 18 68" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
            <ellipse cx="21" cy="22" rx="16" ry="20" fill="#f472b6" />
            <ellipse cx="15" cy="15" rx="4" ry="7" transform="rotate(-20 15 15)" fill="white" fillOpacity="0.45" />
          </svg>
        </motion.div>
        <motion.div
          animate={{ y: [5, -7, 5], rotate: [2, -3, 2] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="pointer-events-none absolute bottom-14 -left-6 z-20"
        >
          <svg width="36" height="62" viewBox="0 0 36 62" fill="none">
            <path d="M18 38 Q14 48 20 58" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
            <ellipse cx="18" cy="19" rx="13" ry="17" fill="#fbbf24" />
            <ellipse cx="13" cy="13" rx="3" ry="5.5" transform="rotate(-20 13 13)" fill="white" fillOpacity="0.45" />
          </svg>
        </motion.div>

        {/* Right Floating Balloons */}
        <motion.div
          animate={{ y: [6, -6, 6], rotate: [3, -2, 3] }}
          transition={{ duration: 4.0, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
          className="pointer-events-none absolute top-20 -right-7 z-20"
        >
          <svg width="42" height="72" viewBox="0 0 42 72" fill="none">
            <path d="M21 44 Q18 55 24 68" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
            <ellipse cx="21" cy="22" rx="16" ry="20" fill="#c084fc" />
            <ellipse cx="15" cy="15" rx="4" ry="7" transform="rotate(-20 15 15)" fill="white" fillOpacity="0.45" />
          </svg>
        </motion.div>
        <motion.div
          animate={{ y: [-5, 7, -5], rotate: [-2, 3, -2] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
          className="pointer-events-none absolute bottom-16 -right-6 z-20"
        >
          <svg width="36" height="62" viewBox="0 0 36 62" fill="none">
            <path d="M18 38 Q22 48 16 58" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
            <ellipse cx="18" cy="19" rx="13" ry="17" fill="#2dd4bf" />
            <ellipse cx="13" cy="13" rx="3" ry="5.5" transform="rotate(-20 13 13)" fill="white" fillOpacity="0.45" />
          </svg>
        </motion.div>

        {/* Celebratory Outer Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          className="relative w-fit rounded-[28px] bg-gradient-to-br from-rose-300 via-amber-200 to-purple-300 p-[3px] shadow-[0_24px_55px_rgba(0,0,0,0.55)]"
        >
          {/* Festive Bunting Flags along the top edge */}
          <svg
            viewBox="0 0 300 42"
            className="pointer-events-none absolute -top-3.5 left-0 z-30 w-full overflow-visible"
          >
            <path
              d="M6 6 Q150 28 294 6"
              stroke="#fef3c7"
              strokeWidth="2"
              fill="none"
            />
            {BUNTING_COLORS.map((color, i) => {
              const t = (i + 0.5) / BUNTING_COLORS.length;
              const x = 14 + t * 272;
              const curveY = 6 + 4 * t * (1 - t) * 22;
              return (
                <polygon
                  key={i}
                  points={`${x - 14},${curveY - 2} ${x + 14},${curveY - 2} ${x},${curveY + 22}`}
                  fill={color}
                />
              );
            })}
          </svg>

          {/* Inner Video Container (hugs video's exact natural aspect ratio with no empty bars) */}
          <div className="relative w-fit overflow-hidden rounded-[25px] bg-[#12081f]">
            {!videoMissing ? (
              <>
                <video
                  ref={videoRef}
                  src={videoSrc}
                  playsInline
                  autoPlay
                  muted={isMuted}
                  onClick={togglePlayPause}
                  onEnded={() => {
                    setHasEnded(true);
                    setIsPlaying(false);
                  }}
                  onError={handleVideoError}
                  className="block h-auto max-h-[62dvh] w-auto max-w-[344px] cursor-pointer"
                />

                {/* Play/Replay overlay controls */}
                {(!isPlaying || hasEnded) && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                    <button
                      type="button"
                      onClick={hasEnded ? handleReplay : togglePlayPause}
                      className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/30 bg-black/55 px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md"
                    >
                      {hasEnded ? '↺ Replay wish' : '▶ Play wish'}
                    </button>
                  </div>
                )}

                {/* Subtle corner replay button while playing */}
                {isPlaying && !hasEnded && (
                  <button
                    type="button"
                    onClick={handleReplay}
                    title="Replay birthday wish video"
                    className="absolute right-3 bottom-3 rounded-full border border-white/25 bg-black/45 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-md transition hover:bg-black/65"
                  >
                    ↺ Replay
                  </button>
                )}
              </>
            ) : (
              <div className="flex aspect-[9/14] w-[280px] flex-col items-center justify-center px-6 text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-rose-300/30 bg-rose-400/15 text-2xl">
                  🎥
                </div>
                <p className="font-display text-lg font-semibold text-rose-100">
                  Birthday Wish Video Ready
                </p>
                <p className="mt-2 text-xs leading-relaxed text-pink-100/70">
                  Place your birthday wish video at{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">
                    public/wish.mp4
                  </code>{' '}
                  (or <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">public/memory.mp4</code>) and it will autoplay right inside this festive frame.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Actions */}
      <div className="relative z-10 flex w-full flex-col items-center gap-2.5">
        {hasEnded && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleContinue}
            className="w-full cursor-pointer rounded-full bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_10px_30px_-5px_rgba(244,114,182,0.5)]"
          >
            Continue to Finale ✨
          </motion.button>
        )}

        <button
          type="button"
          onClick={handleContinue}
          className="cursor-pointer py-1.5 text-xs font-medium tracking-widest text-pink-100/65 transition hover:text-pink-100"
        >
          Skip ›
        </button>
      </div>
    </motion.div>
  );
}
