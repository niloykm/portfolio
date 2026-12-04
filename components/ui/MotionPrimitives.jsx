"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 14,
  as = "div",
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      initial={shouldReduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_CONFIG}
      transition={{ ...REVEAL_TRANSITION, delay }}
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
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={VIEWPORT_CONFIG}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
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
