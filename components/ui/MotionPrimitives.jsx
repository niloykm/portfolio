"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  ICON_SWAP_TRANSITION,
  REVEAL_TRANSITION,
  TACTILE_HOVER,
  TACTILE_HOVER_SUBTLE,
  TACTILE_SPRING,
  TACTILE_TAP,
  VIEWPORT_CONFIG,
  staggerItemVariants,
} from "@/lib/motion";

function useReliableViewportVisibility(ref, shouldReduceMotion) {
  const isInView = useInView(ref, VIEWPORT_CONFIG);
  const [forceVisible, setForceVisible] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || isInView || forceVisible) return;
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const checkVisibility = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 40 && rect.bottom > -40) {
        setForceVisible(true);
      }
    };

    checkVisibility();
    window.addEventListener("scroll", checkVisibility, { passive: true });
    window.addEventListener("resize", checkVisibility, { passive: true });

    return () => {
      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);
    };
  }, [ref, shouldReduceMotion, isInView, forceVisible]);

  return Boolean(shouldReduceMotion || isInView || forceVisible);
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 10,
  as = "div",
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const isVisible = useReliableViewportVisibility(ref, shouldReduceMotion);
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      ref={ref}
      initial={shouldReduceMotion ? false : { opacity: 0, y }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : { ...REVEAL_TRANSITION, delay }
      }
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export function MaskedReveal({
  children,
  className = "",
  delay = 0,
  y = 14,
  as = "div",
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const isVisible = useReliableViewportVisibility(ref, shouldReduceMotion);
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      ref={ref}
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, y, clipPath: "inset(0 0 100% 0)" }
      }
      animate={
        isVisible
          ? { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }
          : { opacity: 0, y, clipPath: "inset(0 0 100% 0)" }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : { ...REVEAL_TRANSITION, delay }
      }
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export function StaggerGroup({
  children,
  className = "",
  stagger = 0.055,
  delay = 0.02,
  as = "div",
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const isVisible = useReliableViewportVisibility(ref, shouldReduceMotion);
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      ref={ref}
      initial={shouldReduceMotion ? false : "hidden"}
      animate={isVisible ? "visible" : "hidden"}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: shouldReduceMotion ? 0 : stagger,
            delayChildren: shouldReduceMotion ? 0 : delay,
          },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export function StaggerItem({
  children,
  className = "",
  as = "div",
  ...rest
}) {
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag variants={staggerItemVariants} className={className} {...rest}>
      {children}
    </MotionTag>
  );
}

export function MotionButton({
  children,
  className = "",
  hover = TACTILE_HOVER,
  tap = TACTILE_TAP,
  disabled = false,
  type = "button",
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const interactiveDisabled = disabled || shouldReduceMotion;

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={interactiveDisabled ? undefined : hover}
      whileTap={interactiveDisabled ? undefined : tap}
      transition={TACTILE_SPRING}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export function MotionLink({
  children,
  className = "",
  hover = TACTILE_HOVER,
  tap = TACTILE_TAP,
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.a
      whileHover={shouldReduceMotion ? undefined : hover}
      whileTap={shouldReduceMotion ? undefined : tap}
      transition={TACTILE_SPRING}
      className={className}
      {...rest}
    >
      {children}
    </motion.a>
  );
}

export function InteractiveChip({
  children,
  className = "",
  hover = TACTILE_HOVER_SUBTLE,
  tap = TACTILE_TAP,
  type = "button",
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.button
      type={type}
      whileHover={shouldReduceMotion ? undefined : hover}
      whileTap={shouldReduceMotion ? undefined : tap}
      transition={TACTILE_SPRING}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export function StateSwap({
  activeKey,
  children,
  className = "inline-flex items-center justify-center gap-1.5 whitespace-nowrap",
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={activeKey}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
        transition={
          shouldReduceMotion ? { duration: 0.01 } : ICON_SWAP_TRANSITION
        }
        className={className}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}
