"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotionSafe } from "@/lib/motion";
import { useTheme, type Theme } from "@/components/ThemeProvider";

export interface InteractiveGridCanvasProps {
  containerRef: RefObject<HTMLElement | null>;
  className?: string;
}

const GRID_SPACING = 40;
const DOT_RADIUS = 1.25;
const INFLUENCE_RADIUS = 148;
const INFLUENCE_RADIUS_SQ = INFLUENCE_RADIUS * INFLUENCE_RADIUS;
const MAX_PUSH = 18;
const AMBIENT_RADIUS = 165;
const AMBIENT_RADIUS_SQ = AMBIENT_RADIUS * AMBIENT_RADIUS;
const AMBIENT_PUSH = 10;
const SPRING_STIFFNESS = 0.14;
const SPRING_DAMPING = 0.78;
const CROSSHAIR_ARM_LENGTH = 120;
const CROSSHAIR_GAP = 6;
const SETTLE_EPSILON = 0.05;

interface GridBuffers {
  count: number;
  baseX: Float32Array;
  baseY: Float32Array;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
}

function buildGridBuffers(width: number, height: number): GridBuffers {
  if (width <= 0 || height <= 0) {
    return {
      count: 0,
      baseX: new Float32Array(0),
      baseY: new Float32Array(0),
      x: new Float32Array(0),
      y: new Float32Array(0),
      vx: new Float32Array(0),
      vy: new Float32Array(0),
    };
  }

  const offsetX = (width % GRID_SPACING) / 2;
  const offsetY = (height % GRID_SPACING) / 2;
  const cols = Math.floor((width - offsetX) / GRID_SPACING) + 1;
  const rows = Math.floor((height - offsetY) / GRID_SPACING) + 1;
  const count = Math.max(0, cols * rows);

  const baseX = new Float32Array(count);
  const baseY = new Float32Array(count);
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);

  let idx = 0;
  for (let row = 0; row < rows; row++) {
    const py = offsetY + row * GRID_SPACING;
    for (let col = 0; col < cols; col++) {
      const px = offsetX + col * GRID_SPACING;
      baseX[idx] = px;
      baseY[idx] = py;
      x[idx] = px;
      y[idx] = py;
      idx++;
    }
  }

  return { count, baseX, baseY, x, y, vx, vy };
}

