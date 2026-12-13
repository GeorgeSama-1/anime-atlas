"use client";

import { useEffect, useRef } from "react";
import type { EraFxTheme } from "./era-meta";

export type FxBurst = {
  x: number;
  y: number;
  color: string;
  key: number;
};

export type FxFlight = {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
  key: number;
};

type Props = {
  enabled: boolean;
  theme: EraFxTheme;
  accentColor: string;
  burst: FxBurst | null;
  flight: FxFlight | null;
};

type AmbientParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  spin: number;
  angle: number;
  depth: number;
  bokeh?: boolean;
};

type BurstSpark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  petal: boolean;
  angle: number;
  spin: number;
};

type ShockRing = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
  hex?: boolean;
  rotation?: number;
};

type SplitComet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  twin: boolean;
  splitAt: number;
};

type ArcComet = {
  fromX: number;
  fromY: number;
  ctrlX: number;
  ctrlY: number;
  toX: number;
  toY: number;
  progress: number;
  duration: number;
  color: string;
  trail: { x: number; y: number }[];
  arrived: boolean;
};

function spawnAmbient(
  width: number,
  height: number,
  theme: EraFxTheme,
  randomY: boolean,
): AmbientParticle {
  const depth = 0.42 + Math.random() * 0.95;
  if (theme === "sakura") {
    const isBokeh = Math.random() < 0.22;
    return {
      x: Math.random() * (width + 180) - 90,
      y: randomY ? Math.random() * height : -24 - Math.random() * 90,
      vx: isBokeh ? (Math.random() - 0.5) * 0.16 : (0.34 + Math.random() * 0.52) * depth,
      vy: isBokeh ? -0.08 - Math.random() * 0.14 : (0.4 + Math.random() * 0.5) * depth,
      size: isBokeh ? 10 + Math.random() * 18 : (4.4 + Math.random() * 5.2) * depth,
      alpha: isBokeh ? 0.08 + Math.random() * 0.1 : 0.34 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.038,
      angle: Math.random() * Math.PI * 2,
      depth,
      bokeh: isBokeh,
    };
  }
  if (theme === "comet") {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : Math.random() * height,
      vx: (Math.random() - 0.5) * 0.2 * depth,
      vy: (-0.14 - Math.random() * 0.22) * depth,
      size: (1.3 + Math.random() * 2.4) * depth,
      alpha: 0.28 + Math.random() * 0.48,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      angle: Math.random() * Math.PI * 2,
      depth,
    };
  }
  if (theme === "mecha") {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 12 + Math.random() * 60,
      vx: (Math.random() - 0.5) * 0.28 * depth,
      vy: (-0.36 - Math.random() * 0.5) * depth,
      size: (1.6 + Math.random() * 2.5) * depth,
      alpha: 0.26 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      spin: 0.022,
      angle: Math.random() * Math.PI,
      depth,
    };
  }
  if (theme === "spark") {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 10 + Math.random() * 50,
      vx: (Math.random() - 0.35) * 0.28 * depth,
      vy: (-0.32 - Math.random() * 0.44) * depth,
      size: (1.6 + Math.random() * 2.6) * depth,
      alpha: 0.26 + Math.random() * 0.44,
      phase: Math.random() * Math.PI * 2,
      spin: 0.018,
      angle: Math.random() * Math.PI,
      depth,
    };
  }
  // Vintage 35mm cinema dust & warm bokeh
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : Math.random() * height,
    vx: (0.16 + Math.random() * 0.22) * depth,
    vy: (0.06 + Math.random() * 0.16) * depth,
    size: (1.4 + Math.random() * 2.8) * depth,
    alpha: 0.22 + Math.random() * 0.32,
    phase: Math.random() * Math.PI * 2,
    spin: 0,
    angle: 0,
    depth,
    bokeh: Math.random() < 0.18,
  };
}

function drawNotchedSakuraPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  flutter: number,
  alpha: number,
  dark: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const tilt = 0.52 + 0.48 * Math.abs(Math.cos(flutter));
  ctx.scale(1, tilt);
  ctx.beginPath();
  // Authentic notched sakura petal silhouette
  ctx.moveTo(0, size);
  ctx.bezierCurveTo(size * 0.95, size * 0.35, size * 0.88, -size * 0.58, size * 0.26, -size);
  ctx.lineTo(0, -size * 0.72);
  ctx.lineTo(-size * 0.26, -size);
  ctx.bezierCurveTo(-size * 0.88, -size * 0.58, -size * 0.95, size * 0.35, 0, size);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -size, 0, size);
  if (dark) {
    grad.addColorStop(0, `rgba(255, 226, 236, ${alpha})`);
    grad.addColorStop(0.65, `rgba(244, 152, 174, ${alpha * 0.9})`);
    grad.addColorStop(1, `rgba(210, 96, 128, ${alpha * 0.82})`);
  } else {
    grad.addColorStop(0, `rgba(255, 246, 248, ${alpha})`);
    grad.addColorStop(0.6, `rgba(240, 154, 170, ${alpha * 0.92})`);
    grad.addColorStop(1, `rgba(208, 102, 124, ${alpha * 0.85})`);
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -size * 2.05);
  ctx.quadraticCurveTo(size * 0.22, -size * 0.22, size * 2.05, 0);
  ctx.quadraticCurveTo(size * 0.22, size * 0.22, 0, size * 2.05);
  ctx.quadraticCurveTo(-size * 0.22, size * 0.22, -size * 2.05, 0);
  ctx.quadraticCurveTo(-size * 0.22, -size * 0.22, 0, -size * 2.05);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHexRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  color: string,
  alpha: number,
  lineWidth: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const px = Math.cos(a) * radius;
    const py = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
}

