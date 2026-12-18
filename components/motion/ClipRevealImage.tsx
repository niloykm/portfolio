"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { DURATION, EASE_EDITORIAL } from "@/lib/motion";

export interface ClipRevealImageProps {
  src: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  immediate?: boolean;
  parallax?: boolean;
  delay?: number;
  duration?: number;
}

/**
 * Locked-aspect image frame revealed via bottom-to-top clip-path
 * paired with a subtle inner scale settlement (1.12 -> 1.0, CLS = 0.00)
 * and optional desktop-only scroll parallax.
 */
export default function ClipRevealImage({
  src,
  alt,
  aspectClassName = "aspect-[4/5]",
  className,
  imageClassName = "object-cover object-center",
  sizes = "(min-width: 1024px) 32vw, 100vw",
  priority = false,
  loading,
  immediate = false,
  parallax = false,
  delay = 0,
  duration = DURATION.slow,
}: ClipRevealImageProps) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [revealed, setRevealed] = useState(immediate);

  useEffect(() => {
    setHasMounted(true);
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);

  const isInView = useInView(containerRef, {
    once: true,
    amount: "some",
  });

  useEffect(() => {
    if (immediate || reduceMotion || isInView) {
      setRevealed(true);
    }
  }, [immediate, reduceMotion, isInView]);

  useEffect(() => {
    if (revealed || typeof window === "undefined") return;

    const checkViewportPosition = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (
        rect.top <= window.innerHeight + 60 &&
        (rect.height > 0 || rect.bottom <= window.innerHeight + 60)
      ) {
        setRevealed(true);
      }
    };

    checkViewportPosition();
    const rafId = window.requestAnimationFrame(checkViewportPosition);
    window.addEventListener("scroll", checkViewportPosition, { passive: true });
    window.addEventListener("resize", checkViewportPosition, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", checkViewportPosition);
      window.removeEventListener("resize", checkViewportPosition);
    };
  }, [revealed]);

  const isRevealed = revealed || immediate || isInView || reduceMotion;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);
  const isParallaxActive = Boolean(parallax && isDesktop && !reduceMotion);

  const frameClassName =
    `relative w-full overflow-hidden bg-[var(--bg-subtle)] ${aspectClassName} ${
      className ?? ""
    }`.trim();

  const transition = reduceMotion
    ? { duration: 0 }
    : {
        duration,
        delay,
        ease: EASE_EDITORIAL,
      };

  return (
    <div ref={containerRef} className={frameClassName}>
      <motion.div
        className="relative h-full w-full will-change-[clip-path]"
        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
        animate={{
          clipPath: isRevealed
            ? "inset(0% 0% 0% 0%)"
            : "inset(100% 0% 0% 0%)",
        }}
        transition={transition}
      >
        <motion.div
          style={isParallaxActive ? { y: parallaxY } : undefined}
          className={
            parallax
              ? "relative h-full w-full lg:absolute lg:inset-x-0 lg:-top-[4%] lg:-bottom-[4%] lg:h-auto will-change-transform"
              : "relative h-full w-full will-change-transform"
          }
        >
          <motion.div
            className="relative h-full w-full will-change-transform"
            initial={{ scale: 1.12 }}
            animate={{ scale: isRevealed ? 1 : 1.12 }}
            transition={transition}
          >
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              loading={priority ? undefined : loading}
              sizes={sizes}
              className={imageClassName}
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