export default function InteractiveGridCanvas({
  containerRef,
  className = "",
}: InteractiveGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const shouldReduceMotion = useReducedMotionSafe();

  const themeRef = useRef<Theme>(theme);
  const reducedMotionRef = useRef<boolean>(Boolean(shouldReduceMotion));
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    redrawRef.current?.();
  }, [theme]);

  useEffect(() => {
    reducedMotionRef.current = Boolean(shouldReduceMotion);
    redrawRef.current?.();
  }, [shouldReduceMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current ?? canvas?.parentElement ?? null;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let buffers = buildGridBuffers(0, 0);

    let rafId: number | null = null;
    let isVisible = true;
    let isDocumentVisible =
      typeof document !== "undefined" ? !document.hidden : true;

    const touchQuery =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(hover: none), (pointer: coarse)")
        : null;
    let isTouchDevice = Boolean(touchQuery?.matches);

    const pointer = {
      active: false,
      px: 0,
      py: 0,
      cx: 0,
      cy: 0,
      crosshairAlpha: 0,
      initialized: false,
    };

    const touchRipple = {
      active: false,
      px: 0,
      py: 0,
      strength: 0,
    };

    let ambientTime = 0;
    let lastTimestamp: number | null = null;
    let frameCount = 0;

    const isStaticMode = () => reducedMotionRef.current;
    const isAmbientMode = () =>
      !isStaticMode() && (isTouchDevice || width < 1024);

    const getPalette = () => {
      const isDark = themeRef.current === "dark";
      return {
        dotRgb: isDark ? "232, 236, 245" : "20, 24, 34",
        accentRgb: isDark ? "106, 165, 255" : "14, 62, 155",
        glowAlpha: isDark ? 0.085 : 0.045,
      };
    };

    const drawStaticFrame = () => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);
      const { dotRgb } = getPalette();
      ctx.fillStyle = `rgba(${dotRgb}, 0.12)`;

      const { count, baseX, baseY } = buffers;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const px = baseX[i];
        const py = baseY[i];
        ctx.moveTo(px + DOT_RADIUS, py);
        ctx.arc(px, py, DOT_RADIUS, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const drawCrosshair = (accentRgb: string, alpha: number) => {
      const cx = Math.round(pointer.cx) + 0.5;
      const cy = Math.round(pointer.cy) + 0.5;
      const peakAlpha = (0.52 * alpha).toFixed(3);

      ctx.save();
      ctx.lineWidth = 1;

      // Left arm
      const leftGrad = ctx.createLinearGradient(
        cx - CROSSHAIR_ARM_LENGTH,
        cy,
        cx - CROSSHAIR_GAP,
        cy
      );
      leftGrad.addColorStop(0, `rgba(${accentRgb}, 0)`);
      leftGrad.addColorStop(1, `rgba(${accentRgb}, ${peakAlpha})`);
      ctx.strokeStyle = leftGrad;
      ctx.beginPath();
      ctx.moveTo(cx - CROSSHAIR_ARM_LENGTH, cy);
      ctx.lineTo(cx - CROSSHAIR_GAP, cy);
      ctx.stroke();

      // Right arm
      const rightGrad = ctx.createLinearGradient(
        cx + CROSSHAIR_GAP,
        cy,
        cx + CROSSHAIR_ARM_LENGTH,
        cy
      );
      rightGrad.addColorStop(0, `rgba(${accentRgb}, ${peakAlpha})`);
      rightGrad.addColorStop(1, `rgba(${accentRgb}, 0)`);
      ctx.strokeStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(cx + CROSSHAIR_GAP, cy);
      ctx.lineTo(cx + CROSSHAIR_ARM_LENGTH, cy);
      ctx.stroke();

      // Top arm
      const topGrad = ctx.createLinearGradient(
        cx,
        cy - CROSSHAIR_ARM_LENGTH,
        cx,
        cy - CROSSHAIR_GAP
      );
      topGrad.addColorStop(0, `rgba(${accentRgb}, 0)`);
      topGrad.addColorStop(1, `rgba(${accentRgb}, ${peakAlpha})`);
      ctx.strokeStyle = topGrad;
      ctx.beginPath();
      ctx.moveTo(cx, cy - CROSSHAIR_ARM_LENGTH);
      ctx.lineTo(cx, cy - CROSSHAIR_GAP);
      ctx.stroke();

      // Bottom arm
      const bottomGrad = ctx.createLinearGradient(
        cx,
        cy + CROSSHAIR_GAP,
        cx,
        cy + CROSSHAIR_ARM_LENGTH
      );
      bottomGrad.addColorStop(0, `rgba(${accentRgb}, ${peakAlpha})`);
      bottomGrad.addColorStop(1, `rgba(${accentRgb}, 0)`);
      ctx.strokeStyle = bottomGrad;
      ctx.beginPath();
      ctx.moveTo(cx, cy + CROSSHAIR_GAP);
      ctx.lineTo(cx, cy + CROSSHAIR_ARM_LENGTH);
      ctx.stroke();

      // Precision center reticle dot
      ctx.fillStyle = `rgba(${accentRgb}, ${(0.78 * alpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = null;
    };

    const needsActiveLoop = () =>
      isAmbientMode() ||
      pointer.active ||
      touchRipple.strength > 0.01 ||
      pointer.crosshairAlpha >= 0.005;

    const stepFrame = (timestamp: number) => {
      rafId = null;

      if (!isVisible || !isDocumentVisible || width <= 0 || height <= 0) {
        lastTimestamp = null;
        return;
      }

      if (isStaticMode()) {
        lastTimestamp = null;
        drawStaticFrame();
        return;
      }

      const dt =
        lastTimestamp === null
          ? 16
          : Math.min(Math.max(timestamp - lastTimestamp, 0), 50);
      lastTimestamp = timestamp;
      ambientTime += dt * 0.001;

      frameCount++;
      (canvas as HTMLCanvasElement & { __frameCount?: number }).__frameCount =
        frameCount;

      ctx.clearRect(0, 0, width, height);

      const { dotRgb, accentRgb, glowAlpha } = getPalette();
      const { count, baseX, baseY, x, y, vx, vy } = buffers;
      const pointerActive = pointer.active;
      const ambientActive = isAmbientMode();

      if (pointer.crosshairAlpha > 0.005 || ambientActive) {
        const gx = pointerActive || touchRipple.active ? pointer.cx : width * (0.5 + 0.36 * Math.sin(ambientTime * 0.55));
        const gy = pointerActive || touchRipple.active ? pointer.cy : height * (0.5 + 0.32 * Math.cos(ambientTime * 0.43));
        const gradRadius = ambientActive ? Math.min(width * 0.65, 320) : 340;
        const glowGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gradRadius);
        const effAlpha = ambientActive ? glowAlpha * 0.75 : glowAlpha * Math.max(pointer.crosshairAlpha, 0.35);
        glowGrad.addColorStop(0, `rgba(${accentRgb}, ${effAlpha.toFixed(3)})`);
        glowGrad.addColorStop(1, `rgba(${accentRgb}, 0)`);
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, width, height);
      }

      if (touchRipple.active) {
        touchRipple.strength += (1 - touchRipple.strength) * 0.35;
      } else {
        touchRipple.strength *= 0.9;
        if (touchRipple.strength < 0.01) {
          touchRipple.strength = 0;
        }
      }

      if (pointerActive || touchRipple.active) {
        pointer.cx += (pointer.px - pointer.cx) * 0.28;
        pointer.cy += (pointer.py - pointer.cy) * 0.28;
        pointer.crosshairAlpha += (1 - pointer.crosshairAlpha) * 0.22;
      } else {
        pointer.crosshairAlpha += (0 - pointer.crosshairAlpha) * 0.1;
      }

      const waveX = ambientActive
        ? width *
          (0.5 +
            0.36 * Math.sin(ambientTime * 0.55) +
            0.1 * Math.cos(ambientTime * 0.27))
        : 0;
      const waveY = ambientActive
        ? height *
          (0.5 +
            0.32 * Math.cos(ambientTime * 0.43) +
            0.1 * Math.sin(ambientTime * 0.61))
        : 0;

      const interactActive = pointerActive || touchRipple.strength > 0.01;
      const interactX = pointerActive ? pointer.px : touchRipple.px;
      const interactY = pointerActive ? pointer.py : touchRipple.py;
      const interactStrength = pointerActive ? 1 : touchRipple.strength;

      let maxMotion = 0;
      const baseStyle = `rgba(${dotRgb}, 0.12)`;

      // Batch base-opacity dots into one path for 60fps mobile canvas rendering
      ctx.beginPath();

      const highlightedX: number[] = [];
      const highlightedY: number[] = [];
      const highlightedProx: number[] = [];

      for (let i = 0; i < count; i++) {
        const bx = baseX[i];
        const by = baseY[i];
        let targetX = bx;
        let targetY = by;
        let proximity = 0;

        if (ambientActive) {
          const phase = bx * 0.018 + by * 0.014 - ambientTime * 1.45;
          targetX += Math.cos(phase) * 1.6;
          targetY += Math.sin(phase) * 1.6;

          const adx = bx - waveX;
          const ady = by - waveY;
          const aDistSq = adx * adx + ady * ady;
          if (aDistSq < AMBIENT_RADIUS_SQ && aDistSq > 0.0001) {
            const aDist = Math.sqrt(aDistSq);
            const at = 1 - aDist / AMBIENT_RADIUS;
            const aPush = at * at * AMBIENT_PUSH;
            targetX += (adx / aDist) * aPush;
            targetY += (ady / aDist) * aPush;
            if (at * 0.65 > proximity) {
              proximity = at * 0.65;
            }
          }
        }

        if (interactActive) {
          const dx = bx - interactX;
          const dy = by - interactY;
          const distSq = dx * dx + dy * dy;

          if (distSq < INFLUENCE_RADIUS_SQ && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const t = 1 - dist / INFLUENCE_RADIUS;
            const push = t * t * MAX_PUSH * interactStrength;
            targetX += (dx / dist) * push;
            targetY += (dy / dist) * push;
            const p = t * interactStrength;
            if (p > proximity) {
              proximity = p;
            }
          }
        }

        const nextVx = (vx[i] + (targetX - x[i]) * SPRING_STIFFNESS) * SPRING_DAMPING;
        const nextVy = (vy[i] + (targetY - y[i]) * SPRING_STIFFNESS) * SPRING_DAMPING;
        const nextX = x[i] + nextVx;
        const nextY = y[i] + nextVy;

        vx[i] = nextVx;
        vy[i] = nextVy;
        x[i] = nextX;
        y[i] = nextY;

        const disp =
          Math.abs(nextX - targetX) +
          Math.abs(nextY - targetY) +
          Math.abs(nextVx) +
          Math.abs(nextVy);
        if (disp > maxMotion) {
          maxMotion = disp;
        }

        if (proximity > 0.02) {
          highlightedX.push(nextX);
          highlightedY.push(nextY);
          highlightedProx.push(proximity);
        } else {
          ctx.moveTo(nextX + DOT_RADIUS, nextY);
          ctx.arc(nextX, nextY, DOT_RADIUS, 0, Math.PI * 2);
        }
      }

      ctx.fillStyle = baseStyle;
      ctx.fill();

      for (let j = 0; j < highlightedX.length; j++) {
        const alpha = (0.12 + highlightedProx[j] * 0.22).toFixed(3);
        ctx.fillStyle = `rgba(${dotRgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(highlightedX[j], highlightedY[j], DOT_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }

      if (pointer.crosshairAlpha > 0.005) {
        drawCrosshair(accentRgb, pointer.crosshairAlpha);
      }

      const needsMoreFrames =
        ambientActive ||
        pointerActive ||
        touchRipple.strength > 0.01 ||
        pointer.crosshairAlpha >= 0.005 ||
        maxMotion >= SETTLE_EPSILON;

      if (needsMoreFrames) {
        rafId = window.requestAnimationFrame(stepFrame);
      } else {
        lastTimestamp = null;
        pointer.crosshairAlpha = 0;
        for (let i = 0; i < count; i++) {
          x[i] = baseX[i];
          y[i] = baseY[i];
          vx[i] = 0;
          vy[i] = 0;
        }
        drawStaticFrame();
      }
    };

    const startLoop = () => {
      if (
        rafId !== null ||
        !isVisible ||
        !isDocumentVisible ||
        width <= 0 ||
        height <= 0
      ) {
        return;
      }
      if (isStaticMode()) {
        drawStaticFrame();
        return;
      }
      rafId = window.requestAnimationFrame(stepFrame);
    };

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const viewportW = document.documentElement.clientWidth || rect.width;
      const nextW = Math.max(0, Math.floor(Math.min(rect.width, viewportW)));
      const nextH = Math.max(0, Math.floor(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      if (nextW === width && nextH === height && nextDpr === dpr) {
        return;
      }

      width = nextW;
      height = nextH;
      dpr = nextDpr;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buffers = buildGridBuffers(width, height);
      drawStaticFrame();
      if (!isStaticMode() && needsActiveLoop()) {
        startLoop();
      }
    };

    redrawRef.current = () => {
      if (isStaticMode()) {
        stopLoop();
        const { count, baseX, baseY, x, y, vx, vy } = buffers;
        for (let i = 0; i < count; i++) {
          x[i] = baseX[i];
          y[i] = baseY[i];
          vx[i] = 0;
          vy[i] = 0;
        }
        pointer.active = false;
        pointer.crosshairAlpha = 0;
        touchRipple.active = false;
        touchRipple.strength = 0;
        drawStaticFrame();
      } else if (needsActiveLoop()) {
        startLoop();
      } else {
        drawStaticFrame();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || isTouchDevice || isStaticMode()) return;
      const rect = canvas.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;

      pointer.px = px;
      pointer.py = py;
      if (!pointer.initialized) {
        pointer.cx = px;
        pointer.cy = py;
        pointer.initialized = true;
      }
      pointer.active = true;
      startLoop();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.initialized = false;
      if (!isStaticMode() && needsActiveLoop()) {
        startLoop();
      }
    };

    const applyTouchPoint = (touch: Touch, snapCrosshair: boolean) => {
      const rect = canvas.getBoundingClientRect();
      const px = touch.clientX - rect.left;
      const py = touch.clientY - rect.top;

      isTouchDevice = true;
      touchRipple.active = true;
      touchRipple.px = px;
      touchRipple.py = py;
      touchRipple.strength = 1;

      pointer.px = px;
      pointer.py = py;
      if (snapCrosshair || !pointer.initialized) {
        pointer.cx = px;
        pointer.cy = py;
        pointer.initialized = true;
        pointer.crosshairAlpha = Math.max(pointer.crosshairAlpha, 0.65);
      }
      startLoop();
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (isStaticMode() || event.touches.length === 0) return;
      applyTouchPoint(event.touches[0], true);
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (isStaticMode() || event.touches.length === 0) return;
      applyTouchPoint(event.touches[0], false);
    };

    const handleTouchEnd = () => {
      touchRipple.active = false;
      pointer.initialized = false;
      if (!isStaticMode() && needsActiveLoop()) {
        startLoop();
      }
    };

    const handleVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
      if (!isDocumentVisible) {
        stopLoop();
      } else if (!isStaticMode() && needsActiveLoop()) {
        startLoop();
      }
    };

    const handleTouchQueryChange = (event: MediaQueryListEvent) => {
      isTouchDevice = event.matches;
      redrawRef.current?.();
    };

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (!isVisible) {
          stopLoop();
        } else if (isStaticMode()) {
          drawStaticFrame();
        } else if (needsActiveLoop()) {
          startLoop();
        } else {
          drawStaticFrame();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    container.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    container.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });
    container.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    container.addEventListener("touchmove", handleTouchMove, {
      passive: true,
    });
    container.addEventListener("touchend", handleTouchEnd, {
      passive: true,
    });
    container.addEventListener("touchcancel", handleTouchEnd, {
      passive: true,
    });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    touchQuery?.addEventListener("change", handleTouchQueryChange);

    updateSize();

    return () => {
      redrawRef.current = null;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleTouchEnd);
      container.removeEventListener("touchcancel", handleTouchEnd);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      touchQuery?.removeEventListener("change", handleTouchQueryChange);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full max-w-full h-full pointer-events-none ${className}`.trim()}
    />
  );
}
