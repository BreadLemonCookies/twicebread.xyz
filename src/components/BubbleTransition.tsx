import {useEffect, useRef, useState} from 'react';
import {
  type ClassicBubbleKind,
  createClassicBubbleSprites,
  pickBubbleKind,
} from '../utils/bubbleSprites';

interface BubbleParticle {
  x: number;
  startY: number;
  size: number;
  speedY: number;
  wobbleAmp: number;
  wobbleFreq: number;
  phase: number;
  wobbleStretchPhase: number;
  kind: ClassicBubbleKind;
  alpha: number;
}

export function BubbleTransition() {
  const [done, setDone] = useState(false);
  const [fading, setFading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const skippedRef = useRef(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDone(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', {alpha: true});
    if (!ctx) return;

    const sprites = createClassicBubbleSprites();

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

    const totalCount = Math.min(140, Math.max(95, Math.floor((width * height) / 9200)));

    // Build a dense rising cartoon curtain: big hero bubbles + mid cluster + tiny trailing fizz
    const bubbles: BubbleParticle[] = [];
    for (let i = 0; i < totalCount; i++) {
      const tier = i / totalCount;
      let size: number;
      let speedY: number;
      let startOffset: number;
      let alpha: number;

      if (tier < 0.24) {
        // Large foreground SpongeBob transition bubbles forming the main wipe curtain
        size = 95 + Math.random() * 115;
        speedY = height * (0.98 + Math.random() * 0.28);
        startOffset = Math.random() * height * 0.58;
        alpha = 0.94 + Math.random() * 0.06;
      } else if (tier < 0.68) {
        // Medium cluster bubbles tightly packing the wave
        size = 42 + Math.random() * 62;
        speedY = height * (0.92 + Math.random() * 0.36);
        startOffset = Math.random() * height * 0.72;
        alpha = 0.86 + Math.random() * 0.14;
      } else {
        // Small fizzy trailing bubbles floating up behind the curtain
        size = 14 + Math.random() * 28;
        speedY = height * (0.8 + Math.random() * 0.45);
        startOffset = height * 0.15 + Math.random() * height * 0.9;
        alpha = 0.78 + Math.random() * 0.2;
      }

      bubbles.push({
        x: Math.random() * (width + size * 0.6) - size * 0.3,
        startY: height + size * 0.55 + startOffset,
        size,
        speedY: Math.max(680, speedY),
        wobbleAmp: 6 + Math.random() * 20,
        wobbleFreq: 2.2 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2,
        wobbleStretchPhase: Math.random() * Math.PI * 2,
        kind: pickBubbleKind(),
        alpha,
      });
    }

    // Draw small bubbles behind big hero bubbles for crisp depth
    bubbles.sort((a, b) => a.size - b.size);

    const startTime = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      if (skippedRef.current) return;
      const elapsed = (now - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);

      let anyVisible = false;

      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        const y = b.startY - elapsed * b.speedY;
        const bottomEdge = y + b.size * 0.6;
        if (bottomEdge < 0) continue;
        anyVisible = true;

        const topEdge = y - b.size * 0.6;
        if (topEdge > height + 40) continue;

        const x = b.x + Math.sin(elapsed * b.wobbleFreq + b.phase) * b.wobbleAmp;
        const breath = Math.sin(elapsed * 4.4 + b.wobbleStretchPhase) * 0.032;
        const drawW = b.size * (1 + breath);
        const drawH = b.size * (1 - breath);

        ctx.globalAlpha = b.alpha;
        ctx.drawImage(sprites[b.kind], x - drawW / 2, y - drawH / 2, drawW, drawH);
      }

      ctx.globalAlpha = 1;

      if (anyVisible && elapsed < 3.4) {
        raf = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        setDone(true);
      }
    };

    raf = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  if (done) return null;

  const handleSkip = () => {
    if (skippedRef.current) return;
    skippedRef.current = true;
    setFading(true);
    window.setTimeout(() => setDone(true), 280);
  };

  return (
    <div
      onClick={handleSkip}
      role="presentation"
      className={`fixed inset-0 z-[100] bg-transparent transition-opacity duration-[280ms] ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100 cursor-pointer'
      }`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full pointer-events-none will-change-transform"
        aria-hidden="true"
      />
    </div>
  );
}
