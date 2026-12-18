"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_EDITORIAL, VIEWPORT } from "@/lib/motion";

export interface ClipRevealImageProps {
  src: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
  immediate?: boolean;
  delay?: number;
  duration?: number;
}

/**
 * Locked-aspect image frame revealed via bottom-to-top clip-path
 * paired with a subtle inner scale settlement (1.12 -> 1.0, CLS = 0.00).
 */
export default function ClipRevealImage({
  src,
  alt,
  aspectClassName = "aspect-[4/5]",
  className,
  imageClassName = "object-cover object-center",
  sizes = "(min-width: 1024px) 32vw, 100vw",
  priority = false,
  immediate = false,
  delay = 0,
  duration = DURATION.slow,
}: ClipRevealImageProps) {
  const shouldReduceMotion = useReducedMotion();

  const frameClassName =
    `relative w-full overflow-hidden bg-[var(--bg-subtle)] ${aspectClassName} ${
      className ?? ""
    }`.trim();

  if (shouldReduceMotion) {
    return (
      <div className={frameClassName}>
        <motion.div
          className="relative h-full w-full will-change-[clip-path]"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 0 }}
        >
          <motion.div
            className="relative h-full w-full will-change-transform"
            initial={{ scale: 1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0 }}
          >
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              sizes={sizes}
              className={imageClassName}
            />
          </motion.div>
        </motion.div>
      </div>
    );
  }

  const clipTarget = immediate
    ? { animate: { clipPath: "inset(0% 0% 0% 0%)" } }
    : { whileInView: { clipPath: "inset(0% 0% 0% 0%)" }, viewport: VIEWPORT };

  const scaleTarget = immediate
    ? { animate: { scale: 1 } }
    : { whileInView: { scale: 1 }, viewport: VIEWPORT };

  const transition = {
    duration,
    delay,
    ease: EASE_EDITORIAL,
  };

  return (
    <div className={frameClassName}>
      <motion.div
        className="relative h-full w-full will-change-[clip-path]"
        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
        {...clipTarget}
        transition={transition}
      >
        <motion.div
          className="relative h-full w-full will-change-transform"
          initial={{ scale: 1.12 }}
          {...scaleTarget}
          transition={transition}
        >
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            className={imageClassName}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
