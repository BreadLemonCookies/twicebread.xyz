import {useEffect, useRef} from 'react';
import {
  type ClassicBubbleKind,
  createClassicBubbleSprites,
  pickBubbleKind,
} from '../utils/bubbleSprites';

interface TrailBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  wobbleAmp: number;
  wobbleFreq: number;
  phase: number;
  age: number;
  kind: ClassicBubbleKind;
  alpha: number;
}

const MAX_BUBBLES = 24;
const MIN_SPAWN_INTERVAL_MS = 110;
const MIN_MOVE_DISTANCE_PX = 36;

export function CursorBubbles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', {alpha: true});
    if (!ctx) return;

    const sprites = createClassicBubbleSprites();
    const bubbles: TrailBubble[] = [];

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let lastFrameTime = 0;
    let lastSpawnTime = 0;
    let lastPointerX = -999;
    let lastPointerY = -999;
    let destroyed = false;

    const spawnBubble = (x: number, y: number, driftX = 0) => {
      if (bubbles.length >= MAX_BUBBLES) {
        bubbles.shift();
      }
      const size = 18 + Math.random() * 28;
      bubbles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 14,
        vx: driftX * 0.16 + (Math.random() - 0.5) * 28,
        vy: -(52 + Math.random() * 78),
        size,
        wobbleAmp: 12 + Math.random() * 24,
        wobbleFreq: 2.2 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        age: 0,
        kind: pickBubbleKind(),
        alpha: 0.88 + Math.random() * 0.12,
      });
    };

    const tick = (now: number) => {
      if (destroyed) return;
      const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.age += dt;
        // Buoyant upward acceleration so bubbles drift all the way past the top edge
        b.vy -= 42 * dt;
        if (b.vy < -240) b.vy = -240;
        b.vx *= 0.985;
        b.x += (b.vx + Math.sin(b.age * b.wobbleFreq + b.phase) * b.wobbleAmp) * dt;
        b.y += b.vy * dt;

        // Only remove once completely past the top edge so they keep rising like more are coming
        if (b.y + b.size < -12 || b.x < -b.size - 40 || b.x > width + b.size + 40) {
          bubbles.splice(i, 1);
          continue;
        }

        const breath = Math.sin(b.age * 4.6 + b.phase) * 0.04;
        const popScale = Math.min(1, b.age / 0.14);
        const drawW = b.size * popScale * (1 + breath);
        const drawH = b.size * popScale * (1 - breath);

        ctx.globalAlpha = b.alpha;
        ctx.drawImage(sprites[b.kind], b.x - drawW / 2, b.y - drawH / 2, drawW, drawH);
      }

      ctx.globalAlpha = 1;

      if (bubbles.length > 0) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = 0;
        lastFrameTime = 0;
      }
    };

    const ensureLoop = () => {
      if (!raf && !destroyed) {
        lastFrameTime = performance.now();
        raf = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const dx = lastPointerX === -999 ? 0 : e.clientX - lastPointerX;
      const dy = lastPointerY === -999 ? 0 : e.clientY - lastPointerY;
      const dist = Math.hypot(dx, dy);

      if (
        lastPointerX !== -999 &&
        (now - lastSpawnTime < MIN_SPAWN_INTERVAL_MS || dist < MIN_MOVE_DISTANCE_PX)
      ) {
        return;
      }

      lastSpawnTime = now;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      spawnBubble(e.clientX, e.clientY, Math.max(-70, Math.min(70, dx * 1.4)));
      ensureLoop();
    };

    window.addEventListener('pointermove', onPointerMove, {passive: true});

    return () => {
      destroyed = true;
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 w-full h-full will-change-transform"
    />
  );
}
