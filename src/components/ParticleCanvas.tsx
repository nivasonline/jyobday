import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export type AmbientMode = 'none' | 'motes' | 'stars' | 'confetti-rain';

export interface BurstOptions {
  x: number;
  y: number;
  colors?: string[];
  count?: number;
  spread?: number;
  shape?: 'confetti' | 'heart' | 'sparkle';
}

export interface ParticleCanvasHandle {
  burst: (options: BurstOptions) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  gravity: number;
  drag: number;
  shape: 'confetti' | 'heart' | 'sparkle' | 'circle';
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  phase: number;
  speed: number;
  rotation: number;
  vRot: number;
}

const DEFAULT_COLORS = ['#fb7185', '#f472b6', '#c084fc', '#2dd4bf', '#fbbf24', '#fef08a'];

export const ParticleCanvas = forwardRef<ParticleCanvasHandle, { mode: AmbientMode }>(
  ({ mode }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const modeRef = useRef<AmbientMode>(mode);
    const burstsRef = useRef<Particle[]>([]);
    const ambientRef = useRef<AmbientParticle[]>([]);

    useEffect(() => {
      modeRef.current = mode;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth || 430;
      const h = canvas.clientHeight || 800;

      ambientRef.current = [];
      if (mode === 'motes') {
        for (let i = 0; i < 28; i++) {
          ambientRef.current.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 14,
            vy: -12 - Math.random() * 18,
            size: 1.5 + Math.random() * 3.5,
            color: i % 3 === 0 ? '#fde68a' : '#fbcfe8',
            phase: Math.random() * Math.PI * 2,
            speed: 1.2 + Math.random() * 1.5,
            rotation: 0,
            vRot: 0,
          });
        }
      } else if (mode === 'stars') {
        for (let i = 0; i < 42; i++) {
          ambientRef.current.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.82,
            vx: 0,
            vy: 0,
            size: 0.9 + Math.random() * 2.1,
            color: i % 4 === 0 ? '#fef08a' : i % 3 === 0 ? '#fbcfe8' : '#ffffff',
            phase: Math.random() * Math.PI * 2,
            speed: 1.4 + Math.random() * 2.4,
            rotation: 0,
            vRot: 0,
          });
        }
      } else if (mode === 'confetti-rain') {
        for (let i = 0; i < 55; i++) {
          ambientRef.current.push({
            x: Math.random() * w,
            y: Math.random() * h - h * 0.2,
            vx: (Math.random() - 0.5) * 26,
            vy: 55 + Math.random() * 75,
            size: 4 + Math.random() * 5,
            color: DEFAULT_COLORS[i % DEFAULT_COLORS.length],
            phase: Math.random() * Math.PI * 2,
            speed: 2 + Math.random() * 3,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 5,
          });
        }
      }
    }, [mode]);

    useImperativeHandle(ref, () => ({
      burst({
        x,
        y,
        colors = DEFAULT_COLORS,
        count = 44,
        spread = 320,
        shape = 'confetti',
      }: BurstOptions) {
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const velocity = (0.28 + Math.random() * 0.72) * spread;
          burstsRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity - (shape === 'confetti' ? 90 : 30),
            size: shape === 'heart' ? 6 + Math.random() * 6 : 4 + Math.random() * 5,
            color: colors[i % colors.length],
            alpha: 1,
            life: 0,
            maxLife: 1.0 + Math.random() * 0.85,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 10,
            gravity: shape === 'sparkle' ? 60 : 340,
            drag: 0.96,
            shape,
          });
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let animId = 0;
      let lastTime = performance.now();

      const resize = () => {
        const parent = canvas.parentElement;
        if (!parent) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = parent.clientWidth;
        const h = parent.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize);

      const drawHeart = (x: number, y: number, size: number, rot: number, color: string, alpha: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        const s = size * 0.5;
        ctx.moveTo(0, s * 0.7);
        ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.8, -s * 1.4, 0, -s * 0.5);
        ctx.bezierCurveTo(s * 0.8, -s * 1.4, s * 1.4, -s * 0.2, 0, s * 0.7);
        ctx.fill();
        ctx.restore();
      };

      const drawSparkle = (x: number, y: number, size: number, rot: number, color: string, alpha: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        const r = size;
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.28), Math.sin(a + Math.PI / 4) * (r * 0.28));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      const render = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const currentMode = modeRef.current;

        // Ambient particles
        for (const p of ambientRef.current) {
          p.phase += p.speed * dt;
          if (currentMode === 'motes') {
            p.x += (p.vx + Math.sin(p.phase) * 10) * dt;
            p.y += p.vy * dt;
            if (p.y < -12) {
              p.y = h + 12;
              p.x = Math.random() * w;
            }
            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;
            const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(p.phase));
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (currentMode === 'stars') {
            const alpha = 0.15 + 0.75 * (0.5 + 0.5 * Math.sin(p.phase));
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (currentMode === 'confetti-rain') {
            p.x += (p.vx + Math.sin(p.phase) * 22) * dt;
            p.y += p.vy * dt;
            p.rotation += p.vRot * dt;
            if (p.y > h + 16) {
              p.y = -14;
              p.x = Math.random() * w;
            }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.scale(Math.cos(p.phase * 1.4), 1);
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
            ctx.restore();
          }
        }

        // Burst particles
        const nextBursts: Particle[] = [];
        for (const p of burstsRef.current) {
          p.life += dt;
          if (p.life >= p.maxLife) continue;

          const dragFactor = Math.pow(p.drag, dt * 60);
          p.vx *= dragFactor;
          p.vy = p.vy * dragFactor + p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation += p.vRot * dt;
          p.alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 1.8));

          if (p.shape === 'heart') {
            drawHeart(p.x, p.y, p.size, p.rotation, p.color, p.alpha);
          } else if (p.shape === 'sparkle') {
            drawSparkle(p.x, p.y, p.size, p.rotation, p.color, p.alpha);
          } else {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.scale(Math.cos(p.life * 10), 1);
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size * 0.5, -p.size * 0.32, p.size, p.size * 0.64);
            ctx.restore();
          }
          nextBursts.push(p);
        }
        burstsRef.current = nextBursts;

        animId = requestAnimationFrame(render);
      };

      animId = requestAnimationFrame(render);
      return () => {
        cancelAnimationFrame(animId);
        window.removeEventListener('resize', resize);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
        aria-hidden="true"
      />
    );
  }
);

ParticleCanvas.displayName = 'ParticleCanvas';
