"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  REVEAL_TRANSITION,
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
