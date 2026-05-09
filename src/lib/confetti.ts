/**
 * Tiny self-contained confetti implementation.
 *
 * No npm dependency: we just render a fixed-position canvas, draw a few
 * dozen brand-tinted rectangles falling under gravity, and remove the
 * canvas after the animation settles. Honors prefers-reduced-motion.
 */

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vr: number;
  color: string;
  shape: "rect" | "circle";
};

const COLORS = [
  "hsl(265 90% 65%)", // primary
  "hsl(310 90% 65%)", // fuchsia
  "hsl(190 90% 60%)", // cyan
  "hsl(140 70% 55%)", // green
  "hsl(45 95% 60%)", // amber
];

export function fireConfetti({
  origin = { x: 0.5, y: 0.5 },
  particleCount = 90,
  spread = 70,
  startVelocity = 26,
}: {
  origin?: { x: number; y: number };
  particleCount?: number;
  spread?: number;
  startVelocity?: number;
} = {}) {
  if (typeof window === "undefined") return;
  // Respect reduced-motion users — skip entirely.
  if (
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "10000";
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

  const cx = origin.x * window.innerWidth;
  const cy = origin.y * window.innerHeight;

  const particles: Particle[] = [];
  for (let i = 0; i < particleCount; i++) {
    const angle =
      -Math.PI / 2 + ((Math.random() - 0.5) * spread * Math.PI) / 180;
    const speed = startVelocity * (0.6 + Math.random() * 0.6);
    particles.push({
      x: cx + (Math.random() - 0.5) * 16,
      y: cy + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? COLORS[0]!,
      shape: Math.random() > 0.4 ? "rect" : "circle",
    });
  }

  const gravity = 0.42;
  const drag = 0.99;
  let frame = 0;
  const maxFrames = 140;

  const tick = () => {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = 0;
    for (const p of particles) {
      p.vy += gravity;
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      // Fade out toward the end of the animation
      const lifeT = frame / maxFrames;
      const alpha = lifeT < 0.7 ? 1 : 1 - (lifeT - 0.7) / 0.3;
      if (alpha <= 0) continue;
      if (p.y > window.innerHeight + 40) continue;
      alive++;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.45);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (alive > 0 && frame < maxFrames) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  };
  requestAnimationFrame(tick);
}
