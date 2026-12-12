"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { TACTILE_SPRING } from "@/lib/motion";

const MAX_DISPLACEMENT = 8;

export default function MagneticButton({
  children,
  className = "",
  strength = 0.24,
  ...props
}) {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, TACTILE_SPRING);
  const y = useSpring(rawY, TACTILE_SPRING);

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !containerRef.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;

    rawX.set(Math.max(-MAX_DISPLACEMENT, Math.min(MAX_DISPLACEMENT, dx)));
    rawY.set(Math.max(-MAX_DISPLACEMENT, Math.min(MAX_DISPLACEMENT, dy)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={shouldReduceMotion ? undefined : { x, y }}
      className={`inline-block ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