function drawAtmosphericVeil(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: EraFxTheme,
  timeSec: number,
  dark: boolean,
) {
  ctx.save();
  if (theme === "sakura" || theme === "comet") {
    // Makoto Shinkai twilight ribbon shimmer along upper atmosphere
    const drift = Math.sin(timeSec * 0.35) * width * 0.08;
    const grad = ctx.createRadialGradient(
      width * 0.68 + drift,
      height * 0.06,
      20,
      width * 0.62 + drift,
      height * 0.18,
      width * 0.58,
    );
    if (dark) {
      grad.addColorStop(
        0,
        theme === "sakura" ? "rgba(242, 134, 168, 0.16)" : "rgba(130, 178, 245, 0.18)",
      );
      grad.addColorStop(
        0.5,
        theme === "sakura" ? "rgba(116, 152, 232, 0.09)" : "rgba(232, 150, 96, 0.09)",
      );
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    } else {
      grad.addColorStop(
        0,
        theme === "sakura" ? "rgba(232, 128, 148, 0.12)" : "rgba(218, 138, 72, 0.12)",
      );
      grad.addColorStop(
        0.55,
        theme === "sakura" ? "rgba(128, 168, 224, 0.06)" : "rgba(148, 108, 186, 0.05)",
      );
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height * 0.62);
  } else if (theme === "mecha") {
    // Subtle retro-sci-fi cyan/indigo horizon scan beam & pulsing radar sweep
    const scanY = ((timeSec * 46) % (height + 160)) - 80;
    const scanGrad = ctx.createLinearGradient(0, scanY - 36, 0, scanY + 36);
    const tint = dark ? "118, 212, 245" : "68, 142, 178";
    scanGrad.addColorStop(0, `rgba(${tint}, 0)`);
    scanGrad.addColorStop(0.5, `rgba(${tint}, ${dark ? 0.09 : 0.055})`);
    scanGrad.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 36, width, 72);
  } else if (theme === "film") {
    // Authentic 35mm cinema vertical hairline scratches (delicate, fleeting)
    if (Math.sin(timeSec * 19.3) > 0.72) {
      const sx = ((Math.sin(timeSec * 7.1) * 0.5 + 0.5) * width * 0.85) + width * 0.08;
      ctx.strokeStyle = dark ? "rgba(244, 212, 152, 0.11)" : "rgba(128, 86, 46, 0.11)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + (Math.random() - 0.5) * 2, height);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function AtlasFxCanvas({ enabled, theme, accentColor, burst, flight }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<{
    theme: EraFxTheme;
    accentColor: string;
    ambient: AmbientParticle[];
    sparks: BurstSpark[];
    rings: ShockRing[];
    comets: SplitComet[];
    arcComets: ArcComet[];
    width: number;
    height: number;
    nextCometAt: number;
    lastTrailAt: number;
  }>({
    theme,
    accentColor,
    ambient: [],
    sparks: [],
    rings: [],
    comets: [],
    arcComets: [],
    width: 800,
    height: 500,
    nextCometAt: 0,
    lastTrailAt: 0,
  });

  useEffect(() => {
    const st = stateRef.current;
    const prevTheme = st.theme;
    st.theme = theme;
    st.accentColor = accentColor;
    if (prevTheme !== theme && st.width > 0) {
      const targetCount = theme === "sakura" ? 38 : theme === "comet" ? 42 : 30;
      st.ambient = Array.from({ length: targetCount }, () =>
        spawnAmbient(st.width, st.height, theme, true),
      );
      // Fire an immediate celebratory shooting comet when entering comet/sakura era!
      if (theme === "comet" || theme === "sakura") {
        st.nextCometAt = performance.now() + 450;
      }
    }
  }, [theme, accentColor]);

  useEffect(() => {
    if (!enabled || !burst) return;
    const st = stateRef.current;
    const isSakura = st.theme === "sakura";
    const isHexEra = st.theme === "comet" || st.theme === "mecha";
    st.rings.push(
      {
        x: burst.x,
        y: burst.y,
        radius: 6,
        maxRadius: 76,
        life: 0,
        maxLife: 0.82,
        color: burst.color,
        lineWidth: 2.4,
        hex: isHexEra,
        rotation: Math.PI / 6,
      },
      {
        x: burst.x,
        y: burst.y,
        radius: 4,
        maxRadius: 118,
        life: -0.09,
        maxLife: 1.02,
        color: "#f2c36b",
        lineWidth: 1.5,
        hex: isHexEra,
        rotation: 0,
      },
      {
        x: burst.x,
        y: burst.y,
        radius: 10,
        maxRadius: 152,
        life: -0.18,
        maxLife: 1.15,
        color: isHexEra ? "#8fd3f4" : burst.color,
        lineWidth: 1.1,
      },
    );
    const count = 28;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.24;
      const speed = 1.6 + Math.random() * 3.4;
      st.sparks.push({
        x: burst.x,
        y: burst.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: isSakura && i % 2 === 0 ? 4.8 + Math.random() * 2.8 : 1.8 + Math.random() * 2.4,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.56,
        color: i % 3 === 0 ? "#f7d484" : i % 5 === 0 ? "#9be2ff" : burst.color,
        petal: isSakura && i % 2 === 0,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.15,
      });
    }
  }, [enabled, burst]);

  useEffect(() => {
    if (!enabled || !flight) return;
    const dist = Math.hypot(flight.toX - flight.fromX, flight.toY - flight.fromY);
    if (dist < 18) return;
    const midX = (flight.fromX + flight.toX) * 0.5;
    const midY = (flight.fromY + flight.toY) * 0.5;
    const lift = Math.min(125, Math.max(32, dist * 0.3));
    const nx = -(flight.toY - flight.fromY) / dist;
    const ny = (flight.toX - flight.fromX) / dist;
    const sign = ny <= 0 ? 1 : -1;
    stateRef.current.arcComets.push({
      fromX: flight.fromX,
      fromY: flight.fromY,
      ctrlX: midX + nx * lift * sign,
      ctrlY: midY + ny * lift * sign - lift * 0.24,
      toX: flight.toX,
      toY: flight.toY,
      progress: 0,
      duration: Math.min(1.08, Math.max(0.56, dist / 440)),
      color: flight.color,
      trail: [],
      arrived: false,
    });
  }, [enabled, flight]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!enabled) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const st = stateRef.current;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.width = width;
      st.height = height;
      if (st.ambient.length === 0) {
        const count = st.theme === "sakura" ? 38 : st.theme === "comet" ? 42 : 30;
        st.ambient = Array.from({ length: count }, () =>
          spawnAmbient(width, height, st.theme, true),
        );
      }
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    // Subtle interactive pointer stardust trail on parent map container
    const parentEl = canvas.parentElement;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - st.lastTrailAt < 34 || st.sparks.length > 140) return;
      st.lastTrailAt = now;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) return;
      const isSakura = st.theme === "sakura";
      st.sparks.push({
        x: px + (Math.random() - 0.5) * 6,
        y: py + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.55,
        vy: isSakura ? 0.35 + Math.random() * 0.45 : -0.25 - Math.random() * 0.45,
        size: isSakura ? 3.2 + Math.random() * 2.0 : 1.4 + Math.random() * 1.4,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.28,
        color: st.theme === "mecha" ? "#7cd7f8" : st.accentColor || "#f3c770",
        petal: isSakura && Math.random() < 0.65,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.14,
      });
    };
    parentEl?.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    st.nextCometAt = lastTime + 1400;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const timeSec = now * 0.001;

      const { width, height } = st;
      ctx.clearRect(0, 0, width, height);
      const dark = document.documentElement.classList.contains("dark");

      // 1. Era-Specific Atmospheric Veil / Horizon Shimmer
      drawAtmosphericVeil(ctx, width, height, st.theme, timeSec, dark);

      // 2. Ambient Era Particles (Sakura + Bokeh / Starlight / Mecha Ion Sparks / 35mm Dust)
      for (const p of st.ambient) {
        p.phase += dt * 1.9;
        p.angle += p.spin;
        if (st.theme === "sakura") {
          if (p.bokeh) {
            p.x += p.vx * dt * 60;
            p.y += p.vy * dt * 60;
            if (p.y < -30) p.y = height + 30;
            const pulse = 0.6 + 0.4 * Math.sin(p.phase * 0.8);
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            g.addColorStop(
              0,
              dark
                ? `rgba(255, 224, 186, ${p.alpha * pulse})`
                : `rgba(255, 238, 212, ${p.alpha * 1.35 * pulse})`,
            );
            g.addColorStop(1, "rgba(255, 230, 200, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            p.x += (p.vx + Math.sin(p.phase) * 0.34) * dt * 60;
            p.y += (p.vy + Math.cos(p.phase * 0.75) * 0.1) * dt * 60;
            if (p.y > height + 28 || p.x > width + 60) {
              Object.assign(p, spawnAmbient(width, height, "sakura", false));
            }
            drawNotchedSakuraPetal(ctx, p.x, p.y, p.size, p.angle, p.phase, p.alpha, dark);
          }
        } else if (st.theme === "comet") {
          p.x += p.vx * dt * 60;
          p.y += p.vy * dt * 60;
          if (p.y < -12) p.y = height + 12;
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
          const twinkle = 0.4 + 0.6 * Math.sin(p.phase * 1.5);
          const color = dark
            ? p.depth > 1.0
              ? "#9fd9ff"
              : "#f6db96"
            : p.depth > 1.0
              ? "#4c86b5"
              : "#bf6d3c";
          if (p.size > 2.0) {
            drawFourPointStar(ctx, p.x, p.y, p.size * 0.95, color, p.alpha * twinkle);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.globalAlpha = p.alpha * twinkle;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        } else if (st.theme === "mecha") {
          p.x += (p.vx + Math.sin(p.phase) * 0.2) * dt * 60;
          p.y += p.vy * dt * 60;
          if (p.y < -18) {
            Object.assign(p, spawnAmbient(width, height, "mecha", false));
          }
          const glow = 0.45 + 0.55 * Math.sin(p.phase * 2.2);
          const color = p.depth > 0.9 ? (dark ? "#7fe2ff" : "#2f7da3") : dark ? "#ffb87a" : "#c75938";
          drawFourPointStar(ctx, p.x, p.y, p.size * 0.9, color, p.alpha * glow);
        } else if (st.theme === "spark") {
          p.x += (p.vx + Math.sin(p.phase) * 0.18) * dt * 60;
          p.y += p.vy * dt * 60;
          if (p.y < -16) {
            Object.assign(p, spawnAmbient(width, height, "spark", false));
          }
          const glow = 0.5 + 0.5 * Math.sin(p.phase * 2.1);
          drawFourPointStar(
            ctx,
            p.x,
            p.y,
            p.size * 1.0,
            dark ? "#f8b97c" : "#ca5836",
            p.alpha * glow,
          );
        } else {
          // 35mm golden projector dust motes
          p.x += p.vx * dt * 60;
          p.y += (p.vy + Math.sin(p.phase) * 0.08) * dt * 60;
          if (p.x > width + 18) p.x = -18;
          if (p.y > height + 18) p.y = -18;
          const pulse = 0.5 + 0.5 * Math.sin(p.phase);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.bokeh ? p.size * 3.2 : p.size, 0, Math.PI * 2);
          ctx.fillStyle = dark ? "#eac88e" : "#a87948";
          ctx.globalAlpha = (p.bokeh ? p.alpha * 0.25 : p.alpha) * pulse;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // 3. Makoto Shinkai-Inspired Twin-Core Split Twilight Comets (in comet / sakura / mecha eras)
      if (
        (st.theme === "comet" || st.theme === "sakura" || st.theme === "mecha") &&
        now >= st.nextCometAt &&
        st.comets.length < 2
      ) {
        st.nextCometAt =
          now +
          (st.theme === "comet"
            ? 3200 + Math.random() * 3400
            : 4600 + Math.random() * 4400);
        const startX = width * (0.28 + Math.random() * 0.64);
        const startY = height * (0.04 + Math.random() * 0.22);
        const speed = 380 + Math.random() * 190;
        const rad = (134 + Math.random() * 14) * (Math.PI / 180);
        st.comets.push({
          x: startX,
          y: startY,
          vx: Math.cos(rad) * speed,
          vy: Math.sin(rad) * speed,
          length: 120 + Math.random() * 88,
          life: 0,
          maxLife: 0.92 + Math.random() * 0.36,
          twin: st.theme !== "mecha",
          splitAt: 0.38,
        });
      }

      for (let i = st.comets.length - 1; i >= 0; i--) {
        const c = st.comets[i];
        c.life += dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.life >= c.maxLife) {
          st.comets.splice(i, 1);
          continue;
        }
        const t = c.life / c.maxLife;
        const env = Math.sin(t * Math.PI);
        const mag = Math.hypot(c.vx, c.vy) || 1;
        const ux = c.vx / mag;
        const uy = c.vy / mag;
        const tailX = c.x - ux * c.length;
        const tailY = c.y - uy * c.length;

        // Primary luminous cyan-white tail
        const gradA = ctx.createLinearGradient(c.x, c.y, tailX, tailY);
        gradA.addColorStop(0, dark ? `rgba(235, 248, 255, ${0.92 * env})` : `rgba(68, 134, 198, ${0.72 * env})`);
        gradA.addColorStop(0.32, dark ? `rgba(148, 212, 255, ${0.52 * env})` : `rgba(214, 98, 92, ${0.46 * env})`);
        gradA.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.save();
        ctx.strokeStyle = gradA;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Twin Tiamat crimson-gold fragment splitting off mid-flight!
        if (c.twin && t > c.splitAt) {
          const splitProg = (t - c.splitAt) / (1 - c.splitAt);
          const offX = -uy * splitProg * 22 + ux * splitProg * -8;
          const offY = ux * splitProg * 22 + uy * splitProg * -8;
          const cx2 = c.x + offX;
          const cy2 = c.y + offY;
          const tx2 = cx2 - ux * (c.length * 0.65);
          const ty2 = cy2 - uy * (c.length * 0.65);
          const gradB = ctx.createLinearGradient(cx2, cy2, tx2, ty2);
          gradB.addColorStop(0, dark ? `rgba(255, 216, 178, ${0.88 * env})` : `rgba(208, 76, 56, ${0.78 * env})`);
          gradB.addColorStop(0.45, dark ? `rgba(236, 122, 148, ${0.42 * env})` : `rgba(234, 148, 96, ${0.42 * env})`);
          gradB.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.strokeStyle = gradB;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(cx2, cy2);
          ctx.lineTo(tx2, ty2);
          ctx.stroke();
          drawFourPointStar(ctx, cx2, cy2, 2.7 * env, dark ? "#ffd9b3" : "#d8553a", 0.88 * env);
        }

        drawFourPointStar(ctx, c.x, c.y, 4.0 * env, dark ? "#ffffff" : "#4488cc", 0.94 * env);
        drawFourPointStar(ctx, c.x, c.y, 2.4 * env, dark ? "#ffe6a8" : "#d95738", 0.9 * env);
        ctx.restore();
      }

      // 4. Interactive Arc Comets Flying Between Landmarks / Chapters
      for (let i = st.arcComets.length - 1; i >= 0; i--) {
        const ac = st.arcComets[i];
        ac.progress += dt / ac.duration;
        const clamped = Math.min(1, ac.progress);
        const ease = 1 - (1 - clamped) ** 3;
        const inv = 1 - ease;
        const x = inv * inv * ac.fromX + 2 * inv * ease * ac.ctrlX + ease * ease * ac.toX;
        const y = inv * inv * ac.fromY + 2 * inv * ease * ac.ctrlY + ease * ease * ac.toY;

        if (!ac.arrived) {
          ac.trail.push({ x, y });
          if (ac.trail.length > 32) ac.trail.shift();
          if (Math.random() < 0.82) {
            st.sparks.push({
              x,
              y,
              vx: (Math.random() - 0.5) * 1.15,
              vy: (Math.random() - 0.5) * 1.15,
              size: 1.5 + Math.random() * 1.8,
              life: 0,
              maxLife: 0.5 + Math.random() * 0.28,
              color: Math.random() < 0.5 ? "#f8d584" : ac.color,
              petal: st.theme === "sakura" && Math.random() < 0.35,
              angle: Math.random() * Math.PI * 2,
              spin: (Math.random() - 0.5) * 0.12,
            });
          }
          if (clamped >= 1) {
            ac.arrived = true;
            const isHex = st.theme === "comet" || st.theme === "mecha";
            st.rings.push(
              {
                x: ac.toX,
                y: ac.toY,
                radius: 5,
                maxRadius: 68,
                life: 0,
                maxLife: 0.78,
                color: ac.color,
                lineWidth: 2.3,
                hex: isHex,
                rotation: Math.PI / 6,
              },
              {
                x: ac.toX,
                y: ac.toY,
                radius: 4,
                maxRadius: 104,
                life: -0.08,
                maxLife: 0.94,
                color: "#f5cb72",
                lineWidth: 1.4,
              },
            );
          }
        } else {
          ac.trail.shift();
          ac.trail.shift();
        }

        if (ac.trail.length > 1) {
          for (let j = 1; j < ac.trail.length; j++) {
            const ratio = j / ac.trail.length;
            ctx.beginPath();
            ctx.moveTo(ac.trail[j - 1].x, ac.trail[j - 1].y);
            ctx.lineTo(ac.trail[j].x, ac.trail[j].y);
            ctx.strokeStyle = dark ? "#ffd98c" : ac.color;
            ctx.globalAlpha = ratio * 0.85;
            ctx.lineWidth = 1.4 + ratio * 3.2;
            ctx.lineCap = "round";
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          if (!ac.arrived) {
            const head = ac.trail[ac.trail.length - 1];
            drawFourPointStar(ctx, head.x, head.y, 6.0, dark ? "#fff8e2" : "#fff5db", 0.98);
            drawFourPointStar(ctx, head.x, head.y, 3.8, ac.color, 0.95);
          }
        }

        if (ac.arrived && ac.trail.length === 0) {
          st.arcComets.splice(i, 1);
        }
      }

      // 5. Expanding Shockwave & Hexagonal AT-Field Rings
      for (let i = st.rings.length - 1; i >= 0; i--) {
        const r = st.rings[i];
        r.life += dt;
        if (r.life < 0) continue;
        if (r.life >= r.maxLife) {
          st.rings.splice(i, 1);
          continue;
        }
        const t = r.life / r.maxLife;
        const ease = 1 - (1 - t) ** 3;
        const rad = r.radius + (r.maxRadius - r.radius) * ease;
        const alpha = (1 - t) * 0.78;
        const lw = r.lineWidth * (1 - t * 0.45);
        if (r.hex) {
          drawHexRing(ctx, r.x, r.y, rad, (r.rotation ?? 0) + t * 0.4, r.color, alpha, lw);
        } else {
          ctx.save();
          ctx.beginPath();
          ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = lw;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 6. Burst Sparks, Petals & Interactive Cursor Stardust
      for (let i = st.sparks.length - 1; i >= 0; i--) {
        const sp = st.sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          st.sparks.splice(i, 1);
          continue;
        }
        sp.vx *= 0.95;
        sp.vy *= 0.95;
        sp.vy += sp.petal ? 0.032 : 0.012;
        sp.x += sp.vx * dt * 60;
        sp.y += sp.vy * dt * 60;
        sp.angle += sp.spin;
        const t = sp.life / sp.maxLife;
        const alpha = (1 - t) * 0.9;
        if (sp.petal) {
          drawNotchedSakuraPetal(ctx, sp.x, sp.y, sp.size, sp.angle, sp.life * 7.5, alpha, dark);
        } else {
          drawFourPointStar(ctx, sp.x, sp.y, sp.size * (1 - t * 0.32), sp.color, alpha);
        }
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      parentEl?.removeEventListener("pointermove", onPointerMove);
    };
  }, [enabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 1,
      }}
    />
  );
}
