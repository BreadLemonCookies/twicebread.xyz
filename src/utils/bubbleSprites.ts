export type ClassicBubbleKind = 'round' | 'wide' | 'bean' | 'drop';

const SPRITE_SIZE = 192;

/**
 * Draws the exact hand-drawn pure-white hollow cartoon bubble look from the
 * reference video (transparent interior, crisp white ink outline, bold curved
 * white upper highlight, faint bottom reflection arc, organic silhouettes).
 */
function traceBubblePath(
  ctx: CanvasRenderingContext2D,
  kind: ClassicBubbleKind,
  cx: number,
  cy: number,
  r: number,
) {
  ctx.beginPath();
  if (kind === 'round') {
    // Slightly plump organic hand-drawn circle
    ctx.moveTo(cx, cy - r * 0.94);
    ctx.bezierCurveTo(
      cx + r * 0.58,
      cy - r * 0.96,
      cx + r * 1.0,
      cy - r * 0.52,
      cx + r * 0.98,
      cy + r * 0.04,
    );
    ctx.bezierCurveTo(
      cx + r * 0.96,
      cy + r * 0.62,
      cx + r * 0.54,
      cy + r * 0.96,
      cx - r * 0.02,
      cy + r * 0.94,
    );
    ctx.bezierCurveTo(
      cx - r * 0.6,
      cy + r * 0.92,
      cx - r * 1.0,
      cy + r * 0.52,
      cx - r * 0.98,
      cy - r * 0.04,
    );
    ctx.bezierCurveTo(
      cx - r * 0.96,
      cy - r * 0.62,
      cx - r * 0.54,
      cy - r * 0.92,
      cx,
      cy - r * 0.94,
    );
    ctx.closePath();
  } else if (kind === 'wide') {
    // Squished wide floating bubble oval
    ctx.moveTo(cx, cy - r * 0.72);
    ctx.bezierCurveTo(
      cx + r * 0.62,
      cy - r * 0.74,
      cx + r * 1.04,
      cy - r * 0.36,
      cx + r * 1.0,
      cy + r * 0.06,
    );
    ctx.bezierCurveTo(
      cx + r * 0.96,
      cy + r * 0.52,
      cx + r * 0.52,
      cy + r * 0.74,
      cx - r * 0.04,
      cy + r * 0.72,
    );
    ctx.bezierCurveTo(
      cx - r * 0.62,
      cy + r * 0.7,
      cx - r * 1.04,
      cy + r * 0.38,
      cx - r * 1.0,
      cy - r * 0.06,
    );
    ctx.bezierCurveTo(
      cx - r * 0.96,
      cy - r * 0.48,
      cx - r * 0.56,
      cy - r * 0.7,
      cx,
      cy - r * 0.72,
    );
    ctx.closePath();
  } else if (kind === 'bean') {
    // Softly flattened / dimpled underwater cartoon bubble
    ctx.moveTo(cx - r * 0.08, cy - r * 0.76);
    ctx.bezierCurveTo(
      cx + r * 0.52,
      cy - r * 0.8,
      cx + r * 0.98,
      cy - r * 0.34,
      cx + r * 0.94,
      cy + r * 0.16,
    );
    ctx.bezierCurveTo(
      cx + r * 0.9,
      cy + r * 0.64,
      cx + r * 0.38,
      cy + r * 0.72,
      cx - r * 0.02,
      cy + r * 0.58,
    );
    ctx.bezierCurveTo(
      cx - r * 0.36,
      cy + r * 0.46,
      cx - r * 0.72,
      cy + r * 0.74,
      cx - r * 0.94,
      cy + r * 0.24,
    );
    ctx.bezierCurveTo(
      cx - r * 1.08,
      cy - r * 0.22,
      cx - r * 0.66,
      cy - r * 0.72,
      cx - r * 0.08,
      cy - r * 0.76,
    );
    ctx.closePath();
  } else {
    // Organic wobbly pinched bubble matching the lower-right silhouette in the video
    ctx.moveTo(cx - r * 0.18, cy - r * 0.9);
    ctx.bezierCurveTo(
      cx + r * 0.46,
      cy - r * 0.94,
      cx + r * 0.88,
      cy - r * 0.44,
      cx + r * 0.72,
      cy + r * 0.04,
    );
    ctx.bezierCurveTo(
      cx + r * 0.6,
      cy + r * 0.36,
      cx + r * 0.96,
      cy + r * 0.62,
      cx + r * 0.64,
      cy + r * 0.92,
    );
    ctx.bezierCurveTo(
      cx + r * 0.36,
      cy + r * 1.12,
      cx + r * 0.02,
      cy + r * 0.9,
      cx - r * 0.06,
      cy + r * 0.62,
    );
    ctx.bezierCurveTo(
      cx - r * 0.18,
      cy + r * 0.38,
      cx - r * 0.78,
      cy + r * 0.48,
      cx - r * 0.92,
      cy - r * 0.08,
    );
    ctx.bezierCurveTo(
      cx - r * 1.04,
      cy - r * 0.56,
      cx - r * 0.68,
      cy - r * 0.86,
      cx - r * 0.18,
      cy - r * 0.9,
    );
    ctx.closePath();
  }
}

