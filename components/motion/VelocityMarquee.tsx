"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

const MARQUEE_ITEMS = [
  "NEXT.JS 15",
  "TYPESCRIPT",
  "NESTJS",
  "POSTGRESQL",
  "MONGODB",
  "MULTI-TENANT RBAC",
  "PLAYWRIGHT",
  "DOCKER",
  "SUB-1.5S LCP",
] as const;

export interface VelocityMarqueeProps {
  className?: string;
}

/**
 * Full-bleed 1px-bordered kinetic engineering ticker between Hero and Work.
 * Driven by useAnimationFrame + useScroll + useVelocity so it glides continuously
 * and accelerates smoothly with scroll speed/direction. Pauses offscreen and
 * degrades to a clean static strip under prefers-reduced-motion: reduce.
 */
export default function VelocityMarquee({
  className = "",
}: VelocityMarqueeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);
  const isInView = useInView(containerRef, { amount: "some" });

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], {
    clamp: false,
  });

  const baseX = useMotionValue(0);
  const x = useTransform(baseX, (v) => `${v}%`);
  const directionFactor = useRef<number>(1);

  useAnimationFrame((_, delta) => {
    if (
      reduceMotion ||
      !isInView ||
      (typeof document !== "undefined" && document.hidden)
    ) {
      return;
    }

    const dt = Math.min(delta, 50) / 1000;
    const baseVelocity = -2.2;
    const rawVelocity = velocityFactor.get();
    const clampedVelocity = Math.max(-6, Math.min(6, rawVelocity));

    if (clampedVelocity < -0.05) {
      directionFactor.current = -1;
    } else if (clampedVelocity > 0.05) {
      directionFactor.current = 1;
    }

    let moveBy = directionFactor.current * baseVelocity * dt;
    moveBy +=
      directionFactor.current *
      Math.abs(clampedVelocity) *
      baseVelocity *
      dt;

    let next = baseX.get() + moveBy;
    while (next <= -50) next += 50;
    while (next > 0) next -= 50;
    baseX.set(next);
  });

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Engineering capabilities ticker"
      data-velocity-marquee="true"
      className={`w-full overflow-x-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3 md:py-3.5 select-none ${className}`.trim()}
    >
      {reduceMotion ? (
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] tabular-nums">
          {MARQUEE_ITEMS.map((item, idx) => (
            <span key={item} className="inline-flex items-center gap-3">
              {idx > 0 && (
                <span aria-hidden="true" className="text-[var(--accent)]">
                  ·
                </span>
              )}
              <span>{item}</span>
            </span>
          ))}
        </div>
      ) : (
        <motion.div
          data-marquee-track="true"
          style={{ x }}
          className="flex w-max shrink-0 will-change-transform font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] tabular-nums"
        >
          {[0, 1].map((halfIndex) => (
            <div
              key={halfIndex}
              aria-hidden={halfIndex === 1 ? "true" : undefined}
              className="flex shrink-0 items-center"
            >
              {[0, 1].map((seqIndex) => {
                const isSecondary = halfIndex > 0 || seqIndex > 0;
                return (
                  <div
                    key={seqIndex}
                    aria-hidden={isSecondary ? "true" : undefined}
                    className="flex shrink-0 items-center"
                  >
                    {MARQUEE_ITEMS.map((item) => (
                      <span
                        key={`${halfIndex}-${seqIndex}-${item}`}
                        className="inline-flex shrink-0 items-center"
                      >
                        <span className="px-3 whitespace-nowrap">{item}</span>
                        <span
                          aria-hidden="true"
                          className="text-[var(--accent)] px-1"
                        >
                          ·
                        </span>
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
