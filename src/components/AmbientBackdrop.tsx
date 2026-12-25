import {useEffect, useRef} from 'react';
import type {AccentTheme} from '../types/profile';

interface AmbientBackdropProps {
  backgroundUrl: string;
  accent: AccentTheme;
  getAudioEnergy: () => number;
  ambientBoost?: boolean;
}

const ACCENT_RGB: Record<AccentTheme, [number, number, number]> = {
  amber: [232, 190, 76],
  crimson: [229, 72, 93],
  cobalt: [76, 141, 255],
  moss: [157, 216, 74],
  chrome: [228, 228, 231],
};

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export function AmbientBackdrop({
  backgroundUrl,
  accent,
  getAudioEnergy,
  ambientBoost = false,
}: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({x: 0.5, y: 0.35, targetX: 0.5, targetY: 0.35});
  const accentRef = useRef(accent);
  const boostRef = useRef(ambientBoost);

  useEffect(() => {
    accentRef.current = accent;
  }, [accent]);

  useEffect(() => {
    boostRef.current = ambientBoost;
  }, [ambientBoost]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const drops: RainDrop[] = Array.from({length: 72}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: Math.random() * 18 + 10,
      speed: Math.random() * 4.5 + 3.2,
      alpha: Math.random() * 0.22 + 0.08,
    }));

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.targetX = e.clientX / Math.max(1, width);
      pointerRef.current.targetY = e.clientY / Math.max(1, height);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, {passive: true});

    let raf = 0;

    const renderFrame = () => {
      const energy = prefersReduced ? 0 : getAudioEnergy();
      const [r, g, b] = ACCENT_RGB[accentRef.current];
      const intensity = boostRef.current ? 1.3 : 1;

      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.05;
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Soft mouse-reactive spotlight tying the noir card into the colorful backdrop
      const gx = pointerRef.current.x * width;
      const gy = pointerRef.current.y * height;
      const glowRadius = Math.max(width, height) * (0.36 + energy * 0.1);
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, glowRadius);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(0.09 + energy * 0.09) * intensity})`);
      grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle diagonal noir rain matching the detective SpongeBob profile photo
      ctx.lineWidth = 1;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        if (!prefersReduced) {
          d.y += d.speed * (1 + energy * 0.8);
          d.x -= d.speed * 0.22;
          if (d.y > height + 30 || d.x < -30) {
            d.y = -20 - Math.random() * 80;
            d.x = Math.random() * (width + 180);
          }
        }
        ctx.strokeStyle = `rgba(255, 255, 255, ${(d.alpha + energy * 0.12) * intensity})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
        ctx.stroke();
      }

      if (!prefersReduced) {
        raf = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [getAudioEnergy]);

  return (
    <>
      {/* Full-bleed colorful SpongeBob background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070709]" aria-hidden="true">
        <img
          src={backgroundUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-[1.03] saturate-110"
        />
        {/* Measured dark vignette + scrim keeps colorful artwork vivid while guaranteeing crisp contrast */}
        <div className="absolute inset-0 bg-[#070709]/52" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(7,7,9,0.28) 0%, rgba(7,7,9,0.68) 65%, rgba(7,7,9,0.92) 100%)',
          }}
        />
      </div>

      {/* Interactive diagonal noir rain & reactive spotlight */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
      <div className="pointer-events-none fixed inset-0 z-0 film-grain" aria-hidden="true" />
    </>
  );
}