export function createClassicBubbleSprite(kind: ClassicBubbleKind): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = SPRITE_SIZE;
  off.height = SPRITE_SIZE;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const cx = SPRITE_SIZE / 2;
  const cy = SPRITE_SIZE / 2;
  const r = 74;

  // Faint inner rim softness along the bottom inside edge
  ctx.save();
  traceBubblePath(ctx, kind, cx, cy, r);
  ctx.clip();

  const bottomGlow = ctx.createRadialGradient(
    cx + r * 0.05,
    cy + r * 0.82,
    r * 0.05,
    cx + r * 0.05,
    cy + r * 0.68,
    r * 0.68,
  );
  bottomGlow.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  bottomGlow.addColorStop(0.45, 'rgba(255, 255, 255, 0.1)');
  bottomGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  // Subtle curved bottom white crescent (matches the crisp white bottom glint in the video)
  ctx.beginPath();
  const botY = kind === 'wide' ? cy + r * 0.44 : kind === 'bean' ? cy + r * 0.34 : cy + r * 0.56;
  const botRx = kind === 'wide' ? r * 0.48 : r * 0.42;
  ctx.ellipse(cx + r * 0.06, botY, botRx, r * 0.16, 0.06, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Bold pure-white glossy top highlight arc/blob matching the reference frames
  ctx.save();
  if (kind === 'round') {
    ctx.translate(cx - r * 0.18, cy - r * 0.52);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.46, r * 0.21, 0, 0, Math.PI * 2);
  } else if (kind === 'wide') {
    ctx.translate(cx - r * 0.16, cy - r * 0.36);
    ctx.rotate(-0.12);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.48, r * 0.18, 0, 0, Math.PI * 2);
  } else if (kind === 'bean') {
    ctx.translate(cx - r * 0.14, cy - r * 0.38);
    ctx.rotate(-0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.46, r * 0.19, 0, 0, Math.PI * 2);
  } else {
    ctx.translate(cx - r * 0.22, cy - r * 0.42);
    ctx.rotate(-0.26);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.42, r * 0.2, 0, 0, Math.PI * 2);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fill();
  ctx.restore();

  // Small crisp secondary highlight dot next to the main upper highlight
  ctx.beginPath();
  ctx.arc(
    cx + (kind === 'drop' ? r * 0.22 : r * 0.32),
    cy - (kind === 'wide' ? r * 0.26 : r * 0.36),
    r * 0.085,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();

  ctx.restore();

  // Crisp pure-white cartoon outer contour (hollow clear interior!)
  ctx.save();
  ctx.shadowColor = 'rgba(255, 255, 255, 0.22)';
  ctx.shadowBlur = 3;
  traceBubblePath(ctx, kind, cx, cy, r);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 6.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  return off;
}

export function createClassicBubbleSprites(): Record<ClassicBubbleKind, HTMLCanvasElement> {
  return {
    round: createClassicBubbleSprite('round'),
    wide: createClassicBubbleSprite('wide'),
    bean: createClassicBubbleSprite('bean'),
    drop: createClassicBubbleSprite('drop'),
  };
}

export function pickBubbleKind(): ClassicBubbleKind {
  const pick = Math.random();
  return pick < 0.42 ? 'round' : pick < 0.68 ? 'wide' : pick < 0.86 ? 'bean' : 'drop';
}
